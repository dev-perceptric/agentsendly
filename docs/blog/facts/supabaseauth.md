Supabase Auth is the sign-in part of Supabase, an open source backend built around a Postgres database. It suits developers who want users and data in one place. Made by Supabase Inc.

## Plans
Auth comes with the whole Supabase plan.
- Free: 50,000 monthly active users, 2 active projects, 500 MB database, community support. Projects pause after 1 week without activity.
- Pro: from $25 a month, 100,000 monthly active users, then $0.00325 each. 7 days of logs, email support.
- Team: from $599 a month, with SOC 2 and ISO, 28 days of logs.
- Enterprise: custom.
- Extras: custom domain $10 a month, phone MFA $75 a month.

## Features and where they start
- Magic links and email codes: Free
- Social sign-in: Free
- Custom SMTP: Free
- Send Email hook, to send with your own code: Free
- Removing Supabase branding from emails: Pro
- SAML SSO: Pro, 50 users included, then $0.015 each
- Leaked password protection: Pro
- Session timeouts: Pro
- All auth hooks: Team

## Connects with
- Edge functions can’t connect on ports 25 and 587, so use an HTTP API there.
- Free projects created since June 3, 2026 need custom SMTP or the Send Email hook before Auth email templates can be edited (supabase.com/docs, December 2026).

SDKs for JavaScript, Flutter, Python, C#, Kotlin and Swift. Any SMTP service works; the docs name Resend, AWS SES, Postmark, SendGrid, ZeptoMail and Brevo.

## Good at
- Custom SMTP on the free plan
- Low price per extra user
- Open source, and you can host it yourself
- Sign-in sits beside your database

## Weak spots
- The default email sender only reaches your own team members, at 2 emails an hour, on every plan
- So every live app needs its own email service
- After you add SMTP, the limit starts at 30 emails an hour until you raise it
- Free projects pause after a quiet week
- Big jump from Pro to Team

## Not found
Passkey support on the pages we read, an SLA for the default email sender (the docs say there’s none).

## Checked in the docs, December 2026
- The docs warn that mail scanners can use up a magic link, and suggest an emailed code or a confirm button on your own page.

Source: https://supabase.com/auth, https://supabase.com/pricing, https://supabase.com/docs/guides/auth/auth-smtp, December 2026
