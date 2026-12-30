Mailgun is an email API and SMTP service for developers, with paid tools beside it for validating, previewing and improving email. It began in 2010, is based in San Antonio, Texas, and has belonged to Sinch (Sweden) since 2021.

## Plans
- Free: 3,000 emails a month, up to 100 a day. 1 domain, 1 user, 1 inbound route, 1 day of logs, ticket support.
- Basic: $15 a month for 10,000. No daily limit, 1 domain, 5 inbound routes, 1 day of logs.
- Foundation: $35 for 50,000, first month free. 1,000 domains, unlimited users, template builder, 5 days of logs, 1 day of stored messages.
- Scale: $90 for 100,000, first month free. Single sign-on, 5,000 validations, dedicated IP pools, send time optimization, phone and chat support, 30 days of logs, up to 7 days of stored messages.
- Enterprise: custom, with managed support and burst sending guarantees.

Cost by volume: 10,000 is $15. 50,000 is $35. 100,000 is $75 on Foundation (shown on Mailgun's signup page) or $90 on Scale. The price at 500,000 is set by a slider and could not be read.
Extra emails per 1,000: $1.80 on Basic, $1.30 on Foundation 50k, $1.10 on Foundation from 100,000. Scale is $1.10 at 100,000, $0.90 at 250,000 and $0.75 at 500,000.
Extra dedicated IP: $59 a month. Validations: $1.20 per 100, or $0.80 on Scale.

## Features and where they start
- API and SMTP: Free
- Webhooks, tracking and analytics: Free
- Inbound routes: Free (1), Basic (5), Foundation (full)
- Customizable dashboard: Basic
- Template builder and API: Foundation
- 1,000 domains: Foundation
- Stored message content: Foundation, 1 day
- Dedicated IP: can be added at 50,000; one is included at 100,000 and up
- Single sign-on: Scale
- Send time optimization: Scale
- Phone and chat support: Scale
- Inbox placement and reputation monitoring: Optimize, a separate product
- Subaccounts: contract plans, according to Mailgun's information page

## Connects with
- Ready apps in Zapier and Make, and a Lovable connector. In Make you enter a private API key, and the region is the Base URL under advanced settings (December 2026).
- SMTP hosts: `smtp.mailgun.org` (US) and `smtp.eu.mailgun.org` (EU). TLS 1.2 or higher is required from March 1, 2027.
- Official SDKs for Go, Node.js, PHP, Java, Ruby and Python, as listed in its developer docs. Another Mailgun page also lists C#.
- Messages up to 25 MB. Scheduling 3 or 7 days ahead, depending on plan.
- Webhook events: accepted, delivered, temporary fail, permanent fail, opened, clicked, unsubscribed, complained.
- Webhooks are signed with HMAC-SHA256 using a signing key, a timestamp and a token. Failed calls are retried for about 8 hours, with gaps growing from 10 minutes to 4 hours. Answering 406 stops the retries.
- Inbound routes parse incoming mail and forward it or post it to your app. Mailgun doesn't host mailboxes.
- AI: open-source MCP server for Claude, Cursor, Codex and Gemini CLI, needing an API key and Node.js. A free Cursor plugin adds 15 skills, and there is a command-line tool. They are meant for managing the account, not bulk sending.

## Compliance, regions and support
- GDPR, CCPA, HIPAA, PCI DSS, ISO 27001 and 27701, SOC 1 and SOC 2 are listed.
- Send and store data in the United States or the EU from one account.
- Uptime: 99.99% for API, SMTP and outbound delivery. Credit 5% of the monthly fee per 30 minutes down after the first 0.01%, capped at 50%, claimed within 30 days. No plan is named (mailgun.com/legal/sla).
- HIPAA: the BAA is public (mailgun.com/legal/hipaa-baa) and offered on “eligible plans” that aren’t named (mailgun.com/compare/smtp-com-alternatives). Customers encrypt sensitive data themselves; TLS falls back to plain text unless required.
- Tickets from Free. Live phone and chat are listed on Scale.
- Test domains, and Free accounts without a card, can only send to up to 5 approved addresses.

## Good at
- A real choice of US or EU, from one account
- A long compliance list, including HIPAA
- Flexible inbound routing, available even on Free
- Signed webhooks with long retries
- Plenty of room to grow: pools, validation, inbox testing

## Weak spots
- 1 day of logs on Free and Basic, 5 on Foundation
- One domain until Foundation at $35
- Phone and chat only from $90
- Basic overage of $1.80 per 1,000 is steep
- Useful deliverability tools sit in separate products

## Not found
- Plan prices at 250,000 and 500,000
- Whether new accounts go through business checks
- Chat support on Foundation

## Checked in the docs, December 2026
- Scheduled mail can only be cleared for a whole domain (`DELETE /v3/{domain}/envelopes`). No call to cancel one message was found. The 7-day range needs a plan that stores messages for 7 days.
- The MCP server runs locally and can send. Mailgun says it has no hosted version.

Source: mailgun.com, mailgun.com/pricing, mailgun.com/ai-info, documentation.mailgun.com, help.mailgun.com, December 2026
