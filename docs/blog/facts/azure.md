**Closing: Microsoft announced on September 23, 2026 that it’s retiring this service, email included. It stops working after September 30, 2028.** Since October 23, 2026, new customers can’t sign up for the retiring services, according to the email docs. Another part of Microsoft’s guide says new email resources are still possible for now, but advises against it. Don’t recommend it for new projects.

It’s Microsoft’s set of communication APIs for apps on Azure: email, SMS, chat and calling.

## Plans
- Pay as you go: $0.00025 an email plus $0.00012 per MB of data. 1 million emails of 0.2 MB cost $274.
- 50,000 emails: $12.50 plus data.
- New Azure accounts get a $200 credit for 30 days.

## Features and where they start
One price, no tiers:
- REST API, SDKs and SMTP
- Your own domain, or a test domain from Azure
- Starting limit on your own domain: 30 emails a minute, 100 an hour; more on request
- Azure’s test domain: 5 a minute, 10 an hour, can’t be raised
- 50 recipients and 10 MB per email
- Open, click and bounce tracking
- Suppression lists
- Logs through Azure Monitor

## Connects with
REST API, SDKs, SMTP, Azure Event Grid, Azure Monitor. Microsoft points people to Microsoft 365 High Volume Email (inside your company only), Exchange Online, Infobip, Telesign or Blip.

## Good at
- Low price per email
- Fits existing Azure billing and monitoring
- Existing customers have until September 2028 to move

## Weak spots
- It’s being retired
- Only security and critical fixes from now on
- Very low starting limits
- Raising limits needs a request, up to 72 hours
- No direct Microsoft replacement for customer email

## Not found
A free monthly amount of email.

Source: https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide, https://learn.microsoft.com/en-us/azure/communication-services/concepts/service-limits, https://azure.microsoft.com/en-us/pricing/details/communication-services/, December 2026
