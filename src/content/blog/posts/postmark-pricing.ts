import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "postmark-pricing",
  keyword: "postmark pricing",
  title: "Postmark pricing in 2027: plans, limits and cheaper options",
  description: "Postmark costs $15 a month for 10,000 emails and $55 for 50,000. See how Basic, Pro and Platform differ, what extras cost and when to look elsewhere.",
  category: "Pricing",
  intro: [
    "Postmark has three paid plans, and at 10,000 emails they sit $1.50 apart. That’s unusual. Most email services make you jump from $20 to $90 for a missing feature, while here the choice between Basic, Pro and Platform is mostly about domains, users and whether your app needs to receive mail.",
    "Volume is where the money goes. The same plans at 50,000 emails cost $55 to $66, well above what several rivals ask, and many people first meet that number halfway through a good quarter.",
    "So the useful question is whether what you get in return, chiefly 45 days of history and carefully guarded delivery, is worth the difference for your emails. The figures below should help you answer it.",
  ],
  before: [
    {
      id: "price-table",
      title: "Postmark’s plans and prices",
      blocks: [
        { p: "Expect to pay **$15 to $18 a month at 10,000 emails**, **$55 to $66 at 50,000** and **$115 to $138 at 125,000**, which is the size you’d need for 100,000. There’s also a free plan of 100 emails a month that never expires." },
        {
          table: {
            head: ["Emails a month", "Basic", "Pro", "Platform"],
            rows: [
              ["10,000", "$15", "$16.50", "$18"],
              ["50,000", "$55", "$60.50", "$66"],
              ["125,000", "$115", "$126.50", "$138"],
              ["300,000", "$245", "$269.50", "$294"],
              ["700,000", "$455", "$500.50", "$546"],
              ["Extra emails, per 1,000", "$1.80", "$1.30", "$1.20"],
            ],
          },
        },
        { p: "There’s a pattern that makes this easy to remember: Pro is always 10% more than Basic, and Platform is 20% more. Billing is monthly only, and emails you don’t use don’t carry over." },
      ],
    },
    {
      id: "basic-pro-platform",
      title: "Basic, Pro or Platform?",
      blocks: [
        {
          table: {
            head: ["What you get", "Free", "Basic", "Pro", "Platform"],
            rows: [
              ["Domains", "10", "5", "10", "Unlimited"],
              ["Users", "6", "4", "6", "Unlimited"],
              ["Inbound email", "Yes", "No", "Yes", "Yes"],
              ["Bulk Email API", "No", "Yes", "Yes", "Yes"],
              ["45 days of history", "Yes", "Yes", "Yes", "Yes"],
              ["Longer history or a dedicated IP", "No", "No", "Add-on", "Add-on"],
            ],
          },
        },
        {
          list: [
            "**Basic** fits one product with a small team that only sends. Notice that it holds fewer domains and users than Free does.",
            "**Pro** is the one to pick if customers reply to your emails or send messages in. It’s also the first plan that allows add-ons.",
            "**Platform** is made for agencies and companies with many products. At 10,000 emails, unlimited users cost $3 more than Basic.",
          ],
        },
      ],
    },
    {
      id: "beyond-the-plan",
      title: "Costs beyond the plan price",
      blocks: [
        {
          list: [
            "**Received emails count.** Each message that comes in uses one from your allowance, the same as one you send.",
            "**Extras arrive on the next bill.** Sending continues past your limit on paid plans. The per-email rate drops slightly at higher volumes. Free doesn’t allow extras, so sending ends at 100.",
            "**A dedicated IP starts at $50 a month.** You need Pro or Platform and at least 300,000 emails a month.",
            "**Longer history starts at $5 a month** on Pro, for up to 365 days.",
            "**DMARC monitoring starts at $14 a month per domain.** DMARC is a DNS record that tells mailbox providers what to do with fake emails using your name.",
          ],
        },
        { p: "One pleasant extra: companies that have grown without outside funding can ask for a $75 credit. That’s five months of Basic at the smallest size." },
      ],
    },
  ],
  listTitle: "Cheaper alternatives to Postmark",
  listIntro: "Each of these is judged on what you’d save and what you’d lose from Postmark by moving. Prices were checked in December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "Paying less at 50,000 and 100,000 while keeping a searchable history",
      like: "A lower price as you grow, with no feature tiers",
      body: [
        "At 10,000 emails you’d save nothing by switching, because AgentSendly and Postmark Basic both cost $15. The gap opens later. 50,000 emails are $39 against $55, and 100,000 are $59 against Postmark’s $115 for its 125,000 size.",
        "It covers a similar everyday job: templates with `{{variables}}`, an API and SMTP, and a page where you search for a customer’s address to see whether an email was delivered, opened or bounced. Replies can reach your app at every level, which on Postmark means choosing Pro over Basic.",
        "Two protections stand out for receipts. A send with a missing value is refused, and an idempotency key (a label that marks one particular email) stops the same receipt going out twice within 24 hours. Webhooks are signed too, so your app can check where an event came from. Postmark’s aren’t.",
        "Postmark has the longer record, since 2010, and a person checks every new account. AgentSendly is a much newer name without a published uptime promise, and for sign-in codes that must arrive in seconds, that history is a fair thing to pay for.",
      ],
      features: [
        ["Searchable email history by address", "Free"],
        ["Idempotency keys that last 24 hours", "Free"],
        ["Signed webhooks", "Free"],
        ["Replies passed to your app", "Free"],
        ["Unlimited users, up to 20 domains", "Free"],
        ["Newsletter campaigns", "10k plan, $15 a month"],
      ],
      good: ["$16 less at 50,000 emails and $56 less at 100,000", "Unlimited users without a higher plan", "Webhooks you can verify"],
      improve: ["No savings at 10,000 emails", "A short track record beside Postmark’s", "New workspaces begin at 1,000 emails a day"],
      pick: "you like how Postmark works, have passed 10,000 emails and want the next steps to cost less.",
      skip: "you send codes that people wait for on screen and you’d rather not take a chance on a newer service. Postmark deserves its reputation there.",
      wrap: "A close match on daily use, with the savings starting in the middle sizes.",
    },
    {
      tool: "resend",
      best: "The biggest drop in price for the least change",
      like: "50,000 emails cost $20 instead of $55",
      body: [
        "Resend is where the sums look best for a typical product team. You’d go from $55 to $20 at 50,000 emails, a saving of $35 a month or $420 a year. At 100,000 the bill falls from $115 to $35.",
        "History is the first thing to weigh. Resend keeps 30 days of data, which is generous by most standards and still two weeks short of Postmark’s 45. Postmark can also stretch to a year for a small fee, an option Resend saves for custom contracts.",
        "For developers, some parts get better. Webhooks are signed and can be replayed by hand. Code libraries cover Node.js, Python, PHP, Ruby, Go and more. The free plan has 3,000 emails a month where Postmark’s has 100, which is far more comfortable for testing.",
        "The approach to senders differs most. Postmark has a person look at each new account. Resend lets you start as soon as your domain is verified and then watches your bounce and spam rates. That’s quicker for you, and quicker for everyone else on the shared addresses too.",
      ],
      features: [
        ["3,000 emails a month", "Free"],
        ["Receiving email", "Free"],
        ["Signed webhooks with replay", "Free"],
        ["50,000 emails, no daily limit", "Pro, $20 a month"],
        ["Extra emails at $0.90 per 1,000", "Pro, once you turn it on"],
        ["Dedicated IP", "Scale, plus $30 a month"],
      ],
      good: ["Saves over 60% at 50,000 emails", "Half the overage rate of Postmark Basic", "A free plan you could run a small app on"],
      improve: ["A shorter history, with no cheap way to extend it", "Newsletter contacts are billed on their own plan", "No account review, so shared sending depends on monitoring"],
      pick: "your bill has passed $55 and your team is happy working in code.",
      skip: "you often look up emails that are more than a month old. Postmark’s longer history add-on solves that for $5.",
      wrap: "The first alternative to price up if cost is your only complaint.",
    },
    {
      tool: "mailgun",
      best: "Apps that receive a lot of email",
      like: "$35 for 50,000, with full inbound routing",
      body: [
        "If you chose Postmark Pro for its inbound email, Mailgun is the natural comparison. Foundation costs $35 a month for 50,000 emails with full routing rules, and Postmark Pro costs $60.50 for the same volume. That’s $25.50 back each month.",
        "Its routes can forward an incoming message or post it to your app depending on rules you write. You can also choose to store data in the EU, which Postmark doesn’t offer, and Mailgun lists HIPAA among its compliance work, where Postmark says it isn’t compliant. (That’s a pointer for your own adviser rather than legal advice.)",
        "The loss is history, and it’s a big one. Foundation keeps logs for 5 days and message content for a single day. After 45 days of everything, that will feel like working with the lights off. You’d want to save webhook events in your own database before switching.",
        "At 10,000 emails there’s little reason to move. Mailgun Basic is also $15, also charges $1.80 per 1,000 extra, and gives you one domain with a day of logs.",
      ],
      features: [
        ["One inbound route", "Free"],
        ["Tracking and signed webhooks", "Free"],
        ["Full inbound routing", "Foundation, $35 a month"],
        ["Unlimited users, 1,000 domains", "Foundation, $35 a month"],
        ["100,000 emails", "Foundation, $75 a month"],
        ["30 days of logs", "Scale, $90 a month"],
      ],
      good: ["Over 40% below Postmark Pro at 50,000 emails", "US or EU storage from one account", "Failed webhooks are retried for about eight hours"],
      improve: ["5 days of logs on the plan most teams would use", "No live chat until Scale at $90", "A dedicated extra IP is $59, a little above Postmark’s starting price"],
      pick: "you handle plenty of incoming email or need an EU region.",
      skip: "your support team opens old messages every day. The short logs would undo what you saved.",
      wrap: "Good savings for inbound-heavy apps that keep their own records.",
    },
    {
      tool: "ses",
      best: "Very large volume on a small budget",
      like: "About $48 for 300,000 emails",
      body: [
        "Amazon SES asks for $0.16 per 1,000 emails. At 300,000 a month, that’s 300 × $0.16 = $48, where Postmark Basic charges $245. At 700,000 it’s $112 against $455.",
        "You’re swapping a finished product for a component. Postmark’s message view, its separate streams and its bounce tools come ready to use. On SES you’d connect delivery events to other AWS services, store them, and build some page for your support team to search.",
        "Reputation also becomes your job. Postmark vets every new sender to protect its shared addresses. With SES, you watch your own numbers, and a bounce rate above 5% puts your account under review.",
        "Many teams end up with a split that works well: codes and receipts stay on Postmark, while low-urgency bulk notifications move to SES. If 40,000 of your 50,000 emails are weekly summaries, sending those through SES costs $6.40, and the remaining 10,000 fit Postmark’s $15 plan. That’s $21.40 instead of $55.",
      ],
      features: [
        ["Pay per email with no monthly fee", "Essentials, $0.16 per 1,000"],
        ["Delivery, bounce and complaint events", "Every account"],
        ["Email templates through the API", "Every account"],
        ["Standard dedicated IP", "Add-on, $24.95 a month"],
        ["Archive of sent email", "Add-on on every plan"],
      ],
      good: ["A fifth of Postmark’s price at 300,000 emails", "Works well as a second service for bulk notifications", "Sending from the EU and many other regions"],
      improve: ["No message history to browse without building it", "Approval needed before you can email real customers", "Paid AWS support is separate"],
      pick: "you send several hundred thousand emails and most of them can arrive a minute later without harm.",
      skip: "you chose Postmark so that nobody has to look after email. SES will hand that work back.",
      wrap: "Best in a supporting role, or as the main service for teams with AWS skills.",
    },
  ],
  afterList: [
    {
      id: "bills-worked-out",
      title: "Three Postmark bills worked out",
      blocks: [
        { p: "**A help desk app that sends 9,000 and receives 3,500.** Both directions count, so the total is 12,500. It needs inbound, which means Pro. $16.50 + (2.5 × $1.30) = $16.50 + $3.25 = **$19.75 a month**." },
        { p: "**A shop on Basic that sends 60,000.** The 50,000 size is $55, plus 10,000 extra at up to $1.80 per 1,000: $55 + $18 = **$73**. On Platform the same month is $66 + (10 × $1.20) = **$78**, so unlimited users and domains cost only $5 more. Extra emails get slightly cheaper at higher sizes, so treat both totals as the most you’d pay." },
        { p: "**A finance platform with 300,000 emails.** Pro is $269.50. A dedicated IP adds $50, DMARC monitoring for one domain adds $14, and longer history adds from $5. $269.50 + $50 + $14 + $5 = **$338.50 a month**, before any longer retention than the starting option." },
      ],
    },
    {
      id: "against-others",
      title: "The price gap at each volume",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Postmark Basic", "AgentSendly", "Resend", "Mailgun", "Amazon SES"],
            rows: [
              ["10,000", "$15", "$15", "$20", "$15", "$1.60"],
              ["50,000", "$55", "$39", "$20", "$35", "$8"],
              ["100,000", "$115", "$59", "$35", "$75", "$16"],
            ],
          },
        },
        { p: "At the smallest size Postmark is level with most of the group and cheaper than Resend. If you’re likely to stay near 10,000 emails, price isn’t a reason to leave." },
      ],
    },
    {
      id: "trim-the-bill",
      title: "How to trim a Postmark bill",
      blocks: [
        {
          list: [
            "**Move up a size before you pay for many extras.** From 50,000 to 125,000 on Basic costs $60 more. At $1.80 per 1,000 that’s about 33,000 extra emails, so switch once you pass roughly 83,000.",
            "**Filter what comes in.** Automatic replies and spam sent to an inbound address use your allowance. A less guessable address helps.",
            "**Check whether you need Pro.** If you took it for inbound email and no longer use that, Basic takes 10% off.",
            "**Keep only urgent email here.** Digests and announcements can go through a cheaper service without hurting anyone’s experience.",
            "**Ask for the credit.** If your company is self-funded, the $75 is there to be requested.",
          ],
        },
      ],
    },
    {
      id: "is-it-worth-it",
      title: "Is Postmark worth the higher price?",
      blocks: [
        { p: "Think about what one lost email costs you. If a delayed sign-in code sends a customer to a competitor, or each “where’s my receipt?” ticket takes someone ten minutes, an extra $35 a month is easy to justify. If you mostly send activity alerts, it’s much harder." },
        { p: "You can see the trade-offs side by side in [Postmark vs Amazon SES](/blog/postmark-vs-amazon-ses) and [Mailgun vs Postmark](/blog/mailgun-vs-postmark), and there are more choices in our list of [Postmark alternatives](/blog/postmark-alternatives)." },
      ],
    },
  ],
  faq: [
    ["Does Postmark have a free plan?", "Yes. It covers 100 emails a month, never expires and includes inbound email and full history. It’s meant for development and very small projects, since extra emails aren’t available on it."],
    ["Why is Postmark more expensive than other services?", "Part of the price pays for things others limit or leave out: 45 days of message content, separate streams for bulk email, live chat for everyone and a manual check of new senders. Whether that’s worth it depends on how urgent your emails are."],
    ["Can I pay for Postmark yearly?", "No, billing is monthly only. That also means you can change size or leave without losing a prepaid year."],
    ["Do unused emails roll over?", "They don’t. Each month starts again at your plan’s number, so pick the size that fits a normal month and let extras cover a rare spike."],
    ["How much does a dedicated IP cost on Postmark?", "From $50 a month, on Pro or Platform, for accounts that send at least 300,000 emails a month. Below that volume, a shared address with careful neighbors usually performs better anyway."],
  ],
  close: [
    "A quick exercise can settle this. Sort last month’s emails into two groups, the ones people wait for and the ones they don’t, and count each. The first number is what you need Postmark’s care for.",
    "You may find that paying a little more for a smaller number is the happiest answer of all. Here’s to receipts that arrive before anyone thinks to ask.",
  ],
};
