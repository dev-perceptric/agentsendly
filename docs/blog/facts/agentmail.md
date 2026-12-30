AgentMail gives AI agents their own email inboxes through an API, so they can send, receive and reply. It’s for developers building agents. Made by AgentMail, Inc.

## Plans
- Free: 3 inboxes, 3,000 emails a month, 100 a day, 3 GB, a “Sent via AgentMail” footer.
- Developer: $20 a month. 10 inboxes, 10 domains, 10,000 emails a month, 1,000 a day, 10 GB, 2 seats, email support.
- Startup: $200 a month. 150 inboxes and domains, 15,000 emails a day, 10 seats, SOC 2 report.
- Enterprise: custom, with SSO, white label, EU hosting and dedicated IPs.
- Add-ons a month: inbox $1, domain $2, 1,000 emails $2, seat $5. Daily limits rise with extra emails.
- 50,000 emails cost about $100: Developer plus 40 email add-ons.

## Features and where they start
- Send, receive and reply: Free
- Threads, labels and drafts: Free
- Scheduled sending: Free
- Webhooks and websockets: Free
- IMAP and SMTP access: Free
- Suppression list: Free
- Own domain: Free, 1 domain on the pricing page
- Removing the footer: Developer
- SOC 2 report: Startup
- Dedicated IP: Enterprise

## Connects with
- Replit has a built-in AgentMail connector (December 2026).

API, SDKs for Python and TypeScript, command line, MCP, IMAP and SMTP. SMTP allows 50 recipients and 10 MB per email.

## Good at
- Real two-way inboxes, not just sending
- Inboxes are cheap to add
- Live events by webhook or websocket
- SPF, DKIM and DMARC are covered

## Weak spots
- 3 inboxes and 100 emails a day on Free
- Big step from $20 to $200
- Webhooks over 1 MB arrive without the message text
- Not meant for bulk marketing

## Not found
An email template editor. Its own pages disagree on whether Free includes a custom domain and on Startup’s monthly limit (one doc says 150,000).

## Checked in the docs, December 2026
- The MCP server is hosted at mcp.agentmail.to, with browser sign-in or an API key. There’s a plugin for ChatGPT.

Source: https://agentmail.to, https://agentmail.to/pricing, https://docs.agentmail.to, December 2026
