Clerk is a sign-in and user management service with ready-made screens, aimed at developers who build with React and Next.js. Made by Clerk, Inc.

## Plans
- Hobby: free for 50,000 monthly retained users per app, 3 dashboard seats, up to 3 social connections, 1 day of logs, community support.
- Pro: $25 a month, or $20 billed yearly. 50,000 users included, then $0.02 each and less at volume. 7 days of logs, email support.
- Business: $300 a month, or $250 billed yearly. 10 seats (extra $20), 30 days of logs, SOC 2 report, priority support.
- Enterprise: custom, billed yearly, with a 99.99% SLA and HIPAA.
- Add-ons: B2B $100 a month, Administration $100 a month, Billing 0.7%.

## Features and where they start
- Email codes and email links: Hobby
- Custom domain: Hobby
- Invitation emails and waitlist: Hobby
- Webhooks: Hobby
- Custom email templates: Pro
- Removing Clerk’s branding: Pro
- Multi-factor sign-in and passkeys: Pro
- SMS codes: Pro, $0.01 each in the US and Canada
- SSO: Pro, 1 connection, then $75 each
- Audit logs: Business

## Connects with
SDKs for React, Next.js and Expo, API, webhooks, MCP and a command line tool. Live apps send email from your own domain, with SPF and DKIM set by DNS records. The part before the @ and the reply-to can be changed. You can turn off Clerk’s delivery per template and send the email yourself from the `email.created` webhook (the name in Clerk’s own code types; one docs page writes `emails.created`). The switch is “Delivered by Clerk” on each template, on the dashboard’s Emails page. The event also arrives for emails Clerk delivers, with `delivered_by_clerk` set to true.

## Good at
- Counts retained users, with 50,000 free
- Email from your own domain in production
- Easy handover to your own email service by webhook

## Weak spots
- Template editing needs Pro
- No SMTP field: using your own sender means writing code
- 1 day of logs on the free plan
- Sessions are fixed at 7 days on Hobby

## Not found
Email sending limits, an SMTP setting.

## Checked in the docs, December 2026
- Email links last 10 minutes. By default they only work on the device and browser that asked.

Source: https://clerk.com, https://clerk.com/pricing, https://clerk.com/docs, December 2026
