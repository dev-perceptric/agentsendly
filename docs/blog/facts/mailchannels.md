MailChannels has an Email API for transactional email, for developers and platforms that send for many customers. Its other products filter outgoing and incoming email for web hosting companies. Its website blocks automated reading, so these facts come from its docs and search results for its own pages.

## Plans
- Free: 100 emails a day, reset at midnight UTC. No open or click tracking. Until you add a payment method, it sends only to verified users on your account.
- Paid Email API: from $10 a month. The smallest plan holds 10,000 emails. Larger plans have fixed monthly prices.
- At the limit, sending pauses. Unused emails don’t roll over. Each recipient counts as one.
- Outbound Filtering, for web hosts: $99.99 a month for 40,000 emails, or $524.99 for 1 million.
- Inbound Filtering: priced per domain, by quote, with a 30-day trial.

## Features and where they start
- API and SMTP sending: all plans, as documented
- DKIM signing: documented without a plan limit
- Signed delivery webhooks: documented without a plan limit
- Subaccounts with their own keys, SMTP passwords and limits: documented without a plan limit
- Suppression lists: documented without a plan limit
- Sending to anyone: once a payment method is added
- Click tracking: paid plans
- Open tracking: not on Free

## Connects with
REST API, SMTP, webhooks, libraries for JavaScript, Python and PHP, Laravel, Symfony, Nodemailer, and a WHMCS plugin for hosts.

## Good at
- Keeps each customer’s sending apart, so one bad sender does less harm
- Long focus on stopping spam for hosting companies
- No fixed per-second sending cap
- Free plan for small projects

## Weak spots
- No incoming email in the Email API
- Nothing between 100 a day and the 10,000 plan
- Sending stops at the limit
- The old free sending for Cloudflare Workers has ended
- Prices are hard to compare from outside

## Not found
Prices at 50,000 emails; log history; country; an MCP server.

Source: https://docs.mailchannels.com/email-api/, https://docs.mailchannels.com/email-api/billing/pricing, https://www.mailchannels.com/pricing/ (from search results), December 2026
