---
name: send-email
description: Send a transactional email through AgentSendly, such as a receipt, a welcome, an invite or a reminder, now or at a set time. Use when someone asks to send, schedule, resend or test an email with AgentSendly.
---

# Send an email

Uses the AgentSendly MCP server. A sent email can't be taken back, so check before you send.

## Steps

1. **Find the design.** Call `list_emails`. Each one has an ID and the data it needs, like `name` or `order_url`. If none fits, make one with `create_email` (see the design-email skill), or write a short `subject` and `html` instead.
2. **Collect the data.** Fill every field the email needs. Names, prices, dates and links come from the person or their files: never make them up. Ask for what's missing.
3. **Look at it.** For a design, `preview_email` with the same data shows how it comes out and what would stop it.
4. **Say what will go.** Tell the person who it's to, the subject, the data and when. Wait for their yes, unless they already gave you all of that and asked you to send.
5. **Send.** Call `send_email` with a new `idempotency_key` for this one email. For a time later on, add `scheduled_at` with its time zone, up to 7 days ahead. For several people, call `send_emails`, up to 100 at a time, each with its own key.
6. **Report back.** Give the ID and status. If a send was refused, say why in the API's own words.

## Rules

- After a timeout or an error, try again with the **same** `idempotency_key`, so nobody gets it twice.
- One person per email. Newsletters and cold emails aren't allowed.
- Don't unblock an address to get an email through unless the person asks for that.
