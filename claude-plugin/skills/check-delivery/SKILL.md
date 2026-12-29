---
name: check-delivery
description: Find out what happened to an email sent with AgentSendly, and why one didn't arrive. Use when someone asks whether an email was delivered or opened, why it bounced, failed or never came, or why an API call or webhook isn't working.
---

# Check an email's delivery

Uses the AgentSendly MCP server.

## Steps

1. **Find the send.** Call `list_sends` with the address or time you know, then `get_send` with its ID for every event.
2. **No send there?** The request may have been refused. Call `list_api_requests` and look for errors around that time.
3. **Read the status.**
   - *Delivered:* the other mail server took it. If the person can't see it, it's in spam or a filter.
   - *Bounced* or *blocked:* call `list_blocked` to see why that address gets no email.
   - *Delayed:* the other server asked to try later. It's tried again without any help.
   - *Scheduled:* it hasn't gone yet. `cancel_send` stops it.
4. **Webhook trouble?** `list_webhook_deliveries` shows what was sent and how the address answered.
5. **Answer in two parts:** what happened, with the time, then the one thing to do next.

## Rules

- An open is a hint, not proof: some mail apps open every email, and others hide it.
- Ask before you unblock an address or send again. If it's sent again, use a new `idempotency_key`.
