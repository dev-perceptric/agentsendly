import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "amazon-ses-vs-sendgrid",
  keyword: "amazon ses vs sendgrid",
  title: "Amazon SES vs SendGrid: which one should you pick in 2027?",
  description: "Amazon SES is cheaper, but you build more yourself. Compare the real cost against SendGrid, the parts you’d have to build, and when each one makes sense.",
  category: "Comparisons",
  intro: [
    "On paper this looks like an easy win. Sending 100,000 emails costs about $16 on Amazon SES and $34.95 on SendGrid, so why would anyone choose the second one?",
    "The answer is everything around the sending. SendGrid comes with a dashboard, a template editor, webhooks and a chat window with a person in it. SES hands you a very good engine and the freedom to build the rest. If you already have a team that lives in AWS, that’s a gift. If you don’t, those savings can disappear into a few long evenings.",
    "So this comparison is really about building or buying. You’ll see which parts SES leaves to you, roughly how the money works out, and how to tell which side of the line you’re on.",
  ],
  before: [
    {
      id: "build-or-buy",
      title: "Should you build on SES or buy SendGrid?",
      blocks: [
        { p: "**Go with Amazon SES** when you already run on AWS, someone on the team is comfortable with its permissions and queues, and you send enough for the difference to matter. At 500,000 emails a month, SES Essentials costs about $80 against SendGrid’s $499 tier. That buys a fair amount of engineering." },
        { p: "**Go with SendGrid** when email is a supporting part of your product and nobody wants to look after it. At 50,000 emails you’d save about $12 a month with SES, which won’t cover even an hour of building your own event log." },
        { p: "A middle road exists as well. Several services add a friendlier layer over SES, and there’s a list in the guide to [Amazon SES alternatives](/blog/amazon-ses-alternatives)." },
      ],
    },
    {
      id: "what-is-included",
      title: "What’s included and what you build",
      blocks: [
        {
          table: {
            head: ["The job", "Amazon SES", "SendGrid"],
            rows: [
              ["Sending by API or SMTP", "Included", "Included"],
              ["Designing templates", "Stored through the API, with no visual editor found", "Browser editor for dynamic templates"],
              ["Knowing about bounces", "Events go to SNS, EventBridge, Firehose or CloudWatch", "Webhooks straight to your app"],
              ["Searching for one customer’s email", "Takes extra setup", "Activity feed, 3 or 7 days"],
              ["Receiving email", "Saved to S3, or passed to SNS or Lambda", "Posted to your app"],
              ["Getting help", "Through AWS Support", "Tickets for all, live chat once you pay, phone callback on Pro"],
              ["Regions", "More than 30, several in the EU", "US, or EU from Pro"],
              ["Starting limits", "200 emails a day to verified addresses until approved", "100 emails a day for 60 days"],
            ],
          },
        },
        { p: "SNS, EventBridge and the other names in that column are separate AWS services, each with its own settings and its own small bill. None of them is hard on its own. The work is in joining them up and keeping them healthy." },
      ],
    },
  ],
  listTitle: "Amazon SES and SendGrid, reviewed",
  listIntro: "Two very different products that happen to do the same core job. Prices were read in December 2026.",
  items: [
    {
      tool: "ses",
      best: "Engineering teams on AWS with volume to justify the setup",
      like: "You pay $0.16 per 1,000 emails and nothing at all in a month you don’t send",
      body: [
        "Amazon SES is a building block more than a finished email service. It accepts your message, signs it, delivers it and reports back. AWS assumes you have opinions about everything that happens next, and it gives you good parts to act on them.",
        "For a team that already uses Lambda and S3, this can be lovely. A bounce can trigger a function that updates your customer record. Incoming invoices can land in a storage bucket and start a workflow. Access is controlled with the same roles as the rest of your system, so there’s no extra password to rotate.",
        "The first week asks for patience. New accounts start in a sandbox, limited to 200 emails a day and one a second, and only to addresses you’ve verified. You request production access for each region, and AWS aims to give a first answer within 96 hours. After that you watch your own rates: bounces above 5% bring a review and above 10% can pause you.",
        "The pricing has layers, too. Essentials is plain usage. Pro adds $105 a month per account and region for managed dedicated IPs and wider monitoring. Data is billed at $0.12 per GB, which you’ll notice if you attach large PDFs.",
      ],
      features: [
        ["API, SMTP and AWS SDKs", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights", "Essentials, $0.16 per 1,000"],
        ["Event publishing to other AWS services", "Every account"],
        ["Managed dedicated IPs and address validation", "Pro, $105 a month plus usage"],
        ["Two-region sending and tenants", "Enterprise, $500 a month plus usage"],
        ["À la carte sending", "$0.10 per 1,000, extras billed apart"],
      ],
      good: ["The lowest sending cost of the well-known email services", "Scales from ten emails to many millions on one price list", "Uses the permissions and tools your AWS team knows", "More regions to choose from than SendGrid"],
      improve: ["Turning bounce events into something useful is your job", "No browser editor for the people who write the emails", "Costs are spread over several AWS line items"],
      pick: "you send hundreds of thousands of emails a month, already work in AWS, and have an engineer who’ll own this for the long run.",
      skip: "you’re a small team without AWS experience, or your marketers need to change emails themselves. SendGrid gets you there faster.",
      wrap: "Amazon SES is superb value once your own time is taken care of.",
    },
    {
      tool: "sendgrid",
      best: "Teams that want the finished parts and predictable monthly pricing",
      like: "The dashboard, templates, webhooks and chat come as one package",
      body: [
        "Seen from the SES side, SendGrid is a list of things you no longer have to make. There’s an editor for templates, a feed of recent activity, automatic handling of bounced addresses and a webhook that sends events straight to your app. A developer can have it all working in an afternoon.",
        "It’s especially helpful for people outside engineering. Your support lead can check whether a message was delivered without an AWS login, and a marketer can fix a headline. On SES both of those need a tool that somebody on your side has to write and maintain.",
        "It does ask you to fit into its plans. The jump from 100,000 to 300,000 emails moves you from $34.95 or $89.95 up to $249, while the same step on SES adds about $32. A growing company can feel that quite suddenly.",
        "History is the other soft spot, at three days on Essentials and seven on Pro. So even here, you may end up saving webhook events in your own database. The difference is that you’d be adding to something that already works.",
      ],
      features: [
        ["REST API and SMTP relay", "Free trial"],
        ["Template editor", "Free trial"],
        ["Event webhook with a signature", "Free trial"],
        ["Live chat with support", "Essentials, $19.95 a month"],
        ["Dedicated IP and 1,000 teammates", "Pro, $89.95 a month"],
        ["Email program management", "Premier, custom price"],
      ],
      good: ["Far less to build before your first real email", "People without AWS access can still help customers", "One bill with a known price each month", "A published uptime agreement of 99.95%"],
      improve: ["Costs rise in big steps past 100,000 emails", "Short activity history, even on Pro", "EU storage needs Pro and a separate subuser"],
      pick: "you’d like email working this week, your volume is under 100,000 a month, and your developers have better things to build.",
      skip: "you’re past half a million emails a month and already run on AWS. SES would cost a fraction of the price.",
      wrap: "SendGrid charges for convenience, and for most small teams that’s money well spent.",
    },
  ],
  afterList: [
    {
      id: "true-cost",
      title: "The true cost, with your time included",
      blocks: [
        {
          table: {
            head: ["Emails a month", "SES Essentials", "SendGrid", "SES saves each month"],
            rows: [
              ["50,000", "$8", "$19.95", "$11.95"],
              ["100,000", "$16", "$34.95", "$18.95"],
              ["500,000", "$80", "$499 (tier for 700,000)", "$419"],
            ],
          },
        },
        { p: "Data adds a little to the SES column. AWS’s own example puts it at $0.96 for 250,000 emails of 32 KB each, so it only becomes noticeable with attachments. The services around SES, such as storage and queues, are billed on their own." },
        { p: "Now add time. Suppose the missing parts take an engineer three days to build and half a day each quarter to look after. That’s about 40 hours in the first year. At $75 an hour it comes to $3,000. Saving $18.95 a month would take over 13 years to pay that back. At 500,000 emails, it takes a little over seven months." },
        { p: "The hours and the rate are only an example, so swap in your own. The shape of the result rarely changes: SES pays off with volume, or when the AWS plumbing already exists." },
      ],
    },
    {
      id: "parts-to-build",
      title: "The parts you’d build on SES",
      blocks: [
        { p: "If you’re leaning toward SES, this is a realistic list to plan for. None of it is exotic, and the first two are worth having before launch." },
        {
          list: [
            "**A bounce and complaint handler.** It listens for events, marks bad addresses and stops your app writing to them again.",
            "**A searchable log.** Store the message ID, recipient, template and each event. Your support team will ask for it within a month.",
            "**An alarm on your rates.** CloudWatch can warn you when bounces creep toward 5%, well before AWS writes to you.",
            "**A way to edit templates.** This can be files in Git, or a small internal page if other people write the copy.",
            "**A queue in front of sending.** Accounts have a maximum rate per second, and a queue keeps a busy hour from turning into errors.",
          ],
        },
      ],
    },
    {
      id: "daily-use",
      title: "Who can use it day to day?",
      blocks: [
        { p: "Think about the people who’ll touch email after launch, because most of them won’t be the engineer who set it up." },
        { p: "A support agent wants to type in an address and see what happened. In SendGrid that’s a login and a search, as long as the email is recent. With SES you’d give them a page you built, or they’d ask a developer each time. Three such questions a week can wear thin for both sides." },
        { p: "A finance person wants to know what email will cost next quarter. SendGrid is one number on one invoice until you cross into a new tier. SES is usage spread over a few lines of the AWS bill, which is cheaper and harder to explain." },
        { p: "A security reviewer may prefer SES. Access can be limited by role, and there’s no separate vendor to assess if AWS is already approved. AWS also lists SES among its HIPAA-eligible services, though you still have to set it up correctly, and this isn’t legal advice." },
      ],
    },
    {
      id: "deliverability",
      title: "Will SES or SendGrid land in more inboxes?",
      blocks: [
        { p: "Both have the reach and the standing to deliver well. What tips the result is your own domain, your list and how people react to what you send, and those come with you to either service." },
        { p: "The tools for improving it are arranged differently. SES includes deliverability insights on Essentials, then adds managed dedicated IPs on Pro. SendGrid puts a dedicated IP, address validation and email tests on its own Pro plan. If you’d like a specialist to guide you, SendGrid’s Premier plan offers program management." },
      ],
    },
    {
      id: "migrate",
      title: "How to migrate from SendGrid to Amazon SES",
      blocks: [
        {
          steps: [
            "**Ask for production access first.** Describe what you send, how people opted in and how you handle bounces. Do it in the region you plan to use, since approval doesn’t carry over.",
            "**Verify your domain.** SES gives you DKIM records to add to your DNS. Keep SendGrid’s records until you’ve finished.",
            "**Set up events before sending.** Create a configuration set that publishes bounces and complaints, and confirm that your handler catches a test one. AWS has a mailbox simulator for this.",
            "**Import your suppression list.** Add every address that bounced or complained at SendGrid to the account-level list in SES.",
            "**Convert templates.** Both use double curly braces, though you’ll want to simplify anything with complex conditions.",
            "**Raise volume slowly.** Send a tenth of your traffic through SES, then a third, then the rest, checking your bounce rate at each stage.",
          ],
        },
        { p: "Going from SES to SendGrid is lighter work, because you’re replacing things you built with things that come ready. Keep your event log running for a few weeks in case someone asks about an older email." },
      ],
    },
  ],
  faq: [
    ["Is Amazon SES cheaper than SendGrid?", "Yes, at every volume. 50,000 emails cost about $8 on SES Essentials and $19.95 on SendGrid. The gap becomes large above 100,000 emails a month."],
    ["Is Amazon SES free?", "There’s no monthly free allowance shown on its pricing page today. New AWS customers can get up to $200 in credits to use within 12 months, which would cover a lot of email."],
    ["Does Amazon SES have a dashboard?", "It has a console with settings and overall sending figures. It isn’t a friendly place to look up one customer’s email, and searchable history needs extra setup."],
    ["Why is my SES account stuck in the sandbox?", "Every new account starts there. You need to request production access for each region, and a detailed answer about your opt-in and bounce handling helps. AWS says it gives a first response within 96 hours."],
    ["Can SES send marketing emails?", "It can deliver them, and it’s a cheap way to do it. You’d need your own tool for lists, design and unsubscribes, or an application that runs on top of SES."],
  ],
  close: [
    "A practical way to settle this is to ask your team one question: who’ll fix it if bounces stop being recorded in March? If a name comes up straight away, SES is a great choice. If the room goes silent, let SendGrid or something like it carry the load.",
    "You can go deeper on the numbers in the [Amazon SES pricing](/blog/amazon-ses-pricing) and [SendGrid pricing](/blog/sendgrid-pricing) guides. Either way you’ll end up with a service that can grow with you for a very long time.",
  ],
};
