#!/usr/bin/env bash
# Saves the whole database to /docker/agentsendly/backups and keeps the last 7 days. Every night it also sends it, with
# the uploaded files and the settings, encrypted, to the place ops/offsite.sh was told. "backup.sh local", before each
# update, leaves that out. ops/restore.sh puts one back.
set -euo pipefail
. "$(dirname "$(readlink -f "$0")")/lib.sh"
umask 077
# In the next failure email (OPS_EMAIL), when the database is up.
failed() { sql -c "select mail.ops_fail('backup', '$1', 'failed')" >/dev/null 2>&1 || true; die "$2"; }

mkdir -p "$DIR/backups"
f=$DIR/backups/$(date -u +%Y-%m-%d-%H%M%S).dump
dc exec -T db pg_dump -U supabase_admin -d postgres -Fc > "$f.part" || { rm -f "$f.part"; failed "On this server" "the backup failed"; }
[ "$(stat -c %s "$f.part")" -gt 20000 ] || { rm -f "$f.part"; failed "On this server" "the backup is empty"; }
mv "$f.part" "$f"
# 6 days here and a nightly run make 7 at most, which the privacy policy promises.
find "$DIR/backups" -name '*.dump' -mmin +8640 -delete

if [ "${1:-}" != local ] && offsite_on; then
  # The same names every time: restic counts the days for each set of names apart.
  offsite -v "$f:/data/database.dump:ro" -v agentsendly_files:/data/files:ro -v "$DIR/.env:/data/env:ro" -v "$DIR/app.env:/data/app.env:ro" -- \
    backup -q --host agentsendly /data || failed "Offsite" "the copy elsewhere failed"
  offsite -- forget -q --host agentsendly --group-by host --keep-within 6d --prune || failed "Offsite" "old copies elsewhere weren't deleted"
  say "backup sent to $(get OFFSITE_REPO)"
fi
