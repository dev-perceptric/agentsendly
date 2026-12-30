import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "postmark-vs-amazon-ses",
  keyword: "postmark vs amazon ses",
  title: "Postmark vs Amazon SES: which one should you pick in 2027?",
  description: "Postmark costs about seven times as much as Amazon SES at 50,000 emails. See what that covers, what SES leaves to you, and which one suits your team.",
  category: "Comparisons",
  intro: [
    "Few comparisons have a price gap this wide. 50,000 emails cost $55 a month on Postmark and about $8 on Amazon SES, for what looks like the same job.",
    "Yet you’ll find sensible companies on both sides, and they aren’t confused. One group has decided that email is infrastructure, to be bought as cheaply as electricity. The other sees each message as a small promise to a customer, and pays to know that it was kept.",
    "Which group you belong to depends on what happens in your business when an email goes missing. That’s the question this comparison is built around, with the costs, limits and setup work to go with it.",
  ],
  before: [
    {
      id: "what-a-missing-email-costs",
      title: "What does a missing email cost you?",
      blocks: [
        { p: "Imagine that one message in a thousand goes astray. For a social app sending “someone liked your photo”, nobody would notice. For a clinic, a bank or a ticket seller, each one is a phone call, a refund or a lost customer." },
        { p: "**If a missing email starts a phone call, look at Postmark first.** It keeps the full message for 45 days, so your team can find out what happened without a developer." },
        { p: "**If a missing email goes unnoticed, look at Amazon SES first.** There’s little sense in paying for careful tracking of messages that people skim." },
        { p: "**If you have both kinds, use both.** Quite a few of the arguments for either service go away when you send receipts through one and high-volume notifications through the other. There’s more on that split further down." },
      ],
    },
    {
      id: "comparison",
      title: "Postmark and Amazon SES compared",
      blocks: [
        {
          table: {
            head: ["Consider", "Postmark", "Amazon SES"],
            rows: [
              ["Approval", "By a person, usually within 24 hours on weekdays", "By request for each region, first reply within 96 hours"],
              ["Before approval", "Send to your own verified domains", "200 emails a day to verified addresses"],
              ["Message history", "45 days with content", "None ready-made for a support team"],
              ["Separating bulk email", "Streams, on every plan", "Configuration sets, dedicated IPs or tenants"],
              ["Templates", "Editor included", "Managed through the API"],
              ["Help from people", "Email and weekday chat for all", "AWS Support"],
              ["Storage regions", "United States", "More than 30 regions"],
              ["Health data", "Not HIPAA compliant", "HIPAA-eligible"],
            ],
          },
        },
        { p: "The bottom two rows are worth reading twice. Postmark is the more caring service in daily use, but if your data has to stay in Germany or fall under HIPAA, SES is the only one of the two that can help." },
      ],
    },
  ],
  listTitle: "Both services in depth",
  listIntro: "Each review starts from the same place: how it treats an email after you press send.",
  items: [
    {
      tool: "postmark",
      best: "Businesses where customers call when an email doesn’t show up",
      like: "Your support team can solve delivery questions on their own",
      body: [
        "Postmark takes responsibility for more of the journey than SES does. It vets the companies that share its IP addresses, keeps urgent mail in its own stream, records what each receiving server said and shows it all on a page that anyone can read.",
        "Compared with SES, the biggest saving is in things you never have to build. There’s no event queue to connect, no database for logs and no page for support staff. You add a domain, choose a template, call the API, and the evidence starts collecting by itself.",
        "Having people to talk to helps as well. Live chat runs on weekdays from 9am to 6pm Eastern for all customers, and email is the only product they have to know. With SES, a delivery puzzle often turns into an evening with documentation.",
        "The bill does climb. 300,000 emails cost $245 on Basic, against roughly $48 on SES Essentials. Dedicated IPs start at that same volume, from $50 a month on Pro or higher. If your emails are mostly low-value notifications, that’s hard to justify, because the careful tracking you’d be paying for is spent on messages nobody asks about.",
      ],
      features: [
        ["Complete message history for 45 days", "Free"],
        ["Message streams", "Free"],
        ["Delivery, bounce and complaint webhooks", "Free"],
        ["10,000 emails, 4 users", "Basic, $15 a month"],
        ["6 users and inbound email", "Pro, $16.50 a month"],
        ["Dedicated IP, from 300,000 emails a month", "Pro, from $50 a month extra"],
      ],
      good: ["Nothing extra to build before your team can use it", "Transactional email is protected by design", "Real people on chat, five days a week", "No daily cap on any plan"],
      improve: ["Several times the price of SES at every volume", "All data is held in the United States", "Extra emails on Basic are billed at $1.80 for each 1,000"],
      pick: "you send up to around 100,000 important emails a month and nobody wants to be on call for email.",
      skip: "you’re sending notifications by the million, or your data can’t be stored in the US. SES suits both of those.",
      wrap: "Postmark sells peace of mind, and for the right kind of email that’s a sound purchase.",
    },
    {
      tool: "ses",
      best: "High-volume, low-stakes email, and teams with AWS in their bones",
      like: "Volume stops being a line in the budget anyone argues about",
      body: [
        "Amazon SES does its part of the job very well and is clear about where that part ends. It delivers your message and publishes an event. Whether anybody sees that event, and what they do about it, is up to you.",
        "For notifications at scale, that’s a good bargain. A million emails cost around $160 a month, where Postmark’s 700,000 tier is already $455. You could spend a third of the difference on building a decent log and still be ahead within the year.",
        "It can be made just as careful as Postmark if you put in the work. Configuration sets let you track receipts and bulk mail separately. Dedicated IPs can carry only your urgent email. Events can feed a dashboard your support team likes. All of that is possible, and all of it goes on somebody’s to-do list.",
        "Keep an eye on the health rules. AWS reviews accounts when bounces pass 5%, and can pause sending above 10%. Complaints should stay under 0.1%. An old mailing list, sent once without cleaning, can put your password resets at risk along with everything else in the account.",
      ],
      features: [
        ["Sending through the API or SMTP", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights for your sending", "Essentials, $0.16 per 1,000"],
        ["Events for sends, bounces, opens and more", "Every account"],
        ["Managed IPs, validation and wider monitoring", "Pro, $105 a month plus usage"],
        ["Automatic use of two regions", "Enterprise, $500 a month plus usage"],
      ],
      good: ["Very low cost at any scale", "EU and many other regions for storage", "Eligible for HIPAA workloads", "Endlessly adjustable for a skilled team"],
      improve: ["Support staff can’t look up an email without a tool you provide", "One bad campaign can affect the whole account", "The approval process can take days"],
      pick: "you send large volumes, your engineers know AWS, and an occasional missing email doesn’t trigger a complaint.",
      skip: "your support team fields delivery questions daily and nobody’s free to build them a dashboard. Postmark comes with one.",
      wrap: "SES gives you capacity at close to cost, and trusts you to do the caring.",
    },
  ],
  afterList: [
    {
      id: "gap-in-dollars",
      title: "The price gap in dollars",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Postmark Basic", "SES Essentials", "Gap"],
            rows: [
              ["10,000", "$15", "$1.60", "$13.40"],
              ["50,000", "$55", "$8", "$47"],
              ["125,000", "$115", "$20", "$95"],
              ["300,000", "$245", "$48", "$197"],
            ],
          },
        },
        { p: "SES adds $0.12 per GB of data, plus whatever you use for events and storage, so allow a few dollars on top. Pro on SES would add $105 a month for each account and region." },
        { p: "A helpful way to read the last column is as a monthly budget for doing it yourself. $47 a month doesn’t pay for much building. $197 a month is $2,364 a year, which starts to pay for a proper log and somebody to look after it." },
      ],
    },
    {
      id: "tracing-an-email",
      title: "Tracing one email, step by step",
      blocks: [
        { p: "A customer reports that her invoice from the 3rd never arrived, and today is the 19th. Here’s how that goes." },
        { p: "**In Postmark**, a support agent searches the address, opens the invoice, sees that the server accepted it and suggests looking in the spam folder. If that fails, they can forward a copy. No developer is involved." },
        { p: "**In SES with a log you’ve built**, the agent uses your internal page and finds the delivery event. The content isn’t stored unless you chose to keep it, so they generate the invoice again from your app. That’s fine, as long as the page exists." },
        { p: "**In SES without a log**, there’s no trail to follow. The delivery event was published sixteen days ago and nobody kept it. The best you can do is send the invoice once more and hope." },
        { p: "If you’re going the SES way, that third case is the one to avoid, and a small table of events is all it takes." },
      ],
    },
    {
      id: "getting-approved",
      title: "Getting approved by each one",
      blocks: [
        { p: "Neither service lets you write to strangers on the first day, and people are often caught out by this a day before launch." },
        { p: "Postmark’s check is done by a person, usually within 24 hours on a weekday. They want to understand what you send and to whom. A company email address and a working website help, while a Gmail or Yahoo address counts against you. You can keep building in the meantime by sending to your own verified domains." },
        { p: "Amazon’s check is a request you file from the console, once for each region. Say how people sign up, what they’ll receive and how you deal with bounces. The first reply comes within 96 hours, and it may be a question. Until it’s settled, you’re limited to 200 emails a day and to addresses you’ve verified one by one." },
      ],
    },
    {
      id: "use-both",
      title: "When it makes sense to use both",
      blocks: [
        { p: "A split is common enough among growing products that it’s worth planning for. Say you send 20,000 receipts and codes a month and 400,000 activity notifications." },
        { p: "All of it on Postmark would need the 700,000 tier, at $455. All of it on SES would be about $67, with your most important mail relying on a log you built. Split in two, Postmark’s Basic plan with 10,000 extra emails is about $33, SES is $64, and the total is around $97." },
        { p: "Use a separate subdomain for each service so their reputations stay apart. Keep one shared list of blocked addresses in your own database, and check it before every send, whichever way it’s going." },
      ],
    },
    {
      id: "switching-over",
      title: "How to switch without losing receipts",
      blocks: [
        {
          steps: [
            "**Choose which emails are moving.** Notifications are the usual candidates for SES. Sign-in codes are the usual candidates for Postmark.",
            "**Ask for approval on the new side.** Both services check newcomers, so do this first and give a full description of what you send.",
            "**Set up DNS on a new subdomain.** Your current email won’t be touched while you test.",
            "**Recreate templates.** Postmark’s layouts and its conditional sections have no direct twin in SES, so you may prefer to render HTML in your app.",
            "**Rebuild event handling.** Postmark calls your app directly with a username and password. SES goes through SNS, whose messages are signed.",
            "**Merge the blocked lists**, then move a small share of traffic and compare bounce rates for a week.",
          ],
        },
        { p: "Before you close a Postmark account, export any history you may be asked about later. For SES, make sure your own log is complete, because that’s the only copy. A good final check is to ask a support colleague to trace an email from last week using only the new setup. If they can’t, the move isn’t finished yet." },
      ],
    },
  ],
  faq: [
    ["Why is Postmark so much more expensive than SES?", "It includes work that SES leaves to you, such as message history, templates with an editor, streams and human support. SES charges only for moving the email. Whether the difference is fair depends on how much of that work you’d otherwise do."],
    ["Is Postmark faster than Amazon SES?", "Both usually hand messages over within seconds. Postmark publishes its delivery times and vets its senders to keep them steady. With SES, your speed depends on your account’s sending rate and your own reputation."],
    ["Can Amazon SES replace Postmark?", "It can, if you build the parts you rely on. Most teams need a searchable log, bounce handling and somewhere to edit templates. Plan for those before you move, especially if non-developers use Postmark today."],
    ["Does Postmark run on AWS?", "Postmark says it stores data near Chicago and on AWS, so part of it does. It’s still a separate service with its own sending, support and rules."],
    ["Which is better for a small business?", "Postmark, for most. At 10,000 emails a month the difference is $13.40, and that’s quickly repaid by the first delivery question you can answer without hiring anyone."],
  ],
  close: [
    "One thing you could do today is sort your emails into two lists: the ones people would call about, and the ones they wouldn’t. If the first list is long, Postmark is a comfortable home. If the second is huge, SES will save you a great deal.",
    "For related reading, try [Postmark pricing](/blog/postmark-pricing), [Amazon SES pricing](/blog/amazon-ses-pricing) and the guide to [email log tools](/blog/email-log-tools). However you divide it up, your customers will only notice that their emails arrive, which is just how it should be.",
  ],
};
