Twilio Verify is an API that sends one-time codes and checks them, for developers who want sign-in or phone and email checks without building the code logic. Made by Twilio.

## Plans
- Pay as you go: $0.05 per successful verification, plus the fee of the channel used.
- SMS in the US adds $0.0083; WhatsApp in the US adds $0.0034. Push and authenticator codes have no extra channel fee.
- Email: the $0.05 fee, plus SendGrid’s own email pricing.
- Volume pricing: custom. Free trial without a card.

## Features and where they start
No feature tiers are shown; everything is priced by use.
- Email codes: pay as you go, with a SendGrid account
- SMS, WhatsApp and voice codes: pay as you go
- Authenticator codes, push and passkeys: pay as you go
- Silent Network Auth: pay as you go, fee varies by country
- Own sender address and name for email: pay as you go, address verified in SendGrid
- Own email templates: pay as you go, built as SendGrid Dynamic Templates
- Codes of 4 to 10 digits: pay as you go
- Message templates in 42 languages: pay as you go
- Fraud Guard and rate limits: pay as you go

## Connects with
API, helper libraries (Ruby among them) and SendGrid for email. Sender and template can be changed per request. Stytch device fingerprinting is an add-on.

## Good at
- Many channels behind one API, in 200+ countries
- You pay for successful verifications, not for users
- Templates and locales can be chosen per request
- SOC 2 Type 2 and HIPAA are listed. HIPAA covers SMS and voice to and from US numbers only; the email channel isn’t eligible (Twilio’s Architecting for HIPAA guide).

## Weak spots
- Email needs a second product, SendGrid, with its own bill
- $0.05 per check adds up for email, which is cheap to send elsewhere
- One email integration per Verify service
- It checks codes only; user accounts and sessions are yours to build
- Magic links aren’t a documented feature

## Not found
How long email codes last, email sending limits, support for email services other than SendGrid.

## Checked in the docs, December 2026
- A verification expires after 10 minutes by default and allows 5 checks. The email page doesn’t give a separate time.

Source: https://www.twilio.com/en-us/user-authentication-identity/verify, https://www.twilio.com/en-us/verify/pricing, https://www.twilio.com/docs/verify/email, December 2026
