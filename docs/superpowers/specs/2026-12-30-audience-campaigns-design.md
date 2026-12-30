# Audience and Campaigns

Approved in conversation on 30 December 2026.

## Why
Customers can use one tool for the emails their app sends and the emails they send to many people. The parts come from
Claritia, where they are tested, restyled to AgentSendly's look.

## Audience
- One table of contacts, lists and segments. A segment is a rule that keeps itself up to date ("opened an email in the
  last 30 days").
- People are added by hand, by CSV or through the API.
- Each import asks where the contacts came from. A bought or rented list is refused.

## Campaigns
- A table with Drafts, Scheduled and Sent.
- A campaign has who gets it, a subject, a sender, a design and a send time. Send works only when a checklist passes.
- It can be paused and resumed, or canceled before anything goes. Results: delivered, opened, clicked, unsubscribed.

## Rules
- Every campaign has an unsubscribe link and the sender's postal address.
- People who unsubscribed, bounced, reported spam or were blocked are always skipped, checked again as each email goes.
- Each recipient counts as one email in the plan's month.
- Sending needs a paid plan. Building and test sends work on Free.
- Bad results (bounces, complaints) pause that workspace's campaigns. Its transactional emails keep going.
- A campaign never sends twice to one person, and a repeated Send queues nothing new.
- Transactional emails go before campaign emails in the queue.

## Not now
A/B tests, automations, ads, forms, CRM, AI planning (Claritia's Campaigns planner), folders, SMS, topics.

## Approaches
1. **Bring over Claritia's parts, trimmed and restyled. Picked.** Keeps the rules it learned the hard way.
2. Copy all of it. Drags in forms, CRM, ads and workflows.
3. Start fresh. Smallest code, but repeats mistakes Claritia already fixed.

## Order
Audience ships first, then Campaigns. The Terms, the homepage FAQ and CLAUDE.md, which rule newsletters out today, change
with Campaigns. The Free and $15 plan change is separate.

## To check outside the code
What Amazon was told AgentSendly sends. If it was only receipts and codes, update them before the first campaign.
