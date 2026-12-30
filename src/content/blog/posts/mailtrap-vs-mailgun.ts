import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailtrap-vs-mailgun",
  keyword: "mailtrap vs mailgun",
  title: "Mailtrap vs Mailgun: which one should you pick in 2027?",
  description: "Mailtrap catches test emails and sends real ones. Mailgun routes mail and validates addresses. Compare their prices, logs, stats and limits here.",
  category: "Comparisons",
  intro: [
    "There’s a story most developers know, either from experience or from a friend. A test script ran against the wrong database, and several thousand real customers received an email that said “asdf”.",
    "Mailtrap began as the cure for that story. It gives your test emails a safe place to land, and it has since grown into a full sending service. Mailgun came from the other end: it’s been moving real mail since 2010, and it’s at its best with routing, checking addresses and strict rules about data.",
    "So although their pricing pages look alike, they’re strong at different moments. Mailtrap helps most before and just after you press send. Mailgun helps most when mail comes back, or when a lawyer asks where it’s stored.",
  ],
  before: [
    {
      id: "decide-quickly",
      title: "How to decide quickly",
      blocks: [
        {
          list: [
            "**You change your emails often and want to test each change safely:** Mailtrap, for its sandbox.",
            "**You send around 100,000 a month and watch costs:** Mailtrap, at $30 against $75.",
            "**You want to know how Gmail and Outlook treat you separately:** Mailtrap, which splits its statistics by provider even on the free plan.",
            "**You sort incoming mail by rules or need HIPAA on the list:** Mailgun.",
            "**You need to call somebody:** Mailgun’s Scale plan has phone support. Mailtrap’s Business plan answers by chat and email at any hour.",
          ],
        },
        { p: "If none of those stands out, Mailtrap is the cheaper place to begin at most volumes, and its free plan is larger, at 4,000 emails a month." },
      ],
    },
    {
      id: "facts-compared",
      title: "The facts compared",
      blocks: [
        {
          table: {
            head: ["Fact", "Mailtrap", "Mailgun"],
            rows: [
              ["Free plan", "4,000 a month, 150 a day", "3,000 a month, 100 a day"],
              ["Testing sandbox", "Yes, 50 test emails free, then from $17 a month", "Test domains that send to 5 approved addresses"],
              ["Statistics by mailbox provider", "Free", "Inbox tools are sold separately as Optimize"],
              ["Logs", "3 days free, 5 on Basic, 15 on Business", "1 day free and on Basic, 5 on Foundation, 30 on Scale"],
              ["Region", "Global or EU, fixed when you sign up", "US or EU, from the same account"],
              ["Webhook retries", "Every 5 minutes, up to 35 times", "Growing gaps over about 8 hours"],
              ["Bulk email", "Its own stream on every plan", "A second domain, from Foundation"],
              ["Certificates and rules", "ISO 27001, SOC 2 Type 2, GDPR", "Those, plus HIPAA and PCI DSS"],
            ],
          },
        },
        { p: "Take care with Mailtrap’s region. You choose global or EU once, at sign-up, and it can’t be changed afterwards. EU accounts also lack a few connections, and support for the EU in its code libraries is listed as coming soon." },
      ],
    },
  ],
  listTitle: "Mailtrap and Mailgun, in full",
  listIntro: "What it’s like to rely on each, from the first test to the hundred-thousandth email.",
  items: [
    {
      tool: "mailtrap",
      best: "Teams that release often and want no surprises in customers’ inboxes",
      like: "A test email has somewhere safe to go",
      body: [
        "Mailtrap is an email platform for developers with three parts: live sending, a sandbox for testing, and marketing. The sandbox is what made its name. You point your staging site at it, your app sends as normal, and every message lands in a private inbox where you can check the layout and links before a customer ever sees them.",
        "Its live sending is better than a side project would suggest. API, SMTP, webhooks, templates and inbound email all come with the free plan. Transactional and bulk email travel in separate streams from the start, a kind of separation that on Mailgun means setting up a second domain and paying for Foundation.",
        "The statistics are the feature to look at closely. They’re divided by mailbox provider, so if Outlook starts sending your mail to junk while Gmail is happy, you’ll see one line dip. With a single overall figure, that problem can hide for weeks.",
        "There are some things to plan for. Sandbox, sending and marketing are three products with three prices. New accounts begin at 150 emails an hour, and paid ones at 600 or 800, with extra mail waiting in a queue. If you plan to email 20,000 people at nine o’clock, talk to support first.",
      ],
      features: [
        ["API, SMTP and signed webhooks", "Free"],
        ["Separate transactional and bulk streams", "Free"],
        ["Statistics for each mailbox provider", "Free"],
        ["Sandbox for test emails", "Free for 50, then from $17 a month"],
        ["Click tracking", "Basic, $15 a month"],
        ["100,000 emails", "Basic, $30 a month"],
        ["Dedicated IP and round-the-clock chat", "Business, $85 a month"],
      ],
      good: ["Testing and live sending from one company", "Among the lowest prices for 100,000 emails", "You can see trouble with one provider early", "Inbound email doesn’t need a paid plan"],
      improve: ["Hourly limits can slow a big send on a new account", "Using all three products means three separate bills", "Click tracking is missing from the free plan"],
      pick: "you ship changes to your emails every week, you want a safety net for testing, and your budget prefers $30 to $75.",
      skip: "you need HIPAA, complex rules for incoming mail or 30 days of logs below $750. Mailgun has the first two early, and the third at $90.",
      wrap: "Mailtrap takes the fear out of changing an email, and it’s well priced once you send for real.",
    },
    {
      tool: "mailgun",
      best: "Production systems with incoming mail, many domains or strict clients",
      like: "It’s ready for the awkward requirements that arrive in year two",
      body: [
        "Mailgun doesn’t have a sandbox to rival Mailtrap’s. You get a test domain that can write to five approved addresses, which is enough to check that your code works and not much more. What it has is depth in production, built up over sixteen years.",
        "That shows in the way it treats incoming mail. Routes can match an address or a pattern, then forward the message or post it to your app, and the free plan includes one to learn on. Mailtrap also receives email and turns it into JSON, though the sorting is mostly left to you.",
        "It also covers more ground on compliance. HIPAA and PCI DSS appear on its list along with SOC 2 and ISO 27001, and one account can hold data in the US and in the EU. With Mailtrap, a company that serves both regions would need two accounts.",
        "Where it falls behind is everyday visibility at a low price. Basic keeps one day of logs, and there’s no view by mailbox provider without the separate Optimize product. Its first plan with a template builder and room for more than one domain is Foundation, at $35.",
      ],
      features: [
        ["One inbound route and webhooks", "Free"],
        ["Test domain for approved addresses", "Free"],
        ["10,000 emails with no daily limit", "Basic, $15 a month"],
        ["1,000 domains and a template builder", "Foundation, $35 a month"],
        ["Single sign-on and 5,000 validations", "Scale, $90 a month"],
        ["30 days of logs", "Scale, $90 a month"],
      ],
      good: ["Mature inbound routing", "US and EU storage under one login", "HIPAA is on its compliance list", "Address validation can stop bad sign-ups at the form"],
      improve: ["No true testing sandbox", "Costs more than twice as much as Mailtrap at 100,000 emails on the standard plan", "Statistics by provider need another product"],
      pick: "you run a product where mail comes in as well as out, clients ask hard questions about data, or you look after many domains.",
      skip: "you want to preview and test emails before they go live, or see results for Gmail and Outlook separately. That’s Mailtrap’s home ground.",
      wrap: "Mailgun is a dependable workhorse in production, and it expects you to bring your own testing habits.",
    },
  ],
  afterList: [
    {
      id: "before-you-send",
      title: "Before you send: testing",
      blocks: [
        { p: "A good test catches three kinds of problem: the wrong content, a broken design and the wrong recipient. The last one does the most harm." },
        { p: "Mailtrap’s sandbox prevents it by design. Your staging site has sandbox credentials, so even a copy of the live customer database can’t reach a real person. On the free plan you get 50 test emails a month, which a busy team will use in a day or two. The next step is $17 a month for 500." },
        { p: "With Mailgun, you’d protect yourself in code. Send only to approved addresses from staging, or point your app at a local mail catcher. Both work well as long as everybody remembers. There’s a list of helpers in the guide to [email testing tools](/blog/email-testing-tools), and nothing stops you using Mailtrap’s sandbox for tests and Mailgun for live mail." },
      ],
    },
    {
      id: "price",
      title: "Price: where Mailtrap pulls ahead",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Mailtrap", "Mailgun"],
            rows: [
              ["10,000", "$15 (Basic)", "$15 (Basic)"],
              ["50,000", "$20 (Basic)", "$35 (Foundation)"],
              ["100,000, no dedicated IP needed", "$30 (Basic)", "$75 (Foundation)"],
              ["100,000, with a dedicated IP", "$85 (Business)", "$75 (Foundation, IP included)"],
            ],
          },
        },
        { p: "The last row turns the picture round. If a dedicated IP is on your list, Mailgun’s Foundation is $10 cheaper at that volume. Without one, Mailtrap saves you $45 a month, or $540 a year. Most senders at this size do fine on shared addresses, so ask why you want your own before you pay for it." },
        { p: "Add the sandbox if you’ll use it seriously. $20 for 50,000 live emails plus $17 for 500 tests is $37, about the same as Mailgun’s $35 with no sandbox at all. Going over costs $1 per 1,000 on Mailtrap’s Basic plan, up to a cap, and between $1.10 and $1.80 on Mailgun’s Basic and Foundation." },
      ],
    },
    {
      id: "after-you-send",
      title: "After you send: logs, stats and webhooks",
      blocks: [
        { p: "Neither service keeps logs for long on a small plan. Mailtrap’s Basic gives you five days, which covers a weekend. Mailgun’s gives you one, which doesn’t. To reach a month, you’d pay $90 at Mailgun or $750 at Mailtrap, so Mailgun is the clear winner if long logs are essential." },
        { p: "Their webhooks are both signed with HMAC-SHA256, a common way of proving that a message hasn’t been faked. Mailtrap groups events in batches of up to 500, about every 30 seconds, so your code should expect a list. After 35 failed attempts, roughly three hours, it pauses the webhook until you turn it back on. Set an alert for that, or you may lose a day of events without noticing." },
        { p: "Mailgun keeps trying for around eight hours with growing gaps, and answers from your app can tell it to stop. That’s the more forgiving arrangement if your server goes down overnight." },
      ],
    },
    {
      id: "swap",
      title: "Swapping one for the other",
      blocks: [
        {
          steps: [
            "**Choose the region carefully.** On Mailtrap this is permanent, so settle it before anyone creates the account.",
            "**Add your domain and its DNS records.** Mailtrap also runs a compliance check on it, so allow some time.",
            "**Test in the sandbox first** if you’re moving to Mailtrap. Send every template there with real-looking data and fix what looks wrong.",
            "**Rewrite inbound handling.** Mailgun’s routes don’t have a direct copy in Mailtrap, so list each rule and decide where it’ll live in your code.",
            "**Teach your webhook code the new format.** Mailtrap sends lists of events and Mailgun sends them singly.",
            "**Ask about hourly limits**, then move traffic over a week or two, starting with your least urgent email.",
          ],
        },
        { p: "Bring your list of bounced and unsubscribed addresses with you in either direction. It’s the one thing that can’t be rebuilt from scratch. If you’re leaving Mailgun, remember that it keeps those lists for each domain, so export them all. If you’re leaving Mailtrap, you can keep the free sandbox for your staging site after your live email has moved, and many of your testing habits can stay exactly as they are." },
      ],
    },
  ],
  faq: [
    ["Is Mailtrap only for testing?", "No. It began as a testing tool, and it now sends live transactional and bulk email as well, with its own API, SMTP and webhooks. Testing, sending and marketing are priced separately."],
    ["Is Mailtrap free?", "It has a free sending plan with 4,000 emails a month and 150 a day, and a free sandbox with 50 test emails a month. Both can be used for as long as you like."],
    ["Can I use Mailtrap for testing and Mailgun for sending?", "Yes, and it’s a sensible pairing. Use Mailtrap’s sandbox details on your staging site and Mailgun’s on your live one. Keep them in environment settings so they can’t get mixed up."],
    ["Which has better deliverability, Mailtrap or Mailgun?", "It depends mostly on your domain, your list and your content. Mailtrap makes it easier to spot a problem at one provider, while Mailgun sells deeper monitoring through Optimize. Both offer dedicated IPs."],
    ["Do both have an MCP server for AI tools?", "They do, and both run on your own computer with Node.js. Mailtrap’s covers sending, sandbox tests, templates, logs and campaigns. Mailgun’s is aimed more at managing your account."],
    ["Does Mailgun have an email sandbox?", "It has test domains that can only send to up to five approved addresses. That helps you check your code, but messages go to real inboxes, so it isn’t the same as a private place to catch them."],
  ],
  close: [
    "If you do only one thing after reading this, point your staging site somewhere safe, whichever sender you choose. It takes a few minutes, and it means your own “asdf” story will never need telling.",
    "From there, the lists of [Mailtrap alternatives](/blog/mailtrap-alternatives) and [Mailgun alternatives](/blog/mailgun-alternatives) can widen the search, and [Mailtrap pricing](/blog/mailtrap-pricing) goes through its three products in detail. Send with confidence. You’ve done the careful part.",
  ],
};
