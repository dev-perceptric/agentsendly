Mailjet is an email marketing tool and email API in one, made for marketers and developers who share templates. It was founded in Paris in 2010 and belongs to Sinch (Sweden), which also owns Mailgun. Its data centers are in Europe.

## Plans
- Free: 6,000 emails a month, 200 a day, 1,000 contacts. API, SMTP, webhooks, editor, forms. No card.
- Starter: $8.10 a month billed yearly (about $9 monthly) for 8,000 emails. 2,000 contacts, no daily limit.
- Essential: $17.10 billed yearly ($19 monthly) for 15,000. Unlimited contacts, segments, AI writing, no Mailjet logo.
- Premium: $26.10 billed yearly (about $29 monthly) for 15,000. Automations, landing pages, advanced statistics, team tools, priority support.
- Custom: quote only, with an account manager and deliverability help.

Cost by volume, monthly billing:
- 10,000: Essential at 15,000 emails, $19
- 50,000: Premium $59. Mailjet's pages differ on Essential, showing about $40 to $42.
- 100,000: Premium $112
- 250,000: Premium $265
- 500,000: Premium $499
Yearly billing is 10% less, so Premium at 50,000 is $53.10. These Premium prices took effect on September 9, 2026.
Extra emails per 1,000: $1.52 at 50,000, $1.39 on Premium at 100,000, $1.25 at 250,000, $1.20 at 500,000. Paid plans keep sending and bill the extra. Unused emails expire each month.

## Features and where they start
- API, SMTP and webhooks: Free
- Email editor and form builder: Free
- Brand kit: Starter
- Segments: Essential
- AI writing help: Essential
- 500 address checks and 500 previews: Essential
- Automations: Premium
- Landing pages: Premium
- Team and account management: Premium
- Receiving email (Parse API): Premium at 50,000 emails or more
- Phone and chat support: from the 50,000 tier
- Dedicated IP: Premium at 100,000 or more, on request

## Connects with
- Ready apps in Zapier and Make, and a Lovable connector. Make’s docs don’t say whether its send module takes a template (December 2026).
- n8n: sandbox mode is a switch on the Mailjet credential.
- Official SDKs for PHP, Node.js, Python, Ruby, Java, Go and C#. Mailjet is also the home of MJML, a popular language for responsive email.
- 100+ integrations with stores, CRMs and site builders. Sandbox mode checks a request without sending.
- Webhook events: sent, open, click, bounce, blocked, spam, unsubscribe. Events can be grouped, and a backup address can be set.
- No signature is described; the docs suggest HTTPS with a username and password. Failed calls are retried every 30 seconds for up to 24 hours. An address that keeps failing can be suspended.
- AI: a hosted MCP server that only reads: statistics, contacts, templates and message status. It can't send. A second one searches the documentation. The marketing side has an AI email generator, assistant and segments.

## Compliance, regions and support
- GDPR, ISO 27001 and SOC 2 certified infrastructure. EU data centers. A 99.99% service agreement is stated.
- Statistics are kept 90 days on Free and 13 months on paid plans. Raw transactional content is kept 48 hours at most.
- Online support in the first month only on Free, then from Starter. Priority support on Premium.
- New accounts can be held to 10 emails an hour while in test mode. Upgrading doesn't lift this: Mailjet has to verify your details, and may want a week of good sending first. On Free, emails past 200 a day wait in a queue.

## Good at
- Newsletters and app email from one account and one set of templates
- 6,000 free emails a month, among the most generous here
- Live co-editing for teams
- EU hosting as standard
- Low entry price

## Weak spots
- Receiving email needs Premium at 50,000 or more
- Automations only on Premium
- Strict limits for unverified new accounts
- Webhooks aren't signed
- 50,000 emails cost more than at API-first services

## Not found
- A firm price for Essential at 50,000
- Limits on messages per API call
- HIPAA details (a badge is shown, with no terms)

Source: mailjet.com, mailjet.com/pricing, mailjet.com/ai-info, dev.mailjet.com, documentation.mailjet.com, December 2026
