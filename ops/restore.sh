#!/usr/bin/env bash
# Puts a backup back. AgentSendly is off while it runs, and what changed since that backup is gone.
#   sudo bash /docker/agentsendly/src/ops/restore.sh                     lists what's here
#   sudo bash /docker/agentsendly/src/ops/restore.sh 2027-01-02-024100   the database, from backups/ on this server
#   sudo bash /docker/agentsendly/src/ops/restore.sh offsite             the newest one elsewhere, with the uploaded files
# It saves the database as it is first. The old data stays whole unless all of the backup goes in. Emails that may have
# gone out since the backup aren't sent again, and campaigns and automations wait, paused, for their owners.
# A new server: the README, Backups.
set -euo pipefail
umask 077
. "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")/lib.sh"
TTY=${TTY:-/dev/tty}
unwell=""
OURS='mail|public|deploy|auth|storage'

# Runs inside the database's container, as its superuser.
db() { dc exec -T db "$@"; }

# The parts of a dump that are ours or sign-in's and storage's: the rest belongs to the database image itself.
ours() { grep -E "^[0-9]+; [0-9]+ [0-9]+ (([A-Z]+ )+($OURS) |SCHEMA - ($OURS) |(ACL|COMMENT) - SCHEMA ($OURS) )"; }

# One script: everything of ours goes, comes back from the dump, and nothing is sent twice.
restore_sql() {
  local list=$1 s
  echo "set local lock_timeout = '60s';"
  echo "drop schema if exists ${OURS//|/, } cascade;"
  # The dump makes them, except one that still is as Postgres made it.
  for s in ${OURS//|/ }; do
    grep -qE "^[0-9]+; [0-9]+ [0-9]+ SCHEMA - $s " "$list" && continue
    grep -qE "^[0-9]+; [0-9]+ [0-9]+ ([A-Z]+ )+$s " "$list" || continue
    echo "create schema $s;"
    [ "$s" != public ] || echo "alter schema public owner to pg_database_owner; grant usage on schema public to public;"
  done
  db pg_restore -L /tmp/restore.list -f - /tmp/restore.dump || return 1
  cat <<'SQL'
set local session_replication_role = replica;
set local search_path = mail, public;
-- Due before now: they may have gone out after the backup was made.
update mail.email_messages set status = 'unknown', error = 'Restored from a backup. It may have gone out already.'
  where status = 'sending' or (status = 'queued' and send_after <= now());
do $$ begin
  if to_regclass('mail.campaigns') is not null then
    update mail.campaigns set paused = true, paused_why = 'AgentSendly was restored from a backup. Look at who got it, then resume.'
      where finished_at is null and stopped_at is null and (started_at is not null or send_at is not null);
  end if;
  if to_regclass('mail.automations') is not null then
    update mail.automations set status = 'paused', paused_why = 'AgentSendly was restored from a backup. Resume it when it looks right.' where status = 'live';
  end if;
end $$;
update mail.jobs set status = 'queued', locked_by = null, locked_until = null
  where status = 'running' and not (key <> '' and exists (select 1 from mail.jobs q where q.status = 'queued' and q.key = jobs.key and q.kind = jobs.kind and q.workspace_id is not distinct from jobs.workspace_id));
update mail.jobs set status = 'done', finished_at = now(), locked_by = null, locked_until = null where status = 'running';
SQL
}

main() {
  [ "$(id -u)" = 0 ] || die "run it with sudo"
  [ -f "$DIR/.env" ] || die "AgentSendly isn't set up here yet (ops/setup.sh)"
  if [ -z "${1:-}" ]; then
    echo "On this server:"; find "$DIR/backups" -name '*.dump' -printf '  %f\n' 2>/dev/null | sed 's/\.dump$//' | sort -r
    offsite_on && { echo "Elsewhere (restore.sh offsite takes the newest):"; offsite -- snapshots --host agentsendly --compact; }
    exit 0
  fi
  exec 9> "$DIR/.lock"; flock -w 900 9 || die "an update is still running. Run this again in a few minutes"
  work=$(mktemp -d "$DIR/restore.XXXXXX"); trap 'rm -rf "$work"' EXIT
  files=""
  if [ "$1" = offsite ]; then
    offsite_on || die "there are no backups elsewhere (ops/offsite.sh)"
    say "fetching the newest backup"
    offsite -v "$work:/out" -- restore latest --host agentsendly --target /out -q || die "it couldn't be fetched. Nothing was changed"
    dump=$work/data/database.dump; files=$work/data/files
  else
    dump=$DIR/backups/$(basename "$1" .dump).dump
  fi
  [ -s "$dump" ] || die "there's no such backup. Nothing was changed"
  db sh -c 'umask 077; cat > /tmp/restore.dump' < "$dump"
  db pg_restore -l /tmp/restore.dump > "$work/all" || die "that file is broken. Nothing was changed"
  ours < "$work/all" > "$work/list" || true
  grep -q ' TABLE DATA public workspaces ' "$work/list" && grep -q ' TABLE DATA auth users ' "$work/list" || die "that isn't a backup of AgentSendly. Nothing was changed"
  db sh -c 'umask 077; cat > /tmp/restore.list' < "$work/list"

  echo "This replaces everything in $(get DOMAIN) with the backup$([ -z "$files" ] || echo " and its uploaded files")."
  read -rp "Type the domain to go on: " sure < "$TTY"
  [ "$sure" = "$(get DOMAIN)" ] || die "nothing was changed"
  say "saving the database as it is now"
  "$SRC/ops/backup.sh" local || die "that didn't work, so nothing was changed"

  say "putting the backup in"
  dc stop agentsendly-web worker agentsendly-relay auth rest storage
  back() { dc up -d || true; db rm -f /tmp/restore.dump /tmp/restore.list || true; }
  if ! restore_sql "$work/list" > "$work/sql" || ! db psql -q -v ON_ERROR_STOP=1 -U supabase_admin -d postgres --single-transaction < "$work/sql" > /dev/null; then
    back; die "it didn't go in. The line above says why. The data is as it was"
  fi
  if [ -n "$files" ]; then
    # Over what's there, with the right dates and owners. Files from after the backup stay, and nothing points to them.
    docker run --rm --entrypoint sh -v agentsendly_files:/to -v "$files:/from:ro" restic/restic:0.18.1 -c 'cp -a /from/. /to/' || say "the uploaded files didn't all go back. The database did" >&2
  fi
  # The list of migrations came with the backup; the newer ones run now.
  migrate || { back; die "the backup is in, but the database didn't take a newer change. The line above says why"; }
  back
  healthy || die "the backup is in, but these aren't healthy:$unwell"
  say "done. Plans may be behind: check recent payments in Stripe. Paused campaigns and automations can be resumed"
}
# Sourced by a test: only the functions.
[ "${BASH_SOURCE[0]}" != "$0" ] || main "$@"
