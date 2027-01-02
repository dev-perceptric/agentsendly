import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "resend-pricing",
  keyword: "resend pricing",
  title: "Resend pricing in 2027: plans, limits and cheaper options",
  description: "Resend starts free and jumps to $20 a month. See what each plan includes, what add-ons cost, three bills worked out and four services to compare.",
  category: "Pricing",
  intro: [
    "Three thousand free emails feel like plenty, right up to the morning your product gets shared somewhere busy. Resend’s free plan stops at 100 emails a day, so a good launch can use up the allowance before lunch.",
    "From there the path is short: $20 a month for 50,000 emails, or $35 for 100,000. Those are strong prices. The part that needs a closer look is everything billed beside them, such as marketing contacts, dedicated IPs and single sign-on.",
    "Here’s how the whole price list fits together, what three different teams would pay, and where another service would cost you less for the same work.",
  ],
  before: [
    {
      id: "resend-in-brief",
      title: "Resend’s prices in brief",
      blocks: [
        { p: "Under 3,000 emails a month and 100 a day, you pay **nothing**. Above that, plan on **$20 a month** on Pro until you pass 50,000. There’s no plan in between, so an app sending 4,000 emails pays the same as one sending 49,000." },
        {
          table: {
            head: ["Plan", "Price a month", "Emails", "Domains", "Webhook endpoints", "Support"],
            rows: [
              ["Free", "$0", "3,000, up to 100 a day", "3", "1", "Tickets"],
              ["Pro 50k", "$20", "50,000", "10", "5", "Tickets and delivery help"],
              ["Pro 100k", "$35", "100,000", "10", "5", "Tickets and delivery help"],
              ["Scale 100k", "$90", "100,000", "1,000", "10", "Slack"],
              ["Scale 200k", "$160", "200,000", "1,000", "10", "Slack"],
              ["Scale 500k", "$350", "500,000", "1,000", "10", "Slack"],
              ["Scale 1M", "$650", "1,000,000", "1,000", "10", "Slack"],
              ["Scale 2.5M", "$1,150", "2,500,000", "1,000", "10", "Slack"],
              ["Enterprise", "Custom", "Agreed with sales", "Agreed with sales", "Agreed with sales", "Agreed with sales"],
            ],
          },
        },
        { p: "Paying yearly doesn’t lower the price. Registered nonprofits can apply for half off, which is a generous offer if you qualify." },
      ],
    },
    {
      id: "the-add-ons",
      title: "What costs extra on Resend",
      blocks: [
        { p: "Email volume is the simple part. These extras decide whether your bill is $20 or $200:" },
        {
          list: [
            "**Newsletters.** Marketing is priced by contacts, on a plan of its own. The first 1,000 are free, then it’s $40 for 5,000, $80 for 10,000, $250 for 50,000 and $450 for 100,000. You can send to them as often as you like.",
            "**A dedicated IP.** It’s $30 a month, only on Scale, and only once you send more than 3,000 emails a day.",
            "**Single sign-on.** Signing in through your company’s login system adds $150 a month, also on Scale.",
            "**Smaller items.** 100 more domains cost $20 a month, and an extra inbox costs $1.",
            "**Automation runs.** 10,000 are included, and more cost $0.0015 each on paid plans, which is $1.50 per 1,000.",
          ],
        },
      ],
    },
    {
      id: "at-the-limit",
      title: "What happens when you reach the limit",
      blocks: [
        { p: "By default, Resend stops. The emails past your quota are refused and aren’t saved for later, so a password reset sent at that moment is lost unless your app tries again." },
        { p: "An admin can turn on pay-as-you-go to keep things moving. Extra emails then cost $0.90 per 1,000 on Pro and the first Scale size, falling to $0.46 on the largest, and you set a cap. For a product with real customers, it’s well worth switching this on before you need it. Keep in mind that emails you receive count toward the quota as well." },
      ],
    },
  ],
  listTitle: "Services that can cost less than Resend",
  listIntro: "Resend is already inexpensive at 50,000 emails, so these four earn their place in other spots: small volumes, very large ones, newsletters and teams with people who don’t write code. Prices are from December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "Volumes between 3,000 and 10,000 emails",
      like: "It fills the gap before Resend’s $20 plan",
      body: [
        "Resend has nothing between free and $20. AgentSendly’s first paid plan costs $15 for 10,000 emails, so an app sending 6,000 a month would save $5. That’s a modest sum, and above 10,000 the saving disappears: 50,000 emails are $39 here and $20 at Resend.",
        "The stronger argument is who can change an email. With React Email, templates live in your code, which developers love and everyone else has to ask about. AgentSendly keeps the design in a visual editor, and your app sends only the data, like `{{plan_name}}`. A support lead can correct a sentence without waiting for a release.",
        "Newsletters change the sums too. Campaigns are included from the $15 plan and draw on the same monthly emails, with no separate charge for contacts. A product with 4,000 subscribers and one monthly update would use 4,000 of its 10,000. On Resend, 4,000 contacts need the $40 marketing plan.",
        "Resend is the more mature choice for developers, with official code libraries that AgentSendly doesn’t have, and a free plan thirty times the size that includes automations.",
      ],
      features: [
        ["Visual editor with data fields", "Free"],
        ["REST API and SMTP", "Free"],
        ["MCP server for Claude, ChatGPT and Cursor", "Free"],
        ["Batches of 100 emails", "Free"],
        ["Scheduling up to 7 days ahead", "Free"],
        ["Campaigns, lists and segments", "10k plan, $15 a month"],
      ],
      good: ["$5 less than Pro for up to 10,000 emails", "Newsletters share the same allowance", "People who don’t code can edit the emails"],
      improve: ["Almost double Resend’s price at 50,000 emails", "Only 100 free emails a month", "No code libraries, and automations only once you pay"],
      pick: "you send fewer than 10,000 emails a month, some of them newsletters, and someone outside engineering writes them.",
      skip: "you’re a developer with 50,000 emails to send and templates already in React. Stay with Resend.",
      wrap: "The saving is small on receipts alone and larger once a newsletter joins them.",
    },
    {
      tool: "ses",
      best: "Volumes where Scale starts to hurt",
      like: "500,000 emails for about $80",
      body: [
        "The further you climb Resend’s Scale plan, the stronger the case for Amazon SES. 200,000 emails are $160 on Scale and 200 × $0.16 = $32 on SES. A million are $650 against $160.",
        "Below that, the picture softens. At 50,000 emails you’d save $12 a month, and an hour of setup costs more than that. SES has no template editor, no friendly log to search, and events arrive through other AWS services that you connect yourself.",
        "Approval is another contrast. Resend lets you send in production as soon as your domain is verified. AWS keeps new accounts in a sandbox, limited to 200 emails a day to verified addresses, until it agrees to lift the limit for your region.",
        "Teams who like writing in React don’t have to give it up. React Email produces ordinary HTML, and HTML can be sent through any service, SES included. Moving later is easier if your templates are already in that format. What you would give up is the history: Resend’s 30 days of searchable data have no ready-made match on SES.",
      ],
      features: [
        ["API, SMTP and AWS SDKs", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights", "Essentials, $0.16 per 1,000"],
        ["Templates through the API", "Every account"],
        ["Standard dedicated IP", "Add-on, $24.95 a month"],
        ["Managed dedicated IPs", "Pro, $105 a month plus usage"],
        ["Sending from two regions", "Enterprise, $500 a month plus usage"],
      ],
      good: ["About a quarter of Scale’s price at a million emails", "Sending regions across the world, including the EU", "No quota to run out of"],
      improve: ["Little payoff below 100,000 emails", "Event handling is yours to build", "Attachments and other data add $0.12 per GB"],
      pick: "you’re looking at $160 a month or more on Scale and have an engineer who can own the setup.",
      skip: "you’re under 100,000 emails. Resend’s $35 buys back many hours of your time.",
      wrap: "A step for later, once volume makes the work pay for itself.",
    },
    {
      tool: "mailersend",
      best: "Small projects that want a builder and paid support",
      like: "A real plan at $7 a month",
      body: [
        "MailerSend answers the same gap from below. Its Hobby plan is $7 a month for 5,000 emails, or $6.30 if you pay for the year. An app that has outgrown Resend’s 100 a day but sends 4,500 a month would pay about a third of Pro’s price.",
        "Extra emails on Hobby cost $1.50 per 1,000, so 10,000 come to $7 + (5 × $1.50) = $14.50. Around 13,700 emails the total passes $20 and Resend becomes the cheaper one again.",
        "Hobby has real limits, and it’s better to know them now. You get one domain, one day of history and 1,000 API requests a day. The next plan, Starter, is $35 for 50,000 emails, which is $15 more than Resend asks.",
        "What it does well is share the work. There’s a drag-and-drop builder, roles for five users from Hobby, and text messages in the US and Canada from Starter. Data is kept in Belgium, a point in its favor if EU storage was your concern with Resend. Both have a hosted MCP server, so an AI assistant can send and look things up in either one.",
      ],
      features: [
        ["Drag-and-drop builder", "Free"],
        ["Hosted MCP server", "Free"],
        ["5 users with roles", "Hobby, $7 a month"],
        ["10 domains and 7 days of history", "Starter, $35 a month"],
        ["SMS in the US and Canada", "Starter, $35 a month"],
        ["30 days of history", "Professional, $110 a month"],
      ],
      good: ["The lowest monthly plan here for a small app", "EU data storage for everyone", "Email and text messages in one account"],
      improve: ["One day of history until you pay $35", "The free plan has 500 emails and asks for a card", "New accounts wait for approval before full sending"],
      pick: "you send between 3,000 and 10,000 emails, or need your data held in the EU.",
      skip: "you’d miss the logs. Resend keeps 30 days, even for free accounts.",
      wrap: "A thrifty first paid plan, best for apps with light support needs.",
    },
    {
      tool: "plunk",
      best: "Newsletters and app email on one contact list",
      like: "Contacts are never billed",
      body: [
        "Plunk is an open source email platform with a price you can work out in your head: €0.001 per email, no monthly fee. Transactional email, campaigns and automated workflows all draw on the same rate.",
        "Compare the marketing side, because that’s where it shines. 10,000 contacts cost $80 a month on Resend, however often you write to them. On Plunk, two newsletters a month to 10,000 people are 20,000 emails, or €20. Write to them weekly and it’s about 43,000 emails, or €43.",
        "For transactional volume the result turns around. 50,000 emails are €50 against Resend’s $20, and 100,000 are €100 against $35. An email with an attachment counts as two, so an invoicing app would pay double for each PDF it sends.",
        "The hosted version runs in the EU, and the code is there to host yourself. That route still needs an Amazon SES account, so you’d be paying Amazon for the sending and looking after a server. For most small teams the hosted price is low enough that running a copy only makes sense if you want control of the data.",
      ],
      features: [
        ["Transactional email and SMTP", "Free"],
        ["Campaigns with unlimited contacts", "Free"],
        ["Workflows with delays and conditions", "Free"],
        ["Inbound email", "Free"],
        ["Plunk badge removed", "Pay as you grow, €0.001 per email"],
        ["Your own hosted copy", "Self-hosted, free code"],
      ],
      good: ["Every feature is available before you pay", "Large contact lists cost nothing to keep", "EU hosting and open code"],
      improve: ["More than twice Resend’s price for plain transactional volume", "Attachments double the cost of an email", "1,000 free emails a month, with a badge"],
      pick: "you have thousands of contacts, write to them a few times a month and also send app email.",
      skip: "you mostly send receipts and alerts in volume. Resend’s Pro plan is far cheaper for that.",
      wrap: "One of the friendlier prices around for a growing list that you don’t write to daily.",
    },
  ],
  afterList: [
    {
      id: "example-bills",
      title: "Three teams, three Resend bills",
      blocks: [
        { p: "**A side project with 4,000 emails a month.** It’s past the free 3,000, so it pays $20 for Pro. That’s $20 ÷ 4 = $5 per 1,000 emails, a high rate that falls fast as you grow. If you can bring it under 3,000 with a daily summary email, the bill goes back to zero." },
        { p: "**A growing app with 65,000 emails.** On the 50k size with pay-as-you-go: $20 + (15 × $0.90) = $20 + $13.50 = **$33.50**. The 100k size is $35. The difference is $1.50, and the tipping point is $15 ÷ $0.90 = 16.7 thousand extra emails, or roughly 66,700 a month. Past that, switch sizes." },
        { p: "**A software company with 100,000 emails, 8,000 newsletter contacts and a security team.** Transactional on Scale is $90. A dedicated IP adds $30 and single sign-on adds $150. The marketing plan that holds 8,000 contacts is the 10,000 size at $80. $90 + $30 + $150 + $80 = **$350 a month**. Without the IP and single sign-on it could stay on Pro: $35 + $80 = **$115**." },
      ],
    },
    {
      id: "same-volume",
      title: "The same emails elsewhere",
      blocks: [
        { p: "Transactional email only, paid monthly, on the lowest plan that covers the volume:" },
        {
          table: {
            head: ["Emails a month", "Resend", "AgentSendly", "Amazon SES", "MailerSend", "Plunk"],
            rows: [
              ["5,000", "$20", "$15", "$0.80", "$7", "€5"],
              ["10,000", "$20", "$15", "$1.60", "$14.50", "€10"],
              ["50,000", "$20", "$39", "$8", "$35", "€50"],
              ["100,000", "$35", "$59", "$16", "$68", "€100"],
              ["500,000", "$350", "No plan this size", "$80", "$325", "€500"],
            ],
          },
        },
        { p: "Plunk’s prices are in euros. Amazon’s leave out data charges." },
      ],
    },
    {
      id: "spend-less",
      title: "How to spend less on Resend",
      blocks: [
        {
          steps: [
            "**Set the pay-as-you-go cap on purpose.** Choose a figure you’d be happy to pay in a good month, so growth never means lost emails or a shock.",
            "**Tidy your contacts before a tier.** Going from 5,001 contacts back to 5,000 could halve the marketing bill from $80 to $40.",
            "**Stay on Pro as long as it fits.** Scale costs $55 more at 100,000 emails. If you don’t need Slack support, the IP or single sign-on, Pro does the same sending.",
            "**Send test emails somewhere else.** A local catcher such as Mailpit is free and keeps your development noise out of the quota.",
            "**Ask about the nonprofit rate.** 50% off turns Pro into $10 a month for a registered charity.",
          ],
        },
      ],
    },
    {
      id: "fair-price",
      title: "Is Resend worth paying for?",
      blocks: [
        { p: "Between 15,000 and 100,000 emails, it’s one of the best prices for a service this pleasant to build with. The cases to question are a small app stuck at $20, a company buying Scale mainly for single sign-on, and a newsletter with many contacts and few sends." },
        { p: "To go deeper, read how it compares with [Amazon SES](/blog/resend-vs-amazon-ses), [Postmark](/blog/resend-vs-postmark) or [AgentSendly](/blog/agentsendly-vs-resend), or see the full list of [Resend alternatives](/blog/resend-alternatives)." },
      ],
    },
  ],
  faq: [
    ["Is Resend free?", "Yes, for up to 3,000 emails a month and 100 a day, with no end date shown on the plan. You get 3 domains, 3 inboxes and 30 days of data."],
    ["Does Resend have a yearly discount?", "No. The price is the same whether you stay a month or several years. Registered nonprofits can ask for 50% off."],
    ["What does Resend charge for extra emails?", "$0.90 per 1,000 on Pro and the smallest Scale size, and less on larger ones. You only pay it if an admin has turned on pay-as-you-go."],
    ["Are marketing emails included in Resend’s Pro plan?", "They’re billed separately, by the number of contacts. The first 1,000 contacts are free, and 5,000 cost $40 a month with no cap on sends."],
    ["Do received emails count toward my Resend quota?", "Yes. Inbound email shares the allowance with what you send, so a busy support address can use a noticeable part of it."],
    ["When should I move from Resend Pro to Scale?", "When you need something only Scale has, such as a dedicated IP, single sign-on or Slack support, or when you go past the 100,000 size. Volume below that is cheaper on Pro."],
  ],
  close: [
    "If you’re on the free plan today, look at your busiest single day before anything else. Seeing 70 or 80 emails there is a kind early warning, and it gives you time to choose with a clear head.",
    "Whatever you pick, keep your templates somewhere you can take with you. It makes every future price change a small decision.",
  ],
};
