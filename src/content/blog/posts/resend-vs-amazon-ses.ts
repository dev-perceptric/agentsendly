import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "resend-vs-amazon-ses",
  keyword: "resend vs amazon ses",
  title: "Resend vs Amazon SES: which one should you pick in 2027?",
  description: "Resend costs $20 for 50,000 emails and Amazon SES about $8. See what the extra $12 buys, the volume where SES starts to pay off, and how to move over.",
  category: "Comparisons",
  intro: [
    "Twelve dollars a month. That’s what separates Resend and Amazon SES at 50,000 emails, and it’s a small enough sum that the usual “SES is so much cheaper” advice deserves a second look.",
    "At a million emails, the sum is $490 a month, and the advice starts to make sense again. Somewhere between those two points is a line where doing more of the work yourself becomes worthwhile, and it sits in a different place for each team.",
    "This guide helps you find yours. It covers what Resend includes for the extra money, what SES can do that Resend can’t, and how to keep your options open if you’d like to start with one and end up on the other.",
  ],
  before: [
    {
      id: "in-brief",
      title: "Resend or SES, in brief",
      blocks: [
        { p: "Start with **Resend** if your product is young, your team is small, or nobody has set up AWS permissions before. You’ll be sending the same day, and the log, templates, webhooks and incoming mail are ready to use." },
        { p: "Go with **Amazon SES** if you send several hundred thousand emails a month, need a particular region, or want email to sit inside infrastructure you already run. Your bill will be hard to beat, and you’ll have full say over how it’s put together." },
        { p: "Plenty of teams could reasonably do both in sequence. Launch on Resend, keep your sending code tidy, and look at SES again when the bill passes $200 a month." },
      ],
    },
    {
      id: "feature-by-feature",
      title: "Feature by feature",
      blocks: [
        {
          table: {
            head: ["Feature", "Resend", "Amazon SES"],
            rows: [
              ["Time to first real email", "As soon as your domain is verified", "After approval, with a first reply within 96 hours"],
              ["Email history", "30 days, searchable", "Extra setup needed"],
              ["Webhooks", "Signed, sent straight to your app", "Through SNS or another AWS service"],
              ["Largest recipient count per request", "100 separate emails in a batch", "50 recipients on one message"],
              ["Protection from double sends", "Idempotency keys for 24 hours", "Yours to build"],
              ["Sending regions", "4", "More than 30"],
              ["Where account data sits", "United States", "In the region you choose"],
              ["HIPAA", "No clear position found", "Eligible, with correct setup"],
            ],
          },
        },
        { p: "An idempotency key is a label you attach to a send, like `invoice-2041`. If your server retries by mistake, the label tells Resend it has seen this one already. Recreating that on SES takes a small database table and some care." },
      ],
    },
  ],
  listTitle: "What each service is really offering",
  listIntro: "One sells you a finished developer experience, the other sells you raw capacity. Both do it well.",
  items: [
    {
      tool: "resend",
      best: "Small teams who’d rather ship features than run email infrastructure",
      like: "The boring parts are already done",
      body: [
        "It helps to think of Resend as the set of tools an SES customer ends up wishing for. There’s a readable log, signed webhooks, scheduling, batches, tracking and React templates, and all of it works from the first day.",
        "For your developers, the time saved is mostly at the edges. A test email that fails tells you why. An address that bounces is suppressed for you. A webhook you missed during a deploy can be sent again. With SES, each of those is a small project, and small projects have a habit of being postponed until a customer notices.",
        "The assistant support is good too. Resend’s hosted MCP server lets an AI tool send mail, read replies and manage domains after a browser sign-in. AWS has a sample server for SES that it doesn’t recommend for production, though it has been adding agent features of its own.",
        "You do give up reach. There are four sending regions, account data stays in the United States, and a team is held to 10 API requests a second. Batches of 100 make that roomier than it sounds, at up to 1,000 emails a second, but a very large sender will want to plan around it.",
      ],
      features: [
        ["Searchable email log with 30 days of data", "Free"],
        ["Batch sending, scheduling and idempotency keys", "Free"],
        ["React Email templates", "Free"],
        ["Inbound email and 3 inboxes", "Free"],
        ["50,000 emails and no daily cap", "Pro, $20 a month"],
        ["500,000 emails", "Scale, $350 a month"],
      ],
      good: ["Saves weeks of building around the sending itself", "3,000 free emails a month with no AWS account to configure", "Spending has a cap you control", "Failed webhooks can be replayed"],
      improve: ["Costs more than four times as much as SES at 500,000 emails", "Data can’t be stored outside the US", "One rate limit for all plans"],
      pick: "you’re sending fewer than about 100,000 emails a month and your developers’ time is the scarcest thing you have.",
      skip: "you send in the millions, or need email data held in a specific country. SES gives you both the price and the regions.",
      wrap: "Resend is worth its premium for as long as the premium stays small, and for many products that’s years.",
    },
    {
      tool: "ses",
      best: "High-volume products with an AWS engineer on the team",
      like: "A million emails cost about $160",
      body: [
        "Amazon SES is about as close to wholesale email as a small company can buy. There’s no monthly fee on Essentials and no tier to outgrow. Send 1,000 emails and you pay 16 cents. Send a million and you pay about $160 plus data, where Resend’s Scale plan is $650.",
        "Its reach is the other attraction. With more than 30 AWS regions, you can keep email data in Frankfurt, Sydney or wherever your customers’ contracts say. It’s on Amazon’s list of HIPAA-eligible services as well, which opens doors that Resend’s public pages don’t speak to.",
        "What it asks for is attention. You’ll request production access for each region, set up permissions, connect events to a queue and decide where history lives. If your team does this sort of thing weekly, it’s a pleasant few days. If they’d be learning AWS along the way, allow a few weeks and expect some head-scratching over permissions.",
        "There are also features that go beyond Resend’s. Enterprise can send from two regions at once, so an outage in one doesn’t stop your mail. It costs $500 a month plus usage, so it’s aimed at companies where an hour of silence is expensive.",
      ],
      features: [
        ["Pay-per-email sending by API or SMTP", "Essentials, $0.16 per 1,000"],
        ["Autonomous Replies, for AI agents that answer mail", "Essentials, $0.16 per 1,000"],
        ["Rules for incoming mail", "À la carte, $0.10 per 1,000"],
        ["Managed dedicated IPs", "Pro, $105 a month plus usage"],
        ["Tenants to keep senders apart", "Enterprise, $500 a month plus usage"],
      ],
      good: ["Price stays tiny however fast you grow", "Data can live in the region you need", "Messages can be up to 40 MB", "Connects directly to Lambda, S3 and the rest of AWS"],
      improve: ["Approval is needed before you can email customers", "No ready-made log for support staff", "The bill includes several other services once events are set up"],
      pick: "you already have AWS in production, your volume is heading past a few hundred thousand a month, and you enjoy owning your infrastructure.",
      skip: "you want to launch this weekend. Resend will have you sending while an SES request is still waiting for its first reply.",
      wrap: "SES is the better engine for heavy loads, and it comes without the car.",
    },
  ],
  afterList: [
    {
      id: "break-even",
      title: "Where’s the break-even point?",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Resend", "SES Essentials", "Extra you pay Resend"],
            rows: [
              ["50,000", "$20", "$8", "$12"],
              ["100,000", "$35", "$16", "$19"],
              ["200,000", "$160", "$32", "$128"],
              ["500,000", "$350", "$80", "$270"],
              ["1,000,000", "$650", "$160", "$490"],
            ],
          },
        },
        { p: "The line jumps between 100,000 and 200,000. Up to that point, Resend’s convenience costs less than a team lunch. After it, you’re paying over $1,500 a year, and an engineer who can set up SES in a few days starts to look like good value." },
        { p: "Remember to count upkeep as well as setup. If somebody spends two hours a month on SES and an hour of their time costs $60, that’s $120. By that measure, SES only comes out ahead at around 200,000 emails a month." },
        { p: "SES also bills data at $0.12 per GB. It’s pennies for ordinary emails, and worth a quick sum if you attach documents." },
      ],
    },
    {
      id: "sending-code",
      title: "How the sending code feels",
      blocks: [
        { p: "A basic send looks alike on both: a sender, a recipient, a subject and some HTML. The difference is in what surrounds it." },
        { p: "With Resend, one API key in your environment settings is enough. With SES, your code needs AWS credentials with permission to send from a verified identity. On Lambda or EC2, that can be a role with no key to store at all, which is neater and safer. On a host outside AWS, you’ll be looking after access keys." },
        { p: "Templates part ways too. Resend can take a React component directly from its Node.js library. SES stores templates through its API, up to 20,000 per region, and fills in placeholders when you send. You can still use React Email with SES by turning it into HTML in your build." },
      ],
    },
    {
      id: "a-bad-night",
      title: "What happens on a bad night",
      blocks: [
        { p: "Prices are easy to compare in daylight. It’s also worth imagining 2am, when a bug has made your app send the same reminder to 900 people." },
        { p: "On Resend, the damage may be smaller than you feared if you’ve been using idempotency keys, because repeats with the same key are dropped. You can open the log to see who received what, and the paid-extras cap stops a runaway loop from running up a bill. By default those extras are off, so sending halts at your plan’s limit." },
        { p: "On SES, nothing counts repeats for you, and pay-as-you-go has no natural ceiling beyond your account’s daily quota. The money lost will be tiny at these prices. Your reputation is the bigger worry, since a wave of spam complaints can lead AWS to review the account. An alarm on sending volume is a cheap safeguard, and it’s worth setting up on the first day." },
      ],
    },
    {
      id: "keep-the-door-open",
      title: "How to start on Resend without getting stuck",
      blocks: [
        { p: "If you like the idea of moving to SES one day, a few habits now will make that a quiet week’s work later." },
        {
          list: [
            "**Write one send function.** Your app should call something like `sendEmail()` that you own, so the provider is mentioned in a single file.",
            "**Render HTML on your side.** Templates in your own repository travel with you.",
            "**Save events in your own words.** Store “delivered” or “bounced” in your database, and translate each provider’s names at the door.",
            "**Use a sending subdomain.** It lets you add a second provider without touching the email your team sends from its inboxes.",
          ],
        },
      ],
    },
    {
      id: "move-to-ses",
      title: "Moving from Resend to Amazon SES",
      blocks: [
        {
          steps: [
            "**Request production access** in your chosen region, with a clear description of your emails and your opt-in process.",
            "**Verify the same domain** and add the DKIM records SES gives you, alongside Resend’s.",
            "**Send events somewhere useful.** Publish bounces, complaints and deliveries to SNS, and let it call your existing webhook address after you add a check for its signature.",
            "**Rebuild the small comforts.** You’ll want a log table, a guard against duplicate sends and an alert on bounces.",
            "**Import suppressed addresses** from Resend so that old bounces stay blocked.",
            "**Move by percentage.** Send 5% through SES for a few days, then 25%, then everything, and keep Resend’s free plan as a fallback for a month.",
          ],
        },
        { p: "The trip back is shorter. Verify the domain on Resend, change the send function, point the webhook at your app and retire the AWS pieces one by one." },
      ],
    },
  ],
  faq: [
    ["Does Resend use Amazon SES?", "Resend’s DNS setup has long pointed to Amazon’s mail servers, so SES is part of how it delivers. What you pay Resend for is the layer on top: the log, webhooks, templates and developer tools."],
    ["Is Amazon SES hard to set up?", "It’s manageable if you know AWS. The parts that take people time are permissions, the production access request and handling bounce events. If AWS is new to you, plan for a couple of weeks."],
    ["How much does it cost to send 100,000 emails?", "$35 on Resend’s Pro plan, or about $16 on SES Essentials before data charges. Resend’s Scale plan is $90 for the same volume, with more domains and Slack support."],
    ["Can I use React Email with Amazon SES?", "Yes. Render the component to HTML in your code, then pass that as the message body. The library is free and works with any provider."],
    ["Which has better deliverability, Resend or SES?", "Your domain setup, list quality and content matter more than the choice between these two. Both offer dedicated IPs for larger senders, and both will slow or pause you if bounces and complaints climb."],
    ["Is SES good for a startup?", "It can be, particularly one that has AWS credits and an engineer who knows the platform. Many startups are better served by something quicker first, moving to SES when volume makes the saving meaningful."],
  ],
  close: [
    "A useful next step is to work out your own line. Take the volume you expect a year from now, subtract the SES cost from the Resend cost, and ask how many hours of your best developer that would buy.",
    "For more background, see [Resend pricing](/blog/resend-pricing), [Amazon SES pricing](/blog/amazon-ses-pricing) or the guide to [high-volume email services](/blog/high-volume-email-service). Starting with the convenient one is a perfectly good plan, and your future self can always change it.",
  ],
};
