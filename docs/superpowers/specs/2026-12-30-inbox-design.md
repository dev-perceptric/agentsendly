# Inbox

Approved in conversation on 30 December 2026.

## Why
People answer campaigns and automations, and until now those answers went to a mailbox outside the app. A team should be
able to read them, share them out and write back in one place.

## What people see
- **Inbox** in the sidebar: conversations on the left, the open one on the right, with Open, Mine, Done and Spam.
- A conversation has the email they answered, every message since, who they are in Audience, and files they sent.
- Give it to a teammate, leave a private note, answer, mark it done. A new answer opens it again.

## Rules
- Turned on once for the workspace. It then covers new campaigns and automations, unless an email has its own reply address.
  Apps still choose per send with `replies: true`, and `email.replied` keeps working.
- On every plan. Each answer we send counts as one email and goes out once, from the address of the first email.
- Out-of-office notes open nothing. A sender we can't check gets a warning. Likely spam has its own tab.
- With the Inbox off, an app's replies go to its webhooks and aren't kept.

## Large emails
SNS returns emails over about 150 KB, which is most photos. SES now stores incoming mail in S3 and SNS says where it is.
Until `ops/emails.sh` has run again with the S3 line in the key's policy (README, Sending), it works the old way.

## Not now
Live chat, connecting Gmail or Outlook, AI-written answers, saved replies, new emails that aren't answers, files in our
answers, alerts to teammates, API and MCP actions.

## Going live
New tables, so it waits for a yes before it is merged.
