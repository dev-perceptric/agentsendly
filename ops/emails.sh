#!/usr/bin/env bash
# Connects Amazon SES, which sends every email. You need an AWS region used only for AgentSendly, and a key for it
# (README, Sending). It makes the rest there: the topic Amazon reports deliveries and bounces to, the bucket replies
# wait in, and the sending domain for the app's own emails. It lists the DNS records to add, waits until they're found,
# restarts the app, has sign-in send through it, and sends you one email. Safe to stop and run again: it goes on where it was.
#   sudo bash /docker/agentsendly/src/ops/emails.sh
#   sudo bash /docker/agentsendly/src/ops/emails.sh new-key     asks for another key
set -euo pipefail
umask 077
. "$(dirname "$(readlink -f "$0")")/lib.sh"
TTY=${TTY:-/dev/tty}

main() {
  [ "$(id -u)" = 0 ] || stop "run it with sudo."
  [ -f "$DIR/.env" ] || stop "AgentSendly isn't set up here yet (ops/setup.sh)."
  domain=$(get DOMAIN); site=https://$domain
  # It answers a call with no signature with 401.
  [ "$(status "$site/api/email/signin")" = 401 ] || stop "the app at $site isn't up."

  if [ -z "$(get AWS_SECRET_ACCESS_KEY)" ] || [ "${1:-}" = new-key ]; then
    id=$(ask "AWS access key ID"); secret=$(hidden "Its secret key (nothing shows)")
    region=$(ask "AWS region [us-east-1]")
    [[ "$id" =~ ^[A-Z0-9]{16,128}$ ]] || stop "that isn't an access key ID. Nothing was changed."
    [[ "$secret" =~ ^[A-Za-z0-9/+=]{30,}$ ]] || stop "that isn't a secret key. Nothing was changed."
    [[ "${region:-us-east-1}" =~ ^[a-z]{2}-[a-z]+-[0-9]$ ]] || stop "that isn't a region. Nothing was changed."
    lock
    old_id=$(get AWS_ACCESS_KEY_ID); old_secret=$(get AWS_SECRET_ACCESS_KEY); old_region=$(get SES_REGION)
    put AWS_ACCESS_KEY_ID "$id"; put AWS_SECRET_ACCESS_KEY "$secret"; put SES_REGION "${region:-us-east-1}"
    if ! told=$(amazon connect "$domain" 2>&1); then
      put AWS_ACCESS_KEY_ID "$old_id"; put AWS_SECRET_ACCESS_KEY "$old_secret"; put SES_REGION "$old_region"
      stop "$(tail -n 1 <<< "$told") The key wasn't saved."
    fi
    flock -u 9
  fi

  say "Setting up Amazon SES"
  shown=; started=$SECONDS
  while :; do
    # A moment without an answer is no reason to stop waiting, but the first answer has to come.
    if ! told=$(amazon connect "$domain" 2>&1); then
      [ -n "$shown" ] || stop "$(tail -n 1 <<< "$told")"
      told=
    fi
    [ "$(one ready)" != yes ] || break
    now=$(grep -P '^record\t' <<< "$told" || true)
    if [ -n "$now" ] && [ "$now" != "$shown" ]; then shown=$now; records; fi
    [ $((SECONDS - started)) -lt "${LIMIT:-7200}" ] || stop "the records weren't found within two hours. New ones can take a day. Run this again later: it goes on from here."
    sleep "${EVERY:-20}"
  done
  echo "Verified: $domain"

  say "Turning emails on"
  lock
  put SES_SNS_TOPIC_ARN "$(one topic)"; put SES_CONFIGURATION_SET agentsendly; put SYSTEM_FROM "hello@$domain"
  files=$(one files); sandbox=$(one sandbox)
  if [ -n "$(one replies)" ]; then put SES_REPLY_TOPIC_ARN "$(one replies)"; put REPLY_DOMAIN "reply.$domain"; fi
  [ -n "$(get SEND_EMAIL_HOOK_SECRET)" ] || put SEND_EMAIL_HOOK_SECRET "v1,whsec_$(openssl rand -base64 32)"
  dc up -d --no-deps agentsendly-web worker || stop "it didn't restart. The lines above say why."
  for _ in $(seq 40); do [ "$(status "$site/api/email/signin")" != 401 ] || break; sleep 3; done
  # People without a domain of their own yet can send to their own team from this address.
  sql -c "insert into mail.app_config (key, value) values ('test_sender', 'test@$domain') on conflict (key) do update set value = excluded.value"
  told=$(amazon subscribe "$(get SES_SNS_TOPIC_ARN)" "$site/api/email/ses") || stop "Amazon couldn't reach $site. Run this again."
  missed=$(one missed)
  [ -z "$(get SES_REPLY_TOPIC_ARN)" ] || amazon subscribe "$(get SES_REPLY_TOPIC_ARN)" "$site/api/email/replies" > /dev/null || stop "Amazon couldn't reach $site. Run this again."
  put SIGNIN_HOOK_ON true; put SIGNUPS_CLOSED false
  dc up -d --no-deps auth || stop "sign-in didn't restart. The lines above say why."
  flock -u 9

  to=$(ask "Send a test to")
  if [ -n "$to" ]; then amazon test "hello@$domain" "$to" > /dev/null || stop "emails are on, but the test didn't go. The line above says why."; echo "Sent. If it isn't in your inbox within a minute, look in spam."; fi
  say "Emails are on."
  [ "$missed" != no ] || say "Bounces and deliveries reported while the app is down for over an hour are lost for now: the AWS key may not use SQS. Add the SQS line from the README (Sending) to its policy and run this again."
  [ "$files" != no ] || say "Replies over about 150 KB, so most with a photo or a file, are sent back for now: the AWS key may not use S3. Add the S3 line from the README (Sending) to its policy and run this again."
  [ "$sandbox" != yes ] || say "Amazon still limits this account to addresses you've verified there. Ask for production access: AWS console, Amazon SES, Account dashboard. Until they agree, customers can't send."
}

# The setup steps, in the worker's own image with the key as it's saved now.
amazon() { dc run --rm -T --no-deps worker node worker/setupSes.ts "$@" < /dev/null 9<&-; }
# An update every 5 minutes uses the same files, so not at the same time.
lock() { exec 9> "$DIR/.lock"; flock -w 900 9 || stop "an update is still running. Run this again in a few minutes."; }

records() {
  say "Add these DNS records for $(get DOMAIN). Keep the ones that are there already:"
  while IFS=$'\x1f' read -r _ state type name value; do
    case "$state" in verified) state=found ;; wrong) state="there, but with another value" ;; *) state="not found yet" ;; esac
    printf '\n  %-9s %s\n  %-9s %s\n  %-9s %s\n  %-9s %s\n' Type "$type" Name "$name" Value "$value" Status "$state"
  done < <(tr '\t' '\037' <<< "$now")
  printf '\nLooking for them every %s seconds. Leave this open, or press Ctrl+C and run this again later.\n' "${EVERY:-20}"
}

status() { curl -s -m 10 -o /dev/null -w '%{http_code}' -X POST -d '{}' "$1" || true; }
one() { sed -n "s/^$1\t//p" <<< "$told" | head -n 1; }
ask() { local v=""; read -rp "$1: " v < "$TTY"; printf %s "$v" | tr -d '[:space:]'; }
hidden() { local v=""; read -rsp "$1: " v < "$TTY"; echo >&2; printf %s "$v" | tr -d '[:space:]'; }
say() { printf '\n%s\n' "$*"; }
stop() { printf '\nStopped: %s\n' "$*" >&2; exit 1; }
main "$@"
