SMTP2GO is an email sending service built around SMTP, with an API as well. It suits offices, IT teams and managed service providers as much as developers: anything that can use an SMTP server, from Outlook to a website, can send through it. It lists offices in Christchurch, Melbourne, London and Atlanta.

## Plans
- Free: 1,000 emails a month, 200 a day. 5 days of reporting, 1 webhook, up to 5 verified senders. Phone and chat for the first 14 days, then tickets only. It has no end date.
- Starter: $15 a month for 10,000, or $30 for 50,000. 30 days of reporting, phone, chat and ticket support, subaccounts, SMS, up to 10 webhooks.
- Professional: $75 for 100,000, $170 for 250,000, $280 for 500,000, $520 for 1,000,000. Adds a dedicated IP and email testing tools.
- Premier: custom, for more than 3 million a month.
- Yearly billing costs ten months instead of twelve. Paid plans have a 30-day refund promise.

Cost by volume: 10,000 is $15. 50,000 is $30. 100,000 is $75. 500,000 is $280.
Extra emails per 1,000: $1.20 at 10,000, $1 at 50,000, $0.85 at 100,000, $0.70 at 250,000, $0.60 at 500,000. Free doesn't allow extra emails; anything over 200 in a day waits until the next day.

## Features and where they start
- SMTP and API: Free
- Automatic SPF and DKIM setup: Free
- Bounce, spam and unsubscribe tracking: Free
- Blocklist monitoring: Free
- Webhooks: Free, 1; Starter, up to 10
- Phone and live chat: Starter (14 days on Free)
- Subaccounts: Starter
- SMS: Starter
- Scheduled reports: Starter
- Unlimited verified senders: Starter
- Dedicated IP: Professional
- Spam and preview testing: Professional

## Connects with
- The Python library (`smtp2go` on PyPI, 2.3.1) was last released in July 2022.
- SMTP on ports 2525, 8025, 587, 80 and 25, and with SSL on 465, 8465 and 443. The many ports help where a network blocks the usual ones.
- REST API with an official PHP package, and code examples for PHP, Python, Node and Ruby. Setup guides for many apps and devices, plus Zapier.
- Messages up to 50 MB through the API, and 100 addresses in each of To, CC and BCC. Scheduling up to 3 days ahead.
- Webhook events: processed, delivered, open, click, bounce, spam, unsubscribe, resubscribe, reject, plus SMS events.
- No webhook signature is described. You protect the address with a username and password, or by allowing only SMTP2GO's IPs. Failed calls are retried up to 35 times over 48 hours, and you can retry by hand.
- Inbound: its help pages describe outbound sending only, and no way to parse incoming mail was found.
- AI: hosted MCP server that works with Claude, ChatGPT, Cursor, Codex and Gemini CLI, plus agent skills. It can search the API and carry out real requests, so use a key with narrow permissions.

## Compliance, regions and support
- The company has ISO 27001 and ISO 9001. Its US data centers list ISO 27001, SOC 1, SOC 2 and PCI DSS, and Amsterdam lists SOC 1 and SOC 2.
- US, EU and Australian servers. People who sign up from the EU or UK are placed on the EU servers. GDPR data agreement available.
- Support around the clock.
- Free accounts are held to 25 emails an hour until a sender domain is verified. New paid accounts are reviewed once and limited to 1,000 emails a day until it's done.

## Good at
- Phone support from $15 a month, rare at this price
- Works with old devices and office software, not just code
- Dedicated IP included at $75
- Easy domain setup
- Clear subaccounts for service providers

## Weak spots
- No inbound email found
- Webhooks aren't signed
- No official Java library. Its docs list .NET, Go, Python, Node.js, PHP, Ruby and Rust
- 5 days of reporting on Free
- New paid accounts are slowed at first

## Not found
- HIPAA position
- Published uptime agreement
- API request limit for sending

Source: smtp2go.com, smtp2go.com/pricing, developers.smtp2go.com, support.smtp2go.com, December 2026
