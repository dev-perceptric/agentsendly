import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "resend-vs-mailgun",
  keyword: "resend vs mailgun",
  title: "Resend vs Mailgun: which one should you pick in 2027?",
  description: "Resend vs Mailgun for apps that send and receive email: inboxes or routes, 30 days of logs or 1, US or EU data, and the price at each volume.",
  category: "Comparisons",
  intro: [
    "Their free plans are identical twins: 3,000 emails a month, 100 a day. So you can sign up to both, send the same test, and come away none the wiser about which one to keep.",
    "The interesting part begins when somebody replies. Resend can give that reply an inbox, with a thread that a person or an AI agent can work through. Mailgun treats it as traffic to be sorted, and passes it along by rules you write. Neither idea is wrong, and they lead to quite different products.",
    "Add the question of where your data lives, and you have most of what separates these two. Here’s how they compare on both, along with cost, logs and the work of moving between them.",
  ],
  before: [
    {
      id: "main-answer",
      title: "Which one fits your app?",
      blocks: [
        { p: "For most new apps, **Resend** is the more comfortable choice. You get 30 days of data where Mailgun’s first two plans keep one, three domains for free where Mailgun allows one, and 50,000 emails for $20 where Mailgun charges $35." },
        { p: "**Mailgun** takes the lead when your needs are less ordinary. It’s the one to pick if data must stay in the EU, if you need HIPAA on the list, if a phone number matters to you, or if you want address checks from the same company that sends your mail." },
        { p: "A useful test is to ask whether anything on that second list is a requirement someone has put in writing. If so, choose Mailgun. If they’re all “might be nice”, Resend will probably make you happier day to day." },
      ],
    },
    {
      id: "point-by-point",
      title: "Resend and Mailgun, point by point",
      blocks: [
        {
          table: {
            head: ["Topic", "Resend", "Mailgun"],
            rows: [
              ["Domains", "3 on Free, 10 on Pro", "1 on Free and Basic, 1,000 on Foundation"],
              ["Logs", "30 days on Free, Pro and Scale", "1, 1, 5 and 30 days from Free to Scale"],
              ["Incoming mail", "Parsed to a webhook, or kept in an inbox with threads", "Matched by routes, then forwarded or posted"],
              ["Scheduling", "Up to 30 days ahead", "3 or 7 days ahead, by plan"],
              ["Data storage", "United States", "United States or EU"],
              ["Address validation", "Not found among its features", "$1.20 per 100 checks, or included on Scale"],
              ["At the monthly limit", "Stops unless paid extras are switched on", "Extra emails are billed"],
              ["Live help", "Slack on Scale", "Phone and chat on Scale"],
            ],
          },
        },
        { p: "The line about limits deserves a moment. If your app has a surprise good day, Mailgun lets the emails through and adds them to the bill. Resend holds to your plan until an admin allows extras, and blocked emails aren’t queued for later. Decide which of those you’d prefer before that day comes." },
      ],
    },
  ],
  listTitle: "Resend and Mailgun, one by one",
  listIntro: "Both reviews look at receiving as well as sending, since that’s where the two part ways most.",
  items: [
    {
      tool: "resend",
      best: "Apps and agents that hold conversations by email",
      like: "A reply can land in a real inbox without you building one",
      body: [
        "Resend is best known for sending React emails, but its inboxes are the more surprising part when you set it next to Mailgun. Each one keeps messages in threads and can be opened to an AI agent, so an assistant could read a delivery question, look up the order and answer in the same conversation.",
        "Three inboxes come with the free plan, and more cost $1 a month each. If you’d rather handle replies in your own code, incoming mail can be parsed and sent to your webhook, and you can test that with a ready-made `resend.app` address before touching DNS. Mailgun doesn’t host mailboxes, so there you’d be storing the messages yourself.",
        "Sending is as smooth as you’d hope. There are official libraries for Node.js, Python, PHP, Ruby, Go, Rust, Java, Elixir and .NET, and webhooks are signed. Because every plan keeps 30 days of data, a log you check on the free plan doesn’t shrink into a one-day window once you start paying.",
        "Watch two things. Received emails use up the same quota as sent ones, so a busy inbox eats into your 50,000. And everything is stored in the US, even when you send from the Ireland region, which some European customers won’t accept.",
      ],
      features: [
        ["Sending API, SMTP and SDKs", "Free"],
        ["Three hosted inboxes with threads", "Free"],
        ["Inbound email to your webhook", "Free"],
        ["Automations", "Free"],
        ["10 domains and optional paid extras", "Pro, $20 a month"],
        ["100,000 emails", "Pro, $35 a month"],
        ["Slack support", "Scale, $90 a month"],
      ],
      good: ["Hosted inboxes save you from building one", "The same 30-day history whether or not you pay", "Lower prices than Mailgun at 50,000 and 100,000 emails", "SDKs for nine languages"],
      improve: ["No option to store data in Europe", "Incoming mail counts against your sending allowance", "One webhook endpoint on the free plan"],
      pick: "you want replies handled by people or AI agents, you like a tidy modern toolkit, and US storage isn’t a problem.",
      skip: "you need to sort incoming mail by complex rules, or a contract mentions EU data. Mailgun was built with both in mind.",
      wrap: "Resend turns email into a conversation your app can join, at a price that’s easy to live with.",
    },
    {
      tool: "mailgun",
      best: "Mail flows with rules, regions and checks around them",
      like: "Routes can sort a flood of incoming mail before your app sees any of it",
      body: [
        "Mailgun looks at incoming email the way a sorting office does. A route says: if a message is for this address, or matches this pattern, forward it there or post it to that URL. For high volumes of machine-readable mail, such as supplier notices or forwarded invoices, that’s a very good fit.",
        "The checks around sending are more developed than Resend’s. You can validate an address at the sign-up form, before a typo turns into a bounce. On Scale you get 5,000 of those checks a month, send time optimization and pools of dedicated IPs. None of it is needed on day one, and it’s reassuring to know it’s there.",
        "Location may settle things by itself. One account can serve European customers from EU servers and American ones from the US. For a company selling on both sides of the Atlantic, that means one login and one bill where others would need two.",
        "Its small plans are the weak point. One domain and one day of logs is a tight fit for anyone who runs a staging site, or who wants to check yesterday morning’s emails after lunch today. You’ll likely want Foundation at $35, and that’s where the price comparison with Resend gets uncomfortable.",
      ],
      features: [
        ["1 inbound route and signed webhooks", "Free"],
        ["Tracking and analytics", "Free"],
        ["10,000 emails and 5 routes", "Basic, $15 a month"],
        ["Unlimited users and 1,000 domains", "Foundation, $35 a month"],
        ["5,000 address validations", "Scale, $90 a month"],
        ["30 days of logs", "Scale, $90 a month"],
      ],
      good: ["You decide which continent holds your data", "Pattern matching for incoming mail", "Address validation from the same account", "Real phone support exists, even if it’s on a higher plan"],
      improve: ["The template builder isn’t included until Foundation", "Resend’s free plan has more history than Mailgun’s $35 plan", "Going past a Basic plan’s 10,000 emails gets expensive"],
      pick: "you process lots of incoming mail, sell to European or healthcare customers, or manage dozens of sending domains.",
      skip: "you’re a small team with one app and ordinary needs. Resend gives you more for $20 than Mailgun does for $35.",
      wrap: "Mailgun is for email with rules attached, and it handles those rules better than almost anyone.",
    },
  ],
  afterList: [
    {
      id: "inboxes-or-routes",
      title: "Inboxes or routes: which do you need?",
      blocks: [
        { p: "The two approaches are easiest to understand through examples." },
        {
          list: [
            "**A support address answered by people and an AI helper.** Resend’s inboxes suit this. Messages stay grouped in threads, and you don’t have to design storage.",
            "**Reply-by-email in a project tool.** Either works. Each reply is parsed and posted to your app, which matches it to the right task.",
            "**Forwarded receipts from thousands of users.** Mailgun is stronger, since routes can match on patterns and send different kinds of mail to different places.",
            "**One address per customer, created on the fly.** A single Mailgun route can cover them all by pattern. With Resend you’d receive mail for the whole domain on a webhook and sort it in code.",
          ],
        },
        { p: "If your app never receives email, you can skip this difference entirely and choose on price and logs." },
      ],
    },
    {
      id: "comparing-the-bill",
      title: "Comparing the bill",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Resend", "Mailgun", "Cheaper by"],
            rows: [
              ["10,000", "$20", "$15 (Basic)", "Mailgun, $5"],
              ["50,000", "$20", "$35 (Foundation)", "Resend, $15"],
              ["100,000, smaller plan", "$35 (Pro)", "$75 (Foundation)", "Resend, $40"],
              ["100,000, fuller plan", "$90 (Scale)", "$90 (Scale)", "Neither"],
            ],
          },
        },
        { p: "The tie at $90 is worth a closer look, because the two Scale plans hold different things. Mailgun’s includes single sign-on, a dedicated IP, address checks and phone support. On Resend, single sign-on is $150 extra and a dedicated IP $30, but you get 1,000 domains, Slack support and a cheaper path upward, with 200,000 emails for $160." },
      ],
    },
    {
      id: "logs-and-debugging",
      title: "Logs, webhooks and debugging",
      blocks: [
        { p: "On an ordinary Tuesday, you’ll use the log more than any other screen. Resend’s goes back a month from the start. Mailgun’s goes back one day on Free and Basic, five on Foundation, and catches up with 30 on Scale. If you’ve ever tried to trace a weekend problem on a Monday, you’ll know why that matters." },
        { p: "Their webhooks are both signed, so you can check that an event is real. They differ in patience. Mailgun keeps retrying a failed call for about eight hours. Resend makes seven more attempts over about 28 hours, and lets you replay events by hand after you’ve fixed a bug." },
        { p: "Mailgun does split failures into temporary and permanent, which makes for cleaner code when you’re deciding whether to give up on an address. Resend reports a delay and a bounce as separate events, which gets you to the same place." },
      ],
    },
    {
      id: "ai-tools",
      title: "Working with AI assistants",
      blocks: [
        { p: "Both companies have an MCP server, the standard doorway that lets apps like Claude or Cursor use another service. They’re meant for different jobs." },
        { p: "Resend hosts its server, so you connect by signing in from a browser. The assistant can send mail, read what comes in, and look after domains, contacts and broadcasts. Mailgun’s is open source and runs on your own computer with Node.js and an API key. It’s designed for managing the account, for example checking statistics or settings, more than for sending in bulk." },
        { p: "If your plan is to let an agent write to customers, look carefully at what its key is allowed to do, whichever service you choose. There’s more on that in the guide to [email APIs for AI agents](/blog/email-api-for-ai-agents)." },
      ],
    },
    {
      id: "changing-service",
      title: "Changing from one to the other",
      blocks: [
        {
          steps: [
            "**Sort out incoming mail first on paper.** List every route or inbox and what happens to its messages. This is the part people forget.",
            "**Verify the domain at the new service.** Use a new subdomain if you can, so sending can change over without touching the old records.",
            "**Move templates.** Mailgun’s stored templates need to become React components, dashboard templates or HTML in your code at Resend. In the other direction, compile to HTML and swap in Mailgun’s placeholders.",
            "**Update webhooks.** Signature checks and event names are both different, so give the new service its own address in your app and run the two side by side.",
            "**Copy bounces, complaints and unsubscribes.** Mailgun keeps them for each domain, so export every one you use.",
            "**Change the MX record last.** Pick a calm morning, send yourself a few replies, and keep the old route alive for a week.",
          ],
        },
        { p: "If you run many domains on Mailgun, count them before you start. Resend’s Pro plan holds ten, and more come in packs of 100 for $20 a month." },
      ],
    },
  ],
  faq: [
    ["Is Resend cheaper than Mailgun?", "At 50,000 emails and above on the standard plans, yes: $20 against $35, then $35 against $75. Mailgun is $5 cheaper at 10,000 emails a month."],
    ["Which has the better free plan?", "The email allowance is the same. Resend’s is roomier around it, with three domains and 30 days of data. Mailgun’s includes one domain, one inbound route and a day of logs."],
    ["Can Resend store data in the EU?", "No. You can send from its Ireland region, but account data is stored in the United States. If that rules it out, Mailgun lets you choose the EU for both sending and storage."],
    ["Does Mailgun work with React Email?", "It does, because React Email produces normal HTML. You’d render the component in your code and pass the result to Mailgun as the message body."],
    ["Is Mailgun still a good choice in 2027?", "Yes, for the right job. It remains strong at inbound routing, regional storage and compliance. New apps with simple needs will find more generous small plans elsewhere."],
  ],
  close: [
    "Try sending each service one real reply, the messy kind with a signature and an old thread quoted underneath. How easily you can work with the result will tell you more than another hour of reading.",
    "If you’d like a wider look, the guides to [inbound email APIs](/blog/inbound-email-api) and [Mailgun alternatives](/blog/mailgun-alternatives) cover more options. Happy building, and may your replies always find the right thread.",
  ],
};
