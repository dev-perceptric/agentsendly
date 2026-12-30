Auth0 is a hosted sign-in service for apps of any size, from a side project to large companies. Made by Okta, Inc.

## Plans
- Free: up to 25,000 monthly active users, 1 custom domain (card check), 5 organizations, 1 enterprise connection, 3 admins, 1 day of logs, community support.
- Essentials: $35 a month for up to 500 monthly active users. 10 organizations, 3 tenants, 5 days of logs, standard support.
- Professional: $240 a month for up to 500 monthly active users. 12 tenants, 10 days of logs.
- Enterprise: custom, with a 99.99% SLA and 30 days of logs.
- Startups can apply for a free year.

## Features and where they start
- Passwordless sign-in: Free
- Unlimited social sign-in: Free
- Self-service SSO and SCIM: Free
- Email workflow: Essentials
- Customized signup and login: Essentials
- Multi-factor sign-in (Pro MFA): Essentials
- Role management: Essentials
- Log streaming: Essentials, 1 stream
- Enterprise MFA: Professional
- Custom database connections: Professional
- Breached password detection, basic: Professional

## Connects with
API and 30+ SDKs. Email can go through Amazon SES, Azure Communication Services, Mandrill, Microsoft 365, Resend, SendGrid, SparkPost, Mailgun or any SMTP server. An Action can hand delivery to your own code. Templates use Liquid.

## Good at
- Generous free user count
- Long list of email services, plus plain SMTP
- SSO and passwordless on the free plan

## Weak spots
- The built-in email sender is for testing only: 10 emails a minute, from no-reply@auth0user.net, with no template changes
- So a live app needs a separate email service
- Paid plans start at only 500 active users, against 25,000 on Free
- Logs last 1 day on Free and 10 on Professional

## Not found
Official word on whether the Free plan allows your own email provider: the pricing page puts the email workflow on Essentials, while community posts say it works.

Source: https://auth0.com, https://auth0.com/pricing, https://auth0.com/docs, December 2026
