# Shared by setup.sh and deploy.sh.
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

# Runs the numbered files in supabase/migrations that haven't run here yet, each all or nothing.
migrate() {
  local f name
  touch "$DIR/migrated"
  for f in "$SRC"/supabase/migrations/*.sql; do
    name=$(basename "$f")
    grep -qxF "$name" "$DIR/migrated" && continue
    say "database: $name"
    sql --single-transaction < "$f" > /dev/null || return 1
    echo "$name" >> "$DIR/migrated"
  done
  # The API reads the list of tables when it starts; this makes it read it again.
  sql -c "notify pgrst, 'reload schema'"
}

# Builds the code in $SRC and starts it. If the new version isn't healthy in 3 minutes, the one before comes back.
release() {
  local commit id state older i
  commit=$(git -C "$SRC" rev-parse HEAD)
  older=$(docker image inspect -f '{{.Id}}' agentsendly-web:previous agentsendly-jobs:previous 2>/dev/null || true)
  for i in web jobs; do
    docker image inspect agentsendly-$i:latest >/dev/null 2>&1 && docker tag agentsendly-$i:latest agentsendly-$i:previous
  done
  say "building ${commit:0:7} (a few minutes)"
  # The app, and the worker with the relay (one image).
  dc build -q agentsendly-web worker || return 1
  migrate || return 1
  dc up -d --remove-orphans || return 1
  for _ in $(seq 1 36); do
    id=$(dc ps -q agentsendly-web)
    state=$(docker inspect -f '{{.State.Health.Status}}' "$id" 2>/dev/null || true)
    if [ "$state" = healthy ]; then
      echo "$commit" > "$DIR/live"
      # Only our own images from two versions ago. Docker refuses if it's still used.
      # shellcheck disable=SC2086
      [ -z "$older" ] || docker rmi $older >/dev/null 2>&1 || true
      say "running: ${commit:0:7}"; return 0
    fi
    # Crashing over and over: no use waiting.
    [ "$(docker inspect -f '{{.RestartCount}}' "$id" 2>/dev/null || echo 0)" -lt 4 ] || break
    sleep 5
  done
  dc logs --tail 30 agentsendly-web >&2
  if docker image inspect agentsendly-web:previous >/dev/null 2>&1; then
    for i in web jobs; do docker image inspect agentsendly-$i:previous >/dev/null 2>&1 && docker tag agentsendly-$i:previous agentsendly-$i:latest; done
    dc up -d
    say "the new version didn't start, so the one before is back" >&2
  fi
  return 1
}
