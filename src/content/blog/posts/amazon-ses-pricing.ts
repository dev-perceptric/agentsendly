import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "amazon-ses-pricing",
  keyword: "amazon ses pricing",
  title: "Amazon SES pricing in 2027: plans, limits and cheaper options",
  description: "Amazon SES costs $0.16 per 1,000 emails on Essentials. See what Pro, IPs, data and other AWS services add, with three worked bills and four options.",
  category: "Pricing",
  intro: [
    "If you’ve read that Amazon SES costs ten cents per 1,000 emails, you’ve read something that is now half true. New accounts start on a plan called Essentials, at $0.16 per 1,000. The ten-cent rate still exists, under the name à la carte, and you can switch to it.",
    "Either way it’s the lowest price among the well-known services by a long distance. What’s harder to see is the rest: data, dedicated IPs, address checks, and the other Amazon services that SES leans on to tell you what happened to an email.",
    "Here you’ll find the current plans side by side, the parts people forget to budget for, and three bills calculated from start to finish. There’s also a frank look at when paying more elsewhere works out cheaper overall.",
  ],
  before: [
    {
      id: "current-prices",
      title: "What Amazon SES charges today",
      blocks: [
        { p: "For most senders the answer is **$0.16 per 1,000 emails with no monthly fee**. That’s $1.60 for 10,000, $8 for 50,000 and $80 for 500,000, before a small charge for data." },
        {
          table: {
            head: ["Plan", "Monthly fee", "Per 1,000 emails", "What it adds"],
            rows: [
              ["Essentials", "None", "$0.16, up to 10 million a month", "Deliverability insights for email sent through SES"],
              ["Pro", "$105 per account and region", "$0.22", "Managed dedicated IPs, address validation, wider monitoring"],
              ["Enterprise", "$500 per account and region", "$0.23", "Sending from two regions, and tenants to keep senders apart"],
              ["À la carte", "None", "$0.10", "Nothing bundled, each extra billed on its own"],
            ],
          },
        },
        { p: "Every recipient counts as one email. A message with one person in “to” and four in “cc” is billed as five." },
      ],
    },
    {
      id: "which-plan",
      title: "Which SES plan makes sense?",
      blocks: [
        {
          list: [
            "**À la carte** is for people who know what they want. If you’d never open the insights that come with Essentials, you save six cents per 1,000. That’s $3 a month at 50,000 emails and $60 at a million.",
            "**Essentials** is a good place to begin. The deliverability advice can catch a missing DNS record or a rising bounce rate, and at small volumes it costs you pennies.",
            "**Pro** starts to make sense when you’d otherwise buy several extras. Inbox placement tests alone cost $1,250 a month as an add-on and are part of Pro at $105.",
            "**Enterprise** is for companies that can’t stop sending if one Amazon region has trouble, or that send for many customers and want each kept separate.",
          ],
        },
      ],
    },
    {
      id: "hidden-parts",
      title: "The parts people forget to budget for",
      blocks: [
        {
          list: [
            "**Data.** It’s $0.12 per GB. Amazon’s own example has 250,000 emails of 32 KB adding $0.96. Attachments change that quickly, and files grow by about a third when they’re encoded for email.",
            "**Dedicated IPs.** A standard one is $24.95 a month. Managed IPs, where Amazon handles the warm-up, are $15 a month plus $0.08 per 1,000 emails.",
            "**Address validation.** $0.01 for each address checked, which is $100 for a list of 10,000.",
            "**Inbound email.** $0.10 per 1,000 messages received.",
            "**Neighboring services.** Delivery events go out through SNS, EventBridge, Firehose or CloudWatch, and stored mail sits in S3. Each has its own charge.",
          ],
        },
        { p: "There’s no lasting free allowance on the pricing page. New AWS customers can get up to $200 in credits to use within 12 months, and SES use can come out of that." },
      ],
    },
  ],
  listTitle: "Simpler options than Amazon SES",
  listIntro: "None of these beats SES on price per email. They compete on the total, once you count the tools you’d build around it and the hours you’d spend. Prices were checked in December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "The missing tools on top of SES delivery",
      like: "Search, templates and webhooks are already built",
      body: [
        "AgentSendly sends through Amazon SES, which makes this a neat comparison: the engine is the same, and you’re pricing what sits around it. 10,000 emails cost $15 rather than $1.60, and 50,000 cost $39 rather than $8.",
        "For that $31 difference at 50,000, you skip several building jobs. There’s a visual editor, since no such thing was found in SES. There’s a page where you type a customer’s address and see each email’s status. Signed webhooks go straight to your app, so you don’t need to pass events through SNS and store them. Bounced and complaining addresses are blocked for you.",
        "You also skip the sandbox request, though new workspaces do have a daily limit that starts at 1,000 emails and doubles each week.",
        "The sums change as volume rises. At 100,000 emails you’d pay $59 against $16, and that’s the largest plan, so bigger senders need SES or another service. You also give up what only AWS offers here: a choice of regions, dedicated IPs and fine control over every setting. It’s a newer company too, with no published uptime promise.",
      ],
      features: [
        ["Visual editor and `{{variables}}`", "Free"],
        ["Search by customer address", "Free"],
        ["Signed webhooks sent directly to your app", "Free"],
        ["Automatic blocking of bounced addresses", "Free"],
        ["Attachments, up to 5 files and 10 MB", "Free"],
        ["Contacts and campaigns", "10k plan, $15 a month"],
      ],
      good: ["Same delivery engine with the everyday tools in place", "One flat price, with no data or event charges to track", "Non-developers can edit templates"],
      improve: ["Around five times the SES price at 50,000 emails", "The plans end at 100,000 emails a month", "No regions or dedicated IPs to choose"],
      pick: "you like what SES costs but don’t want to build the editor, the log and the event handling yourself.",
      skip: "you already have those pieces working. Going direct to SES saves you the difference every month.",
      wrap: "A reasonable trade when $31 a month costs less than your time.",
    },
    {
      tool: "resend",
      best: "Developers who want a clean API and logs today",
      like: "$12 a month more than SES at 50,000",
      body: [
        "Resend is the option that makes many people pause over SES. At 50,000 emails it’s $20 against $8, and at 100,000 it’s $35 against $16. For $12 to $19 a month you get official libraries, 30 days of data, signed webhooks and inbound parsing, all working on the first day.",
        "Put a value on your own time and the comparison settles itself. If wiring up events and a small log viewer takes two days, no realistic saving at 50,000 emails pays that back within a year.",
        "It starts more easily as well. There’s no sandbox to leave. You verify a domain and send, and up to 3,000 emails a month are free, with a limit of 100 a day.",
        "The balance tips once volume is high. 500,000 emails are $350 on Resend’s Scale plan and $80 on SES, a gap of $270 a month. A dedicated IP also needs that Scale plan plus $30, where Amazon adds one for $24.95 at any size.",
      ],
      features: [
        ["Official libraries and React Email", "Free"],
        ["Direct signed webhooks", "Free"],
        ["30 days of searchable data", "Free"],
        ["50,000 emails", "Pro, $20 a month"],
        ["100,000 emails", "Pro, $35 a month"],
        ["500,000 emails", "Scale, $350 a month"],
      ],
      good: ["The smallest premium over SES up to 100,000 emails", "Production sending without an approval wait", "Limits on extra spending that you control"],
      improve: ["More than four times the SES price at 500,000", "Account data stays in the US whichever region sends", "Webhook endpoints are limited: one on Free, five on Pro"],
      pick: "you send up to 100,000 emails and would rather write features than plumbing.",
      skip: "you’re in the high hundreds of thousands. SES will save you thousands of dollars a year.",
      wrap: "For many small teams this is the cheaper choice once hours are counted.",
    },
    {
      tool: "elasticemail",
      best: "Bulk sending on a low, fixed price",
      like: "50,000 emails for $19 without touching AWS",
      body: [
        "Elastic Email aims at the same reader as SES, someone who wants sending to be cheap, and wraps it in a normal dashboard. Its Starter plan is $19 a month for up to 50,000 emails, with an email designer and templates included.",
        "That’s $11 above the $8 you’d pay Amazon. The difference buys the designer, support by chat or email with a reply promised within 24 hours, and a free plan of 3,000 emails a month at 100 a day.",
        "Look closely at two limits before you compare further. Webhooks and inbound email only begin on the Pro plan, at $49 for the same 50,000 emails. Logs last 3 days on Starter and 7 on Pro, then they’re deleted. An app that needs to react to bounces is therefore comparing $49 with $8 plus whatever event handling it builds on AWS.",
        "Its price rises on a slider for larger volumes, up to 10 million emails. The figures above 50,000 couldn’t be confirmed for this guide, so ask for your own number before planning around it.",
      ],
      features: [
        ["Email API and SMTP relay", "Free"],
        ["Email designer and templates", "Free"],
        ["50,000 emails with 3 days of logs", "Starter, $19 a month"],
        ["Webhooks and inbound email", "Pro, $49 a month"],
        ["Subaccounts and 7 days of logs", "Pro, $49 a month"],
        ["Private IP", "Paid add-on"],
      ],
      good: ["Ready to use without cloud skills", "A designer and templates from the free plan", "Human support even when you pay nothing"],
      improve: ["Webhooks cost $30 a month more than Starter", "Logs disappear after 3 to 7 days", "Marketing is a separate product with its own account"],
      pick: "you send newsletters or notices over SMTP and don’t need delivery events in your app.",
      skip: "you need webhooks at a low price. Resend includes them even on its free plan.",
      wrap: "Good value on Starter, with a noticeable step up to Pro.",
    },
    {
      tool: "smtp2go",
      best: "Offices and websites that need SMTP and a phone number",
      like: "Someone answers when you call",
      body: [
        "SES assumes there’s a developer nearby. SMTP2GO assumes there might be a printer, an old accounting program and a WordPress site that all need to send email, and nobody with much time to sort it out.",
        "The Starter plan is $15 for 10,000 emails or $30 for 50,000. Against $1.60 and $8 at Amazon, that looks steep until you add what’s included: phone and chat support at any hour, 30 days of reports, and guided domain setup. AWS bills its support separately.",
        "Old equipment is a real point in its favor. It accepts connections on a long list of ports, which helps when an office network or internet provider blocks the usual ones.",
        "At 100,000 emails the Professional plan costs $75 and includes a dedicated IP. On SES à la carte, the same setup would be 100 × $0.10 = $10 plus $24.95 for the IP, about $35. You’d be paying $40 a month for support, reports and testing tools. Some teams will happily take that deal, and developers with AWS skills probably won’t.",
      ],
      features: [
        ["SMTP and API", "Free"],
        ["Guided SPF and DKIM setup", "Free"],
        ["Phone, chat and ticket support", "Starter, $15 a month"],
        ["30 days of reports", "Starter, $15 a month"],
        ["Subaccounts for clients", "Starter, $15 a month"],
        ["Dedicated IP and preview testing", "Professional, $75 a month"],
      ],
      good: ["Round-the-clock help on every paid plan", "Works with devices and office software", "Servers in the US, EU and Australia"],
      improve: ["Roughly nine times the SES price at 10,000 emails", "No way to receive email was found", "A first review limits new paid accounts to 1,000 emails a day"],
      pick: "you look after a business’s email without a development team, and you’d like a person to call.",
      skip: "you’re building an app that needs signed webhooks or inbound email. Resend has both.",
      wrap: "The most comfortable option here for anyone who isn’t a programmer.",
    },
  ],
  afterList: [
    {
      id: "ses-bills",
      title: "Three Amazon SES bills, step by step",
      blocks: [
        { p: "**A small invoicing app: 20,000 emails, each about 200 KB with its PDF.** Sending is 20 × $0.16 = $3.20. The data is 20,000 × 200 KB = 4 GB, and 4 × $0.12 = $0.48. Total: **$3.68 a month**. Notice that attachments already make up 13% of it." },
        { p: "**A growing marketplace: 300,000 emails of 32 KB, with one dedicated IP.** Data is 9.6 GB × $0.12 = $1.15 either way. À la carte, sending is 300 × $0.10 = $30 and a standard IP is $24.95, so the total is $30 + $24.95 + $1.15 = **$56.10**. On Pro it’s $105 + (300 × $0.22) = $105 + $66 = $171, plus data, or **$172.15**. Pro only wins if you’d use its validation and monitoring." },
        { p: "**A large platform: 2 million emails split over two regions on Pro.** The monthly fee applies in each region. (2 × $105) + (2,000 × $0.22) = $210 + $440 = **$650**, before data. The same volume on Essentials is 2,000 × $0.16 = **$320**. That second $105 is easy to miss when planning a backup region." },
      ],
    },
    {
      id: "total-cost",
      title: "When a pricier service costs less",
      blocks: [
        { p: "SES gives you sending. To match what a finished service offers, you’d usually add somewhere to receive events, a place to store them, a page to search them, and a way for colleagues to edit templates. The gap in monthly price tells you how much building is worthwhile:" },
        {
          table: {
            head: ["Emails a month", "SES Essentials", "Resend", "Yearly difference", "Building time that pays back in a year at $60 an hour"],
            rows: [
              ["10,000", "$1.60", "$20", "$220.80", "Under 4 hours"],
              ["50,000", "$8", "$20", "$144", "Under 2.5 hours"],
              ["100,000", "$16", "$35", "$228", "Under 4 hours"],
              ["500,000", "$80", "$350", "$3,240", "54 hours"],
            ],
          },
        },
        { p: "The $60 is only an example, so swap in your own rate. The shape stays the same: below about 100,000 emails, a ready-made service is hard to argue with, and at half a million the work can pay for itself." },
      ],
    },
    {
      id: "reduce-costs",
      title: "How to keep an SES bill low",
      blocks: [
        {
          steps: [
            "**Compare your plan with à la carte.** Multiply your monthly thousands by $0.06. If the insights in Essentials aren’t worth that much to you, switch.",
            "**Link to files.** A secure download link in place of a large PDF cuts data charges, and smaller emails tend to load faster too.",
            "**Send to one region unless you need more.** Pro and Enterprise fees repeat for each one.",
            "**Set a billing alert in AWS.** A bug that sends in a loop can produce a real bill, and an alert at twice your normal month catches it early.",
            "**Look after your bounce rate.** Above 5% brings a review and above 10% can pause sending, which costs far more than any fee.",
          ],
        },
      ],
    },
    {
      id: "good-deal",
      title: "Is Amazon SES a good deal?",
      blocks: [
        { p: "For a team that already works in AWS and sends in volume, it’s the best price you’ll find. For a first product with 5,000 emails a month, the $0.80 bill is almost beside the point, because the cost is in the setup and the approval wait." },
        { p: "If you’re weighing it against one service, see [Resend vs Amazon SES](/blog/resend-vs-amazon-ses) or [Mailgun vs Amazon SES](/blog/mailgun-vs-amazon-ses). For a wider search, there’s a guide to the [cheapest email APIs](/blog/cheapest-email-api) and another to [Amazon SES alternatives](/blog/amazon-ses-alternatives)." },
      ],
    },
  ],
  faq: [
    ["Is Amazon SES free?", "There’s no free monthly allowance shown today. New AWS customers can receive up to $200 in credits, valid for 12 months, and at $0.16 per 1,000 that covers a lot of email."],
    ["Why do some sites say SES costs $0.10 per 1,000 emails?", "That was the well-known rate, and it’s still available as the à la carte option. New accounts begin on Essentials at $0.16, which includes deliverability insights, and you can change over at any time."],
    ["How much does it cost to send 1 million emails with Amazon SES?", "$160 on Essentials or $100 à la carte, plus data. A million emails of 32 KB is 32 GB, which adds about $3.84."],
    ["Does Amazon SES charge for bounced emails?", "Pricing is based on the emails you send, so plan on paying for attempts that bounce. Keeping your list clean protects both your bill and your sending rights."],
    ["Do I need a dedicated IP on SES?", "Most senders don’t. Amazon’s shared addresses suit small and medium volumes, while a dedicated one needs steady sending to build its reputation. If you do want one, it’s $24.95 a month."],
    ["How long does it take to get out of the SES sandbox?", "AWS gives a first reply within 96 hours. You ask separately for each region, and until then you can send 200 emails a day to addresses you’ve verified."],
  ],
  close: [
    "To see where you stand, take last month’s email count, multiply by 0.16 and divide by 1,000. Then write down who on your team would look after the setup. If a name comes easily, SES is a wonderful bargain.",
    "If it doesn’t, there’s no shame in paying a little more for something finished. Your evenings are worth something too.",
  ],
};
