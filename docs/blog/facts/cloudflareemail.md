Cloudflare Email Service sends transactional email and routes incoming email, for developers already using Cloudflare. By Cloudflare, Inc. **Sending is still in beta** (public since April 2026). Routing isn’t marked as beta.

## Plans
- Workers Free: sends only to addresses you’ve verified in your own account. That’s fine for alerts to yourself, not for customers.
- Workers Paid: from $5 a month per account. Includes 3,000 emails, then $0.35 per 1,000. Sends to anyone.
- 50,000 emails: $5 plus $16.45, so $21.45.
- Incoming email is unlimited on both. Sends to verified addresses are always free.
- New accounts get a low daily limit that grows with good sending. Cloudflare doesn’t publish the number.

## Features and where they start
- Email routing and forwarding: Workers Free
- Sending to verified addresses: Workers Free
- Sending to anyone: Workers Paid
- Workers binding, REST API and SMTP (port 465 only): both plans, with the Free limit above
- Suppression lists, by account or domain
- Activity log, with email previews for about 7 days
- Events sent to Cloudflare Queues
- Limits: 50 recipients and 25 MiB per email

## Connects with
Cloudflare Workers, REST API, SMTP, Queues, Wrangler, Cloudflare’s MCP servers and agent skills.

## Good at
- Sending and receiving beside your code and domain
- Free, unlimited incoming email
- Low cost if you already pay for Workers
- Three ways to send

## Weak spots
- Sending is a beta
- Transactional only: no marketing email
- Can’t email customers on the free plan
- Daily limit is unknown until you have an account
- SMTP won’t work on port 587
- Events go to Queues; no plain webhook seen

## Not found
The daily limit; templates; dedicated IPs; open and click tracking.

Source: https://developers.cloudflare.com/email-service/, its pricing, limits, SMTP, FAQ and changelog pages, https://developers.cloudflare.com/workers/platform/pricing/, December 2026
