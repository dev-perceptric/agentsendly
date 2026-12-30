# Automations

Approved in conversation on 30 December 2026.

## Why
Customers set up welcome, trial and win-back emails once, and they send by themselves. The engine and editor come from
Claritia's Workflows, trimmed and restyled.

## What people see
- **Automations** in the sidebar: a list with drafts, live and paused ones. An automation is a trigger, then a column of steps.
- Starts when: someone joins a list, the app sends an event (`POST /api/v1/events`), or someone clicks a link in an email.
- Steps: send an email, wait, wait for a click, if/else, A/B split, add to or remove from a list, webhook, end.
- About eight ready-made ones, written for apps and shops.
- Results: who is inside, where they are, how each email did.

## Rules
- Going live needs a paid plan, a verified domain and a postal address, like campaigns. Building and tests work on Free.
- Each email counts as one, carries an unsubscribe link and the postal address, and skips people who left, bounced or are blocked,
  checked again as it goes.
- A step runs once for each person's run, also when a worker restarts halfway.
- Publishing makes a version. People already inside stay on the version they started on.
- Receipts and codes go before automation emails.
- Bad results pause campaigns and automations together. Transactional email keeps going.

## Not now
Texts, WhatsApp, Slack, Teams, folders, forms, lead routing, CRM, and emails that ignore unsubscribes.

## Approaches
1. **Bring over Claritia's parts, trimmed and restyled. Picked.** Keeps the rules it learned the hard way.
2. Copy all of it. Drags in forms, routing, meetings and texting.
3. Start fresh. Repeats mistakes Claritia already fixed.

## Going live
New tables, so it waits for a yes before it is merged.
