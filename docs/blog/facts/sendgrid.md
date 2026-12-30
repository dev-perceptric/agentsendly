Twilio SendGrid is an email API and SMTP relay for apps, from small products to very large senders. It belongs to Twilio (United States). The old sendgrid.com site has been merged into Twilio.com, but the product still sells under the SendGrid name.

## Plans
- Free trial: $0 for 60 days, 100 emails a day, 1 extra teammate, 1 event webhook, 3 days of searchable activity. No card needed. After day 60 you must upgrade to keep sending. There is no lasting free plan.
- Essentials: $19.95 a month for 50,000 emails, or $34.95 for 100,000. 1 extra teammate, 2 event webhooks, 3 days of activity. No dedicated IP.
- Pro: $89.95 for 100,000, $249 for 300,000, $499 for 700,000, $799 for 1,500,000, $1,099 for 2,500,000. 1 dedicated IP, 1,000 teammates, 5 event webhooks, 7 days of activity, 2,500 address validations.
- Premier: custom price. 5,000 validations and optional email program management.
- Marketing Campaigns is priced separately.

Cost by volume: 10,000 a month is $19.95 (the smallest plan). 50,000 is $19.95. 100,000 is $34.95 on Essentials or $89.95 on Pro. 500,000 means the 700,000 Pro tier at $499.
Going over: sending continues and extra emails are billed. The pricing page doesn't print the rate. A 2022 Twilio notice gave $0.00133 per email on Essentials 50k and $0.0009 on Essentials 100k; treat those as old. Taxes are extra.

## Features and where they start
- API and SMTP: free trial
- Dynamic templates with an editor: free trial
- Inbound Parse (receiving email): free trial
- Event webhook: 1 on trial, 2 on Essentials, 5 on Pro
- Dedicated IP: Pro (1 included, more can be bought)
- Subusers (separate senders in one account): Pro
- Single sign-on: Pro
- Address validation: Pro, 2,500 included
- Email testing: Pro, 60 credits a month
- 1,000 teammates: Pro
- Longer activity history: paid add-on from Essentials
- EU sending and data residency: Pro

## Connects with
- Built-in connections: Replit connector, Zapier app and Make app. Make’s guide asks for a full-access key. No Lovable connector is listed (December 2026).
- The PHP library returns a response for refused sends and throws only on connection errors, so check `statusCode()`.
- Django: django-anymail fully supports SendGrid again since 15.3 (24 November 2026), after dropping support in 13.0.1.
- REST API and SMTP. Official libraries and code examples for Node.js, Python, C#, Java, Go, PHP and Ruby. Azure Functions has a SendGrid output binding.
- Up to 1,000 personalized versions per API request. Scheduling up to 72 hours ahead.
- Webhook events: processed, delivered, deferred, dropped, bounce (including blocked), open, click, spam report, unsubscribe, group unsubscribe, group resubscribe, account status change.
- Webhook security: ECDSA signature with a public key and a timestamp header, OAuth 2.0, or both. Failed calls are retried at growing intervals for up to 24 hours. Each event has an ID for removing duplicates.
- Inbound: point an MX record at mx.sendgrid.net and messages are posted to your URL. Keep messages under 30 MB.
- AI: Twilio hosts an MCP server that searches its documentation, and offers coding-agent skills that include sending through SendGrid. It does not send email by itself.

## Compliance, regions and support
- SOC 2 Type II, GDPR and two-factor login are listed. 
- Uptime: 99.95% standard for the Mail Send API. 99.99% only in months with an email expert package (Email Deliverability, Email Experts as a Service, Email Program Management, or Email Strategy Gold). Credit 10% of the email package fee, claimed within 30 days of the month’s end. The product page shows only 99.99% (twilio.com/en-us/legal/service-level-agreement/twilio-apis).
- HIPAA: not an eligible service, and Twilio can’t sign a BAA for it (twilio.com/docs/sendgrid/ui/account-and-settings/hipaa-compliant).
- EU residency needs an EU subuser, the EU API address and an EU dedicated IP. Existing subusers can't be converted. Marketing, activity search, validation and location stats don't work on EU subusers.
- Support: tickets for everyone. Live chat on paid plans. Phone by callback from Pro.
- Onboarding: confirm your email, verify a sender or domain, turn on two-factor login. A domain must be verified before upgrading. Some accounts are held for review for 24 to 72 hours.

## Good at
- Very large volume: Twilio reports 205 billion emails a month and a 1.9 second median delivery time
- 50,000 emails for $19.95, one of the lower prices among the big names
- Strong tools for many senders: subusers, 1,000 teammates, single sign-on
- Signed webhooks

## Weak spots
- The free option ends after 60 days
- Only 3 days of searchable activity on Essentials, 7 on Pro
- Essentials allows just 1 extra teammate
- Big step from Essentials ($34.95) to Pro ($89.95) at the same 100,000 emails

## Not found
- Current overage rates and the price of an extra dedicated IP
- An official MCP server that sends email

## Checked in the docs, December 2026
- A batch ID goes in with the send request. A batch can be paused or cancelled until 10 minutes before its time. Twilio’s pages disagree on how many batches can be stopped at once (10 or 100).

Source: twilio.com/en-us/products/email-api/pricing, twilio.com/en-us/products/email-api, twilio.com/docs/sendgrid, support.sendgrid.com, December 2026
