useSend (formerly Unsend) is an open source platform for transactional and marketing email, sending through Amazon SES. It’s for developers who want a dashboard over SES, hosted or on their own server. Country isn’t shown.

## Plans
- Self-host: free. You pay Amazon directly, about $0.10 per 1,000 emails by useSend’s estimate (check Amazon’s current price).
- Cloud: $10 a month, including 25,000 transactional or 10,000 marketing emails. Then $0.40 per 1,000 transactional and $1 per 1,000 marketing emails.
- 50,000 transactional emails work out at $20 a month.
- Both allow unlimited domains, contact books and team members.

## Features and where they start
- Transactional email API: both versions
- SMTP relay: both
- Marketing campaigns and visual editor: both
- Contact books, import and export: both
- Delivery, open, click and bounce tracking: both
- Suppression list: both
- Webhooks: both, since v1.8
- Scheduled campaigns and a campaigns API: both, since v1.7
- Double opt-in and contact variables: both, expanded in v1.9

## Connects with
- REST API and SMTP; TypeScript, Python, Go and PHP
- Webhooks, idempotency keys, a React Email guide
- Licence: AGPL-3.0, as listed by software directories
- Self-hosting needs AWS (SES and SNS), Postgres, Redis and a GitHub app for sign-in; Docker or Railway
- Activity: newest changelog entry is v1.9.0, March 2026; JavaScript SDK last released March 2026; about 4,900 GitHub stars

## Good at
- Low price for transactional volume.
- Contacts aren’t billed.
- No limit on domains or teammates.
- Same product hosted or self-hosted.

## Weak spots
- No free cloud plan is listed.
- Self-hosting has several moving parts.
- Self-hosted sign-in uses GitHub; the docs say email and password login isn’t built.
- No changelog entry since March 2026.
- Marketing email costs 2.5 times as much as transactional.

## Not found
- Automated workflows, inbound email or an MCP server.
- Dedicated IPs, support hours, an uptime promise.

Source: usesend.com, docs.usesend.com, docs.usesend.com/changelog, npm registry, December 2026
