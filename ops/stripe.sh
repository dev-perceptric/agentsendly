#!/usr/bin/env bash
# Turns on payments: sudo bash /docker/agentsendly/src/ops/stripe.sh
# It asks for a Stripe secret key and makes the rest in Stripe: the plans and prices in src/lib/plans.ts, the webhook and
# the billing page (worker/setupStripe.ts). Start with a test key (sk_test_…) and pay with card 4242 4242 4242 4242, then
# run it again with the live one (sk_live_…). Safe to run again; "stripe.sh update" uses the saved key, for example
# after a price changed.
set -euo pipefail
umask 077
. "$(dirname "$(readlink -f "$0")")/lib.sh"
TTY=${TTY:-/dev/tty}
KEYS=$DIR/app.env

saved() { sed -n "s/^$1=//p" "$KEYS" | tail -1; }
main() {
  [ "$(id -u)" = 0 ] || die "run it with sudo"
  [ -f "$KEYS" ] || die "AgentSendly isn't set up in $DIR"
  site=https://$(get DOMAIN); old=$(saved STRIPE_SECRET_KEY); key=$old
  if [ "${1:-}" != update ] || [ -z "$old" ]; then
    read -rsp "Stripe secret key, sk_test_… or sk_live_… (nothing shows while you paste): " key < "$TTY"; echo
    key=$(printf %s "$key" | tr -d '[:space:]')
  fi
  case "$key" in pk_*) die "that's the publishable key. Copy the secret one, it starts with sk_. Nothing was changed" ;; esac
  [[ "$key" =~ ^sk_(test|live)_[A-Za-z0-9]{10,}$ ]] || die "that isn't a Stripe secret key. Nothing was changed"
  case "$old" in sk_live_*) [ "${key#sk_live_}" != "$key" ] || die "real payments are on. A test key would turn them off. Nothing was changed" ;; esac
  exec 9> "$DIR/.lock"; flock -w 900 9 || die "an update is still running. Run this again in a few minutes"

  say "making the plans in Stripe (about 20 seconds)"
  # The key goes in through a pipe, not the command line, where other users could see it.
  told=$(printf %s "$key" | dc run --rm -T --no-deps worker node worker/setupStripe.ts "$site" 9<&-) || die "Stripe didn't take it. The line above says why. Nothing was saved"
  account=$(sed -n 's/^account\t//p' <<< "$told" | cut -f1); name=$(sed -n 's/^account\t//p' <<< "$told" | cut -f2)
  [ -n "$account" ] && grep -q $'^env\tSTRIPE_WEBHOOK_SECRET=' <<< "$told" || die "Stripe's answer was cut off. Run this again"
  was=$(saved STRIPE_ACCOUNT)
  case "$old" in sk_live_*) [ -z "$was" ] || [ "$was" = "$account" ] || die "this key is for another Stripe account ($name) than the one people pay now. Nothing was saved" ;; esac

  { grep -v '^STRIPE_' "$KEYS" || true; printf 'STRIPE_SECRET_KEY=%s\nSTRIPE_ACCOUNT=%s\n' "$key" "$account"; sed -n 's/^env\t//p' <<< "$told"; } > "$KEYS.new"
  mv "$KEYS.new" "$KEYS"
  # Customers and plans from a test key aren't real, and another key doesn't know them.
  case "$old" in sk_test_*) if [ "$was" != "$account" ] || [ "${key#sk_test_}" = "$key" ]; then
    sql -c "update public.workspaces set plan = 'free', plan_status = null, stripe_customer_id = null, stripe_subscription_id = null, current_period_end = null, billing_interval = null where stripe_customer_id is not null"
  fi ;; esac
  dc up -d --no-deps agentsendly-web worker || die "it didn't restart. The lines above say why"
  # The app answers an unsigned event with 400 once it has the webhook's secret.
  for _ in $(seq 40); do
    if [ "$(curl -s -m 10 -o /dev/null -w '%{http_code}' -X POST -d '{}' "$site/api/stripe/webhook" || true)" = 400 ]; then
      case "$key" in
        sk_live_*) say "done: real payments are on, to the Stripe account \"$name\"" ;;
        *) say "done: test payments are on, to the Stripe account \"$name\". No real card is charged. Buy a plan at $site/settings?tab=billing with card 4242 4242 4242 4242, any future date and any CVC" ;;
      esac
      exit 0
    fi
    sleep 3
  done
  die "saved, but the app didn't come back. Look at: docker logs agentsendly-agentsendly-web-1"
}
main "$@"
