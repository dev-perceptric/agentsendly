Resend is an email API for developers, best known for writing emails as React components. It sends transactional email and marketing broadcasts. The company is in San Francisco, United States.

## Plans
- Free: 3,000 emails a month, up to 100 a day. 3 domains, 3 inboxes, 1 webhook endpoint, 30 days of data, ticket support, 10,000 automation runs.
- Pro: $20 a month for 50,000 emails, or $35 for 100,000. No daily limit, 10 domains, 5 webhook endpoints.
- Scale: $90 for 100,000, $160 for 200,000, $350 for 500,000, $650 for 1,000,000, $1,150 for 2,500,000. 1,000 domains, 10 webhook endpoints, Slack support.
- Enterprise: custom price. 99.99% uptime agreement, flexible data retention, single sign-on included.
- Marketing is billed separately by contacts, with no cap on sends: free for 1,000 contacts, $40 for 5,000, $80 for 10,000, $250 for 50,000, $450 for 100,000.

Cost by volume: 10,000 or 50,000 is $20. 100,000 is $35 on Pro or $90 on Scale. 500,000 is $350.
Extra emails: $0.90 per 1,000 on Pro and entry Scale, falling to $0.46 at the largest tier. Pay-as-you-go is off until an admin turns it on, with a cap you can adjust. Without it, sending stops at the limit and blocked emails are not queued.
Add-ons: 100 more domains $20 a month, dedicated IP $30 a month (Scale, over 3,000 emails a day), single sign-on $150 a month (Scale), extra inbox $1 a month.
No yearly discount. Registered nonprofits can apply for 50% off.

## Features and where they start
- API, SMTP and official SDKs: Free
- React Email templates: Free
- Receiving email: Free
- Scheduling and batch sending: Free
- Open and click tracking: Free
- Automations: Free, 10,000 runs, then $0.0015 a run on paid plans
- Inboxes with threads and agent access: Free, 3 included
- No daily limit: Pro
- Slack support: Scale
- Dedicated IP: Scale, add-on
- Single sign-on: Scale, add-on

## Connects with
- Built-in connections: Lovable and Replit connectors, a one-click integration in v0 and Vercel’s Marketplace, which adds `RESEND_API_KEY`. Zapier and Make apps too (December 2026).
- SMTP accepts a `Resend-Idempotency-Key` header.
- Rails: the `resend` gem has an Action Mailer delivery method and an Action Mailbox ingress (`:resend`).
- SDKs and tools shown: Node.js, Python, PHP, Ruby, Go, Rust, Java, Elixir, .NET, plus a command-line tool. Guides for Next.js, Remix, Nuxt, Express, Astro and others.
- 10 API requests a second per team on every plan. Batch sends 100 emails in one request.
- Idempotency keys last 24 hours. Scheduling goes up to 30 days ahead through the API, not SMTP.
- Webhook events for email: sent, delivered, delivery delayed, bounced, complained, opened, clicked, failed, scheduled, suppressed, received. There are also contact, domain, topic, suppression and inbox events.
- Webhooks are signed with Svix headers. Failed calls are retried after 5 seconds, 5 minutes, 30 minutes, 2 hours, 5 hours, 10 hours and 10 hours. You can replay events by hand.
- Inbound: mail to your domain, or to a ready-made resend.app address, is parsed and posted to your webhook. Received emails count toward your quota.
- AI: hosted MCP server with browser sign-in, for Claude, Cursor and others. It can send, read inbound mail, and manage domains, contacts, broadcasts and templates.

## Compliance, regions and support
- SOC 2 Type II, GDPR, multi-factor login and penetration testing on every plan.
- Sends from North Virginia, Ireland, São Paulo or Tokyo. All account data is stored in the United States whichever region you choose.
- Tickets on every plan, deliverability help from Pro, Slack from Scale.
- No approval step: accounts can send in production from signup, once a domain is verified. Bounces must stay under 4% and spam reports under 0.08%, or sending can be paused.

## Good at
- Quick to start, with no account review
- Low price at 50,000 emails ($20) and 100,000 ($35)
- One of the fullest MCP servers in this group
- Clear, signed webhooks with replay
- Templates that live in your code

## Weak spots
- 100 emails a day on Free
- Nothing between Free and $20
- 30 days of data on every self-serve plan
- No EU data storage
- Marketing contacts cost extra

## Not found
- HIPAA position
- Phone support

## Checked in the docs, December 2026
- A scheduled email can be moved or cancelled by ID. Once cancelled, it can’t be scheduled again.
- The hosted MCP server also takes an API key, and there’s an open-source local version. Its setup page doesn’t name ChatGPT.

Source: resend.com, resend.com/pricing, resend.com/docs, December 2026
