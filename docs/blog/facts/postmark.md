Postmark is an email service for apps that puts fast, reliable transactional email first. It has run since 2010 and belongs to ActiveCampaign (United States). It suits teams whose receipts, sign-in codes and alerts have to arrive quickly.

## Plans
- Free: 100 emails a month, no extra emails allowed. It never expires. 10 domains, 6 users.
- Basic: $15 a month for 10,000. 5 domains, 4 users, 5 servers, 15 message streams.
- Pro: $16.50 for 10,000. 10 domains, 6 users, 10 servers, 30 streams, inbound email.
- Platform: $18 for 10,000. Unlimited domains, users, servers and streams.
- No daily limit on any plan. Sent and received emails both count.

Cost by volume (Basic / Pro / Platform):
- 10,000: $15 / $16.50 / $18
- 50,000: $55 / $60.50 / $66
- 125,000: $115 / $126.50 / $138 (the tier to use for 100,000)
- 300,000: $245 / $269.50 / $294
- 700,000: $455 / $500.50 / $546 (the tier to use for 500,000)
Extra emails per 1,000: $1.80 on Basic, $1.30 on Pro, $1.20 on Platform, slightly less at high volume. They are added to the next bill.
Add-ons: dedicated IP from $50 a month (Pro or higher, from 300,000 emails a month), longer history from $5 a month (Pro or higher), DMARC monitoring from $14 a month per domain.
Monthly billing only. Unused emails don't roll over. Bootstrapped companies can ask for a $75 credit.

## Features and where they start
- API and SMTP: Free
- Message streams (separate lanes for transactional and bulk email): Free
- 45 days of full message history: Free
- Templates with an editor: Free
- Webhooks: Free
- Open and link tracking: Free
- Two-factor login: Free
- Inbound email: Free and Pro; Basic doesn't have it
- Bulk Email API: Basic
- History up to 365 days: Pro, add-on
- Dedicated IP: Pro, add-on
- Unlimited domains and users: Platform

## Connects with
- SMTP: the server token is username and password, and mail goes to the default transactional stream. Another stream needs its own SMTP token (access key and secret key). SMTP must be turned on in the server’s settings (postmarkapp.com, December 2026).
- Ready apps: Zapier and Make (send an email, with or without a template, plus triggers). Lovable has a connector (December 2026).
- n8n has a Postmark Trigger node only: delivery, bounce, open, click, spam complaint and subscription change. It has no inbound event and no send node.
- The official Python SDK is `postmark-python` on PyPI, and it’s fully async. The PHP library (`wildbit/postmark-php` 7.0.0, July 2025) allows PHP 8.1 to 8.4.
- REST API and SMTP. Official libraries: TypeScript, Node.js, Python, Ruby, Rails, .NET, Java and PHP, plus a command-line tool. Go has only a community library (postmarkapp.com/developer/integration/official-libraries). Migration guides cover SendGrid, Mailgun, Amazon SES, SparkPost, Mandrill and Resend.
- Webhook events: delivery, bounce, spam complaint, open, click, subscription change, inbound and SMTP API error.
- Webhooks are not signed. Postmark says it doesn't support HMAC signatures; you protect the address with a username and password and an IP allowlist.
- Outbound webhooks are retried six times, after 1, 5, 10, 10, 10 and 15 minutes. Most 4xx answers are not retried.
- Inbound email becomes JSON posted to your URL, retried up to 10 times over about 10.5 hours. Messages can be up to 35 MB.
- AI: an official open-source MCP server with 24 tools for sending, templates, search and diagnosis, run on your own computer. There are also Postmark Skills for coding agents.

## Compliance, regions and support
- GDPR, with a data agreement and standard contract clauses for everyone. SOC 2 is listed on the pricing page.
- Uptime: no figure or agreement found; the terms don’t warrant continuous service (postmarkapp.com/terms-of-service).
- Not HIPAA compliant, and no business associate agreement.
- Data is stored in the United States, near Chicago and on AWS. No EU storage.
- Support is the same on every plan: email, plus live chat Monday to Friday, 9am to 6pm Eastern. Not 24/7.
- Every new account is reviewed by a person, usually within 24 hours on weekdays. Until then you can only send to your own verified domains. A Gmail or Yahoo signup address counts against you.

## Good at
- Careful sender vetting, so shared IPs stay clean
- Transactional and bulk email never share a lane
- 45 days of full content on every plan, including Free
- Good support without paying extra
- Small steps between plans

## Weak spots
- Only 100 free emails a month
- $55 for 50,000 emails, against $20 to $35 at several rivals
- Webhooks aren't signed
- US storage only, and no HIPAA
- Basic has no inbound email, though Free and Pro do

## Not found
- Whether phone support is offered today (its pages differ)

Source: postmarkapp.com, postmarkapp.com/pricing, postmarkapp.com/developer, postmarkapp.com/support, github.com/ActiveCampaign/postmark-mcp, December 2026
