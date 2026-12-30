MailerSend is an email API for product teams, with SMS and WhatsApp beside it. It suits teams where developers and non-developers share the work, and agencies sending for several clients. It keeps its data in the EU.

## Plans
- Free: 500 emails a month, 100 API requests a day, 1 domain, 1 user, 1 template, 1 webhook, 1 day of history. A card is asked for, to prevent abuse.
- Hobby: $7 a month ($6.30 billed yearly) for 5,000. 5 users, 1 domain, 10 templates, 1 webhook, 1 day of history, 1,000 API requests a day.
- Starter: $35 ($31.50 yearly) for 50,000. 5 users, 10 domains, 250 templates, 50 webhooks, 7 days of history, 100 SMS.
- Professional: $110 ($99 yearly) for 50,000. Unlimited users, domains and templates, 30 days of history, 150 SMS, account manager.
- Enterprise: custom.
- 14-day Professional trial, limited to 500 emails a month.

Cost by volume, monthly billing:
- 10,000: Hobby at $7 plus 5,000 extra emails is $14.50
- 50,000: Starter $35, Professional $110
- 100,000: Starter $68, Professional $140
- 500,000: Starter $325, Professional $525
Yearly billing saves 10%. Nonprofits get 30% off, not combined with yearly prices.
Extra emails per 1,000: $1.50 on Hobby and $1.30 on Starter and Professional, lower from 250,000 emails.
Add-ons: extra domain $4 a month, address checks $0.01 each, WhatsApp from $5 for 1,000 messages, phone number $2, longer history from $5.

## Features and where they start
- API and SMTP: Free
- MCP server: Free
- Inbound routing: Free
- Drag-and-drop email builder: Free
- Roles and permissions: Hobby
- Bulk sending: Hobby
- SMS (US and Canada): Starter
- Sending for clients without verifying their domain: Starter
- Split testing: Starter
- MailerSend logo removed: Starter
- 99.5% uptime agreement: Starter
- Live chat: Starter
- API logs for 7 days: Professional
- Dedicated IP: Enterprise accounts sending over 100,000 a week; the price is not public

## Connects with
- Ready apps in Zapier (including a template send) and Make (December 2026).
- Symfony: the bridge sends hosted templates and tags from Symfony 8.2 (`RemoteTemplateEmail`).
- SDKs for PHP, Laravel, Node.js, Python, Go, Ruby and Java.
- Up to 50 recipients an email, 500 emails in a bulk request, 25 MB of attachments, scheduling up to 72 hours ahead.
- 120 email requests a minute, plus the daily request limits above.
- Webhook events: sent, delivered, soft and hard bounce, deferred, opened, clicked, unsubscribed, spam complaint, suppressed, and more for surveys, bulk sends, inbound problems and reputation.
- Webhooks are signed with HMAC-SHA256. You have 3 seconds to answer. Failed calls are retried for about 3 days with growing gaps, then the webhook is paused. Most 4xx answers aren't retried.
- AI: hosted MCP server for Claude, ChatGPT, Cursor and VS Code. It can send email, SMS and WhatsApp, pull reports and create webhooks.

## Compliance, regions and support
- GDPR. Data sits in Google's data center in Belgium, which holds ISO 27001.
- Uptime credits: 5% below 99.5%, 10% below 99%, 15% below 95%, paid only above $1. Claim by the end of the second billing cycle after the incident (mailersend.com/legal/service-level-agreement). The pricing page ticks it for Starter and Professional.
- Two-factor login and single sign-on are offered.
- Support: limited on Free, email from Hobby, email and chat from Starter, priority with onboarding help on Professional.
- New accounts start in a sandbox: 100 emails a month, to 2 recipients at most. You ask for approval from the dashboard, or start the trial. A trial domain lets you test before touching DNS.

## Good at
- Friendly for mixed teams, with a visual builder and roles
- Email, SMS and WhatsApp through one account
- EU hosting for everyone
- Hosted MCP server, even on Free
- Low entry price for small projects

## Weak spots
- Daily API limits: 100 on Free and 1,000 on Hobby
- Only 1 day of history below Starter
- Free asks for a card and allows just 500 emails
- Uptime agreement of 99.5%, below SendGrid’s 99.95% and Mailgun’s 99.99%
- Dedicated IPs out of reach for most

## Not found
- Owner and country in the pages read
- SOC 2 or HIPAA
- Dedicated IP price

## Checked in the docs, December 2026
- The MCP server signs in through the browser.
- Templates loop over a list, and the builder has dynamic tables for order items.

Source: mailersend.com, mailersend.com/pricing, developers.mailersend.com, mailersend.com/help, December 2026
