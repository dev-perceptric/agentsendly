Google Workspace gives a business Gmail on its own domain, plus Drive, Meet and Docs. By Google. It isn’t an email API for apps, but an app, website or printer can send a small amount through Gmail’s SMTP.

## Plans
- Starter: $7 a user a month on a one-year plan, $8.40 with no commitment. 30 GB each.
- Standard: $14 on a one-year plan. 2 TB each.
- Plus: $22 on a one-year plan. 5 TB each.
- Enterprise: custom.
- 14-day trial. New customers currently get 50% off for 3 months. The first three plans allow up to 300 users.

## Sending limits
- 2,000 emails a day per user (500 during a trial), 1,500 for mail merge
- 10,000 recipients a day in total, 3,000 of them outside your domain
- 100 recipients per message through SMTP
- SMTP relay: up to 10,000 recipients a day per user
- Apps Script (MailApp): 100 recipients a day on a free Gmail account, 1,500 on Workspace, 50 per message, 6 minutes per run
- Mail merge adds an unsubscribe link to each copy, but there’s no full list of who used it

## Schools and nonprofits
- Education Fundamentals: free for schools that qualify, without mail merge. Education Standard and Plus are paid and have it.
- Workspace for Nonprofits: free for organizations that qualify, without mail merge. Discounts on Business Standard and up.

## Features and where they start
- Email on your own domain: Starter
- Gmail SMTP (smtp.gmail.com, port 465 or 587): any plan, as documented
- SMTP relay (smtp-relay.gmail.com, port 25, 465 or 587), usually tied to your IP address: any plan, as documented
- App passwords: need 2-Step Verification
- Gemini in Gmail: Starter
- Custom layouts and mail merge: Standard
- Vault archive: Plus
- S/MIME encryption: Enterprise

## Connects with
SMTP, Gmail API, OAuth. A plain username and password no longer works: use OAuth or a 16-digit app password.

## Good at
- Nothing new to buy if you already use it
- Real inboxes, so replies arrive
- Simple for contact forms and printers

## Weak spots
- Daily limits an app can outgrow
- Priced per user, not per email
- No delivery webhooks or bounce reports built for apps in the pages read
- App passwords can be blocked by security settings
- Heavy app sending shares limits with a person’s inbox

## Not found
Month-to-month prices for Standard and Plus.

Source: https://workspace.google.com/pricing, https://knowledge.workspace.google.com/admin/gmail/gmail-sending-limits-in-google-workspace, https://knowledge.workspace.google.com/admin/gmail/send-email-from-a-printer-scanner-or-app, December 2026
