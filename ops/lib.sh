# shellcheck shell=bash
# Shared by the scripts in this folder.
DIR=${DIR:-$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/../.." && pwd)}
SRC=$DIR/src
say() { echo "agentsendly: $*"; }
die() { echo "agentsendly: STOPPED: $*" >&2; exit 1; }
# Only errors, not every step.
export COMPOSE_PROGRESS=quiet
dc() {
  # A changed Caddyfile gives a new number, so its container is made again and reads it.
  CADDY_VERSION=$(cksum < "$SRC/ops/Caddyfile" | cut -d" " -f1) GIT_COMMIT=$(git -C "$SRC" rev-parse HEAD) \
    docker compose --project-directory "$DIR" --env-file "$DIR/.env" -f "$SRC/ops/docker-compose.yml" "$@"
}
# Building takes about 2 GB. Other apps live here too, so it doesn't start when memory is short.
room() { [ "$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)" -gt "${NEED_MB:-3000}" ]; }
get() { [ -f "$DIR/.env" ] && sed -n "s/^$1=//p" "$DIR/.env" | tail -1; return 0; }
put() {
  { grep -v "^$1=" "$DIR/.env" 2>/dev/null || true; printf '%s=%s\n' "$1" "$2"; } > "$DIR/.env.new"
  chmod 600 "$DIR/.env.new"; mv "$DIR/.env.new" "$DIR/.env"
}
sql() { dc exec -T db psql -q -v ON_ERROR_STOP=1 -U postgres -d postgres "$@"; }

# The list of migrations that ran is in the database itself (deploy.migrations), so a restored backup brings its own.
# Servers from before that have it in the file $DIR/migrated, which is read once. A database that came back from an older
# backup has neither: what each file made says whether it ran.
migrations_known() {
  [ "$(sql -Atc "select to_regclass('deploy.migrations') is not null")" != t ] || return 0
  local ran=""
  if [ "$(sql -Atc "select to_regclass('public.workspaces') is not null")" = t ]; then
    if [ -s "$DIR/migrated" ] && [ ! -e "$DIR/migrated.in-db" ]; then ran=$(grep -xE '[0-9]{3}_[a-z0-9_]+\.sql' "$DIR/migrated" || true)
    elif [ "$(sql -Atc "select to_regclass('mail.worker_beats') is not null")" = t ]; then
      # Made by 009, and files run in order.
      ran=$(cd "$SRC/supabase/migrations" && ls 00[1-9]_*.sql)
    else
      ran=$(sql -Atc "select v.name from (values
        ('001_init.sql', true),
        ('002_mail.sql', to_regclass('mail.emails') is not null),
        ('003_volume_plans.sql', exists (select 1 from pg_constraint where conrelid = 'public.workspaces'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%10k%')),
        ('004_audience.sql', to_regclass('mail.contacts') is not null),
        ('005_campaigns.sql', to_regclass('mail.campaigns') is not null),
        ('006_automations.sql', to_regclass('mail.automations') is not null),
        ('007_inbox.sql', to_regclass('mail.inbox_conversations') is not null),
        ('008_access.sql', to_regprocedure('mail.tx_reserve(uuid)') is not null)) v(name, ran) where v.ran") || return 1
    fi
  fi
  {
    echo "create schema if not exists deploy; revoke all on schema deploy from public;"
    echo "create table deploy.migrations (name text primary key, at timestamptz not null default now()); alter table deploy.migrations enable row level security;"
    for name in $ran; do echo "insert into deploy.migrations (name) values ('$name') on conflict do nothing;"; done
  } | sql --single-transaction > /dev/null || return 1
  touch "$DIR/migrated.in-db"
}

# Runs the numbered files in supabase/migrations that haven't run here yet, each all or nothing with its line in the list.
# The version before keeps running on the changed database until the new one is up, so a file may add, never take away.
migrate() {
  local f name ran
  migrations_known || return 1
  ran=$(sql -Atc "select name from deploy.migrations") || return 1
  for f in "$SRC"/supabase/migrations/*.sql; do
    name=$(basename "$f")
    grep -qxF "$name" <<< "$ran" && continue
    say "database: $name"
    { cat "$f"; printf "\ninsert into deploy.migrations (name) values ('%s');\n" "$name"; } | sql --single-transaction > /dev/null || return 1
    # Only read by the scripts from before the list was in the database, should they ever come back.
    echo "$name" >> "$DIR/migrated"
  done
  # The API reads the list of tables when it starts; this makes it read it again.
  sql -c "notify pgrst, 'reload schema'"
}

image() { docker image inspect -f '{{.Id}}' "agentsendly-$1" 2>/dev/null || true; }
# Images with no name left, so never the one that runs or the one to go back to. Docker refuses one that's still used.
drop_images() {
  local i
  for i in "$@"; do
    [ "$(docker image inspect -f '{{len .RepoTags}}' "$i" 2>/dev/null || true)" != 0 ] || docker rmi "$i" >/dev/null 2>&1 || true
  done
}
drop_next() {
  local a b; a=$(image web:next); b=$(image jobs:next)
  docker rmi agentsendly-web:next agentsendly-jobs:next >/dev/null 2>&1 || true
  # shellcheck disable=SC2086
  drop_images $a $b
}

# Whether the app, the worker and the relay are all healthy within 4 minutes. What isn't is in $unwell.
healthy() {
  local s id state
  for _ in $(seq 1 "${TRIES:-48}"); do
    unwell=""
    for s in agentsendly-web worker agentsendly-relay; do
      id=$(dc ps -q "$s" 2>/dev/null || true)
      state=$(docker inspect -f '{{.State.Health.Status}}' "$id" 2>/dev/null || true)
      [ "$state" = healthy ] && continue
      unwell="$unwell $s"
      # Crashing over and over: no use waiting.
      [ "$(docker inspect -f '{{.RestartCount}}' "$id" 2>/dev/null || echo 0)" -lt 4 ] || return 1
    done
    [ -n "$unwell" ] || return 0
    sleep "${EVERY:-5}"
  done
  return 1
}

# Builds the code in $SRC and starts it. The new images are called "next" until they're built and the database is ready,
# so whatever fails before that leaves the running version and the one before it alone. If the new one isn't healthy, the
# one before comes back.
release() {
  local commit older i new s unwell=""
  commit=$(git -C "$SRC" rev-parse HEAD)
  say "building ${commit:0:7} (a few minutes)"
  # The app, and the worker with the relay (one image).
  IMAGE_TAG=next dc build -q agentsendly-web worker || { drop_next; return 1; }
  migrate || { drop_next; say "the database didn't take the change, so the version that runs stays" >&2; return 1; }
  older="$(image web:previous) $(image jobs:previous)"
  new=""
  for i in web jobs; do [ "$(image $i:next)" = "$(image $i:latest)" ] || new=1; done
  for i in web jobs; do
    if [ -n "$new" ] && [ -n "$(image $i:latest)" ]; then docker tag agentsendly-$i:latest agentsendly-$i:previous; fi
    docker tag agentsendly-$i:next agentsendly-$i:latest || return 1
  done
  docker rmi agentsendly-web:next agentsendly-jobs:next >/dev/null 2>&1 || true
  if dc up -d --remove-orphans && healthy; then
    echo "$commit" > "$DIR/live"
    # shellcheck disable=SC2086
    drop_images $older
    say "running: ${commit:0:7}"; return 0
  fi
  for s in $unwell; do dc logs --tail 30 "$s" >&2 || true; done
  if [ -n "$new" ] && [ -n "$(image web:previous)" ] && [ -n "$(image jobs:previous)" ]; then
    older="$(image web:latest) $(image jobs:latest)"
    for i in web jobs; do docker tag agentsendly-$i:previous agentsendly-$i:latest; done
    dc up -d
    # shellcheck disable=SC2086
    drop_images $older
    say "the new version didn't start (${unwell:- Docker}), so the one before is back" >&2
  fi
  return 1
}

# Backups somewhere else, encrypted on this server first (ops/offsite.sh turns them on).
offsite_on() { [ -n "$(get OFFSITE_REPO)" ]; }
# restic with the saved keys, which go in through the environment, not the command line. Before "--": more docker options.
offsite() {
  local more=()
  while [ "$1" != -- ]; do more+=("$1"); shift; done; shift
  RESTIC_REPOSITORY=$(get OFFSITE_REPO) RESTIC_PASSWORD=$(get OFFSITE_PASSWORD) AWS_ACCESS_KEY_ID=$(get OFFSITE_KEY_ID) AWS_SECRET_ACCESS_KEY=$(get OFFSITE_SECRET) \
    docker run --rm -e RESTIC_REPOSITORY -e RESTIC_PASSWORD -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY \
    -v agentsendly_restic-cache:/root/.cache/restic "${more[@]}" restic/restic:0.18.1 "$@"
}
