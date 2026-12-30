Brevo is a marketing platform with a transactional email API inside it, along with SMS, WhatsApp, a sales CRM and automation. It suits small businesses that want newsletters and app email in one account. It used to be called Sendinblue, a name that still appears in its server addresses, and hosts its data in France and Germany.

## Plans
Campaigns and transactional emails share one monthly volume.
- Free: 300 emails a day, up to 100,000 stored contacts, no card.
- Starter: from $9 a month for 5,000 emails. 1 user, email support. Removing the Brevo logo costs $12 a month ($10.80 billed yearly).
- Standard: from $18 for 5,000. Automation, A/B testing, landing page, no logo. Up to 3 users.
- Professional: from $499 for 150,000. 10 users, phone support, WhatsApp, push, AI segments.
- Enterprise: from $2,499. Dedicated IP, single sign-on, several accounts under one.
- Yearly billing saves 10%.
- Verified nonprofits: 20% off monthly and yearly plans, by coupon from support (read in search results of help.brevo.com and brevo.com/company/ngos).

Cost by volume, monthly billing:
- 10,000: Starter $17, Standard $35
- 50,000: Starter $56, Standard $97
- 100,000: Starter $82, Standard $139
- 500,000: Standard $429
Small tiers limit contacts too: 500 at 5,000 emails, 1,500 at 10,000, 2,500 at 15,000, then 500,000.
Going over: one-time credit packs, from 5,000 to 1 million emails, act as a backup and never expire. Brevo's help pages put a dedicated IP at $251 a year, on Professional and Enterprise.

## Features and where they start
- Transactional API and SMTP: Free
- Drag-and-drop editor and templates: Starter lists them; check Free
- AI writing help: Starter
- MCP for Claude and ChatGPT: Starter, on the pricing page
- Sign-up forms and segments: Starter
- Multi-step automation: Standard
- A/B testing and heatmaps: Standard
- Landing pages: Standard, 1 included
- WhatsApp campaigns and push: Professional
- Phone support: Professional
- Dedicated IP: Professional as an add-on, Enterprise included
- Single sign-on: Enterprise

## Connects with
- Ready apps in Zapier and Make, and a Lovable connector. Zapier’s Send Transactional Email takes HTML or text, and no template field is listed (December 2026).
- REST API and SMTP. Official SDKs for PHP, Node.js, Python, Ruby, Go, Java, C# and Rust.
- Up to 1,000 emails in one API request, and 1,000 requests a second. Attachments up to 25 MB. Idempotency keys last 30 minutes.
- 150+ integrations, including WordPress, WooCommerce, Shopify, Magento and Zapier.
- Transactional events: sent, delivered, opened, clicked, soft bounce, hard bounce, invalid email, deferred, spam, unsubscribed, blocked, error. Up to 40 webhooks.
- No signature is described. Webhooks can be protected with a username and password, a bearer token, custom headers or an IP allowlist.
- Failed calls are retried after 10 minutes, 1 hour, 2 hours and 8 hours. Most 4xx answers and any 5xx answer stop the retries, so a brief server error can lose an event.
- Inbound parsing: two MX records on a subdomain, then parsed mail is posted to your webhook with links to attachments.
- AI: hosted MCP server for contacts, campaigns and CRM, with sign-in or a key. That key can read and change the whole account.

## Compliance, regions and support
- ISO 27001, GDPR, CCPA and CASL. Data hosted in France and Germany. 99.9% uptime stated.
- Transactional logs stay until you set a limit of 1 to 24 months. Email previews are off until you turn them on.
- Email support from Starter, in 6 languages. Phone from Professional.
- On Free, up to 1,000 emails past the daily 300 wait in a queue; the rest are not delivered.

## Good at
- Marketing and app email in one place, with SMS and WhatsApp
- EU hosting as standard
- 300 free emails a day is about 9,000 a month
- Logs can be kept far longer than at most rivals
- Many official SDKs

## Weak spots
- More than a pure email API at 50,000 ($56 against $20)
- Webhooks give up after a 5xx answer
- Jump from Standard to Professional at $499
- Few users before Professional
- Lots of marketing features to look past if you only need an API

## Not found
- How new accounts are approved
- Prices of credit packs
- Plan needed for inbound parsing

## Checked in the docs, December 2026
- Scheduling through the transactional API goes up to 72 hours ahead. A DELETE call cancels one email by its message ID, or a batch by its batch ID (developers.brevo.com/docs/schedule-batch-sendings).
- Templates repeat a block of items, with the editor’s repeatable content or a typed for loop.
- MCP: browser sign-in or an MCP key. There’s also a Brevo plugin in ChatGPT’s directory.

Source: brevo.com/products/transactional-email, brevo.com/pricing, brevo.com/pricing.md, developers.brevo.com, help.brevo.com, December 2026
