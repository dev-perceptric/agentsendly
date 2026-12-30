Mailtrap is an email platform for developers with three products: live sending, a sandbox that catches test emails, and email marketing. Each is priced and billed on its own. It suits teams that want to test email safely and then send it with the same company.

## Plans (Email Live Sending)
- Free: 4,000 emails a month, 150 a day. 1 domain, 1 user, 3 days of logs.
- Basic: $15 a month for 10,000, $20 for 50,000, $30 for 100,000. 5 domains, 3 users, 5 days of logs. No dedicated IP.
- Business: $85 for 100,000, $200 for 250,000, $300 for 500,000, $450 for 750,000. 100 domains, 100 users, 15 days of logs, dedicated IP.
- Enterprise: $750 for 1,500,000, $1,250 for 2,500,000. 30 days of logs, audit logs.
- Yearly billing saves up to 20% (Basic from $12 a month). EU accounts pay in euros, from €13.

Cost by volume: 10,000 is $15. 50,000 is $20. 100,000 is $30 on Basic or $85 on Business. 500,000 is $300.
Extra emails per 1,000: $1 on Basic, $0.88 on Business, $0.55 on Enterprise, up to a cap. Free stops at its limit. Received emails count toward the same quota.
- Sandbox: free for 50 test emails a month, then $17 for 500, $42 for 5,000, $123 for 50,000.
- Marketing: free for 500 contacts, then $15 for 10,000 contacts and 30,000 emails.

## Features and where they start
- API, SMTP and SDKs: Free
- Inbound email: Free
- Webhooks and templates: Free
- Separate bulk stream: Free
- Open tracking and stats by mailbox provider: Free
- Click tracking: Basic
- IP allowlist: Basic
- Dedicated IP with automatic warm-up: Business
- Single sign-on and sub-accounts: Business
- 24/7 live chat: Business
- Migration help: Business
- Audit logs: Enterprise

## Connects with
- The Node.js library needs Node.js 22 or newer. The PHP library includes Laravel and Symfony transports and needs a PSR-18 HTTP client.
- SDK pages for Node.js, Python, PHP, Ruby, Java, .NET, Go, Elixir, Perl and Scala, plus a command-line tool.
- Messages up to 10 MB; Business and higher can ask for 30 MB.
- Webhook events: delivery, bounce, soft bounce, spam complaint, open, click, unsubscribe, suspension, reject, and preference changes on the bulk stream.
- Webhooks are signed with HMAC-SHA256, with a secret for each one. Events arrive in batches of up to 500, about every 30 seconds.
- Failed calls are retried every 5 minutes, up to 35 attempts. After that the webhook is paused until you resume it yourself.
- Inbound: create an address on Mailtrap's domain or your own; messages become JSON, sent by webhook or read through the API.
- AI: an MCP server you run with Node.js, or install as a Claude Desktop extension. It covers sending, sandbox tests, templates, logs, inbound mail, contacts and campaigns.

## Compliance, regions and support
- GDPR, ISO 27001, SOC 2 Type 2 and two-factor login on every plan.
- Global or EU region, chosen at signup and never changeable. EU accounts lack the Heroku and Salesforce connections and Office 365 sign-in, and SDK support for the EU is listed as coming soon.
- Email support Monday to Friday on Free and Basic. 24/7 email and chat, with priority, from Business.
- New accounts start at 150 emails an hour. Paid plans begin at 600 or 800, and support can raise it. Extra emails wait in a queue.
- There is a compliance check on your domain. Cold outreach and bought lists are not allowed.

## Good at
- Testing and sending from one company
- 100,000 emails for $30 is among the lowest prices here
- Statistics split by Gmail, Outlook, Yahoo and others, even on Free
- Inbound email and signed webhooks on Free
- Strong set of certificates at every price

## Weak spots
- Three products mean up to three bills
- Short logs: 3 to 5 days on Free and Basic
- No click tracking on Free
- Hourly limits for new accounts
- Region can't be changed later

## Not found
- Company name and country in the pages read
- HIPAA position
- A hosted MCP server

Source: mailtrap.io, mailtrap.io/pricing, mailtrap.io/pricing.md, docs.mailtrap.io, December 2026
