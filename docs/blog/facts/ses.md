Amazon SES (Simple Email Service) is Amazon Web Services' pay-as-you-go email sending and receiving service. It suits developers who already use AWS, or who send enough to care about every cent and can build the missing pieces. Amazon is in the United States.

## Plans
- Essentials: $0.16 per 1,000 emails up to 10 million a month, no monthly fee. Includes deliverability insights for email sent through SES. New accounts start here.
- Pro: $0.22 per 1,000, plus $105 a month per account and region. Adds managed dedicated IPs, address validation and wider deliverability monitoring.
- Enterprise: $0.23 per 1,000, plus $500 a month per account and region. Adds two-region sending and tenants (separate senders kept apart).
- À la carte: $0.10 per 1,000, each extra feature billed on its own. You can switch to it at any time.
- No free monthly allowance is shown. New AWS customers get up to $200 in credits, to use within 12 months.

Cost by volume, before data charges:
- 10,000: $1.60 on Essentials, $1 à la carte
- 50,000: $8, or $5 (Pro: $116)
- 100,000: $16, or $10 (Pro: $127)
- 500,000: $80, or $50 (Pro: $215)
Data costs $0.12 per GB; AWS's own example adds $0.96 for 250,000 emails of 32 KB. Every recipient counts as one email. There is no overage, since you pay for what you send.
À la carte extras: standard dedicated IP $24.95 a month, managed IPs $15 a month plus $0.08 per 1,000, validation $0.01 an address, inbound email $0.10 per 1,000. Services such as SNS, S3 and CloudWatch are billed separately.

## Features and where they start
- API, SMTP and AWS SDKs: Essentials
- Deliverability insights: Essentials
- Autonomous Replies (AI agents that answer email): Essentials
- Email templates through the API: every account
- Event publishing: every account
- Managed dedicated IPs: Pro, or an add-on
- Address validation: Pro, or an add-on
- Inbox placement tests: Pro, or $1,250 a month
- Two-region sending: Enterprise, or an add-on
- Tenants: Enterprise, or an add-on
- Archiving: add-on on every plan

## Connects with
- API, SMTP, and AWS SDKs including JavaScript, Python, PHP, Java and .NET.
- Up to 50 recipients per message and 40 MB through the newer API or SMTP. 20,000 templates per region.
- Events: send, delivery, delivery delay, bounce, complaint, reject, open, click, rendering failure, subscription.
- There are no direct webhooks. Events go to SNS, EventBridge, Firehose or CloudWatch. SNS can call your address: its messages are signed, and by default it retries 50 times.
- Inbound: receipt rules save mail to S3, or pass it to SNS or Lambda. Mail Manager adds routing and filters.
- AI: a sample MCP server that AWS doesn't recommend for production, agent skills for the AWS MCP Server (September 2026), and Autonomous Replies, which connects to Bedrock AgentCore or Lambda.

## Compliance, regions and support
- On AWS's list of HIPAA-eligible services; you still have to set it up correctly.
- Uptime: 99.9% a month in each region, every account. Credits 10% below 99.9%, 25% below 99%, 100% below 95%, paid only above $1. Claim through AWS Support by the end of the second billing cycle after the incident (aws.amazon.com/pinpoint/sla).
- HIPAA: PHI only after accepting an AWS business associate agreement (aws.amazon.com/compliance/hipaa-eligible-services-reference).
- More than 30 regions, including several in the EU and two for US government. SMTP and receiving aren't in all of them.
- New accounts start in a sandbox: 200 emails a day, 1 a second, and only to verified addresses. You ask to leave it for each region, and AWS first replies within 96 hours.
- Bounces above 5% bring a review, and above 10% can pause sending. Keep complaints under 0.1%.
- Help comes through AWS Support.

## Good at
- By far the lowest price in this group
- Handles very large volume
- Widest choice of regions
- Fits neatly with other AWS services

## Weak spots
- Sandbox and approval before real sending
- You build your own event handling, and searchable history takes extra setup
- No visual template editor was found
- Pricing has many parts
- Costs of other AWS services add up

## Not found
- Support prices
- SOC and ISO details specific to SES

Source: aws.amazon.com/ses, aws.amazon.com/ses/pricing, docs.aws.amazon.com/ses, docs.aws.amazon.com/sns, docs.aws.amazon.com/general, December 2026
