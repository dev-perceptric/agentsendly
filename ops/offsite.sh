#!/usr/bin/env bash
# Turns on a copy of every nightly backup somewhere else: the database, the uploaded files and the settings. It's
# encrypted here first, so whoever runs the storage can't read it. Off until you run this.
#   sudo bash /docker/agentsendly/src/ops/offsite.sh
#   sudo bash /docker/agentsendly/src/ops/offsite.sh off
# You need a bucket at any S3 storage (not in the AWS account that sends, best of all), and a key that may read, write and
# delete in that bucket only. Turn off its versioning and object lock, or deleted data stays longer than 7 days.
set -euo pipefail
umask 077
. "$(dirname "$(readlink -f "$0")")/lib.sh"
TTY=${TTY:-/dev/tty}
ask() { local v=""; read -rp "$1: " v < "$TTY"; printf %s "$v" | tr -d '[:space:]'; }
hidden() { local v=""; read -rsp "$1: " v < "$TTY"; echo >&2; printf %s "$v" | tr -d '[:space:]'; }

main() {
  [ "$(id -u)" = 0 ] || die "run it with sudo"
  [ -f "$DIR/.env" ] || die "AgentSendly isn't set up here yet (ops/setup.sh)"
  if [ "${1:-}" = off ]; then put OFFSITE_REPO ""; say "off. What's there already stays until you delete the bucket"; exit 0; fi
  repo=$(ask "Bucket address, like https://s3.eu-central-1.amazonaws.com/my-bucket")
  [[ "$repo" =~ ^https://[A-Za-z0-9.-]+(:[0-9]+)?/[A-Za-z0-9._/-]+$ ]] || die "that isn't a bucket's https address. Nothing was changed"
  id=$(ask "Access key ID"); secret=$(hidden "Its secret key (nothing shows)")
  case "$id$secret" in *[\'\"\$\\]*) die "a quote, \$ or backslash in a key doesn't work here. Nothing was changed" ;; esac
  [ -n "$id" ] && [ -n "$secret" ] || die "the key is missing. Nothing was changed"
  echo "The backups' password. Enter makes a new one. If you had backups here before, give the one from then."
  password=$(hidden "Password (nothing shows)")
  case "$password" in *[\'\"\$\\]*) die "a quote, \$ or backslash in the password doesn't work here. Nothing was changed" ;; esac
  made=""; [ -n "$password" ] || { password=$(openssl rand -hex 24); made=1; }
  exec 9> "$DIR/.lock"; flock -w 900 9 || die "an update is still running. Run this again in a few minutes"
  old=$(get OFFSITE_REPO); old_id=$(get OFFSITE_KEY_ID); old_secret=$(get OFFSITE_SECRET); old_password=$(get OFFSITE_PASSWORD)
  put OFFSITE_REPO "s3:$repo"; put OFFSITE_KEY_ID "$id"; put OFFSITE_SECRET "$secret"; put OFFSITE_PASSWORD "$password"
  # One that's there already opens with its password; a new one is made.
  if ! offsite -- cat config >/dev/null 2>&1 && ! offsite -- init -q; then
    put OFFSITE_REPO "$old"; put OFFSITE_KEY_ID "$old_id"; put OFFSITE_SECRET "$old_secret"; put OFFSITE_PASSWORD "$old_password"
    die "that didn't open. The line above says why. Nothing was changed"
  fi
  if [ -n "$made" ]; then
    printf '\nKeep this password somewhere that is not this server. Without it nobody can open the backups:\n\n  %s\n\n' "$password"
    ask "Saved it? Press Enter" > /dev/null
  fi
  say "sending the first one"
  flock -u 9
  "$SRC/ops/backup.sh"
  say "done. It goes every night, and copies older than 7 days are deleted"
}
main "$@"
