import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailersend-vs-sendgrid",
  keyword: "mailersend vs sendgrid",
  title: "MailerSend vs SendGrid: which one should you pick in 2027?",
  description: "MailerSend is friendlier for mixed teams, SendGrid is cheaper at volume. Compare seats, SMS, API limits, EU hosting and price to find your fit.",
  category: "Comparisons",
  intro: [
    "Picture the people who’ll touch your emails this month. There’s a developer who wires them up, somebody in marketing who fixes the wording, and a support colleague who needs to check whether one arrived. That’s three logins, and it’s already enough to separate these two services.",
    "MailerSend includes five seats with roles on its $7 plan. SendGrid allows one extra teammate until you pay $89.95. On the other hand, SendGrid will send 50,000 emails for $19.95 where MailerSend asks $35, and it has no trouble with the kind of volume that makes smaller services nervous.",
    "People against volume, then. There’s more to it, including text messages, EU hosting and some daily limits that are easy to miss, and all of that is covered below.",
  ],
  before: [
    {
      id: "best-fit",
      title: "The best fit for you",
      blocks: [
        { p: "**MailerSend is the better fit** for small and mid-sized teams where different people share the work, for agencies with several clients, and for anyone who wants email, SMS and WhatsApp in one place. Its data is hosted in the EU for every customer, which makes some privacy conversations shorter." },
        { p: "**SendGrid is the better fit** when a developer runs everything and price per email leads the list, or when you’re large enough to need subusers, single sign-on and a dedicated IP on a published plan." },
        { p: "For a very small app, MailerSend’s Hobby plan is hard to argue with: 5,000 emails for $7 a month. SendGrid has nothing between its trial and $19.95." },
      ],
    },
    {
      id: "what-differs",
      title: "What differs, line by line",
      blocks: [
        {
          table: {
            head: ["Line", "MailerSend", "SendGrid"],
            rows: [
              ["Seats", "5 with roles from Hobby, unlimited on Professional", "2 in all on Essentials, 1,000 extra on Pro"],
              ["Channels", "Email, SMS in the US and Canada, WhatsApp", "Email, with SMS and voice sold elsewhere in Twilio"],
              ["Data location", "Belgium, for everyone", "US, or EU from Pro"],
              ["History", "1 day to Hobby, 7 on Starter, 30 on Professional", "3 days on Essentials, 7 on Pro"],
              ["API allowance", "100 requests a day on Free, 1,000 on Hobby", "Up to 1,000 personalized emails in one request"],
              ["Uptime agreement", "99.5%, from Starter", "99.95%, or 99.99% with an expert package"],
              ["MCP server", "Hosted, sends email, SMS and WhatsApp", "Hosted, searches documentation"],
              ["Dedicated IP", "Enterprise, over 100,000 emails a week", "Included on Pro"],
            ],
          },
        },
        { p: "Uptime figures look alike until you turn them into time. 99.5% allows for about three and a half hours of trouble a month, and 99.95% for about 22 minutes. Neither is a prediction, but it tells you how much each company is willing to promise." },
      ],
    },
  ],
  listTitle: "MailerSend and SendGrid under the lamp",
  listIntro: "Prices for MailerSend are given month to month here, with the yearly rate where it helps. Paying yearly takes 10% off.",
  items: [
    {
      tool: "mailersend",
      best: "Mixed teams and agencies that share one email account",
      like: "Marketing can fix an email while developers get on with their day",
      body: [
        "MailerSend is a transactional email service with an unusually welcoming front door. Its drag-and-drop builder comes with every plan, roles let you decide who may change what, and the first five seats cost $7 a month in all. For a small company, that covers everyone who’s likely to need it.",
        "It reaches past email as well. From Starter you can send text messages in the US and Canada, and WhatsApp is an add-on from $5 for 1,000 messages. If a customer’s delivery is running late, a text may be the better way to tell them, and here it goes out from the same account. With SendGrid, you’d set up Twilio’s messaging product next to it.",
        "Agencies get a thoughtful extra: Starter lets you send for clients who haven’t verified their domain yet. Anyone who has waited two weeks for a client to change a DNS record will see the appeal.",
        "The small print is worth your attention. Free and Hobby cap API requests, at 100 and 1,000 a day, so an app that sends one email per request can hit that ceiling before its monthly limit. History is one day until Starter. And new accounts begin in a sandbox that writes to two recipients at most until you’re approved.",
      ],
      features: [
        ["Drag-and-drop builder, API and SMTP", "Free"],
        ["Hosted MCP server and inbound routing", "Free"],
        ["5 seats with roles", "Hobby, $7 a month"],
        ["Bulk sending", "Hobby, $7 a month"],
        ["SMS, 10 domains and live chat", "Starter, $35 a month"],
        ["Split tests and no MailerSend logo", "Starter, $35 a month"],
        ["30 days of history and unlimited users", "Professional, $110 a month"],
      ],
      good: ["Seats and roles from the cheapest paid plan", "SMS and WhatsApp beside your email", "EU hosting without asking for it", "An assistant can send and report through its MCP server"],
      improve: ["Daily API caps on the two smallest plans", "The free plan covers 500 emails and asks for a card", "One domain and one day of history until $35"],
      pick: "you have several non-developers involved, you’d like texts alongside email, or your customers prefer their data in Europe.",
      skip: "you need a dedicated IP or send 100,000 emails a month on a small budget. SendGrid costs about half as much there.",
      wrap: "MailerSend is a pleasant place for a whole team to work, best enjoyed from the Starter plan up.",
    },
    {
      tool: "sendgrid",
      best: "Developer-run accounts sending at volume",
      like: "One low price covers your first 50,000 emails",
      body: [
        "Next to MailerSend, SendGrid is the more industrial choice. It’s been built for throughput: a thousand personalized emails can ride in a single API request, twice what MailerSend’s bulk endpoint takes. If your app sends a big batch every morning, that’s one less thing to design around.",
        "The value on Essentials is excellent for a solo developer or a pair. 50,000 emails for $19.95 undercuts MailerSend’s Starter by $15.05 a month, and 100,000 for $34.95 is about half of its $68. Webhooks, templates and incoming mail are all part of it.",
        "It becomes less friendly as soon as a third person needs access. At that point you’re looking at Pro for $89.95, where MailerSend would still be on a $35 plan with seats to spare. Pro does give you much more for the money, including subusers, a dedicated IP and single sign-on, and larger companies will use all of it.",
        "Newcomers may find it heavier going, too. Some accounts wait one to three days for review, two-factor login is part of the setup, and the menus reflect a product with many audiences. Set aside an unhurried afternoon for the first visit.",
      ],
      features: [
        ["API, SMTP and dynamic templates", "Free trial"],
        ["Event webhook with retries for 24 hours", "Free trial"],
        ["50,000 emails for a flat price", "Essentials, $19.95 a month"],
        ["100,000 emails", "Essentials, $34.95 a month"],
        ["Dedicated IP and single sign-on", "Pro, $89.95 a month"],
        ["Address validation and email tests", "Pro, $89.95 a month"],
      ],
      good: ["Roughly half the price of MailerSend at 100,000 emails", "Large batches in very few requests", "A stronger uptime agreement", "Dedicated IPs on a plan with a public price"],
      improve: ["Room for only two people below Pro", "No free plan after 60 days", "Text messages need a second Twilio product"],
      pick: "you’re a developer or a team of two, your emails number in the tens of thousands, and you’d like the smallest bill.",
      skip: "you want your marketer, designer and support lead to have their own logins. MailerSend includes them for a few dollars.",
      wrap: "SendGrid gives a small technical team a lot of capacity, and charges a good deal more once the team grows.",
    },
  ],
  afterList: [
    {
      id: "team-of-five",
      title: "What a team of five would pay",
      blocks: [
        { p: "Since seats matter so much here, this table shows both a pair and a team of five." },
        {
          table: {
            head: ["Emails a month", "MailerSend, up to 5 people", "SendGrid, 2 people", "SendGrid, 5 people"],
            rows: [
              ["5,000", "$7 (Hobby)", "$19.95", "$89.95"],
              ["10,000", "$14.50 (Hobby plus extra emails)", "$19.95", "$89.95"],
              ["50,000", "$35 (Starter)", "$19.95", "$89.95"],
              ["100,000", "$68 (Starter)", "$34.95", "$89.95"],
            ],
          },
        },
        { p: "For five people, MailerSend is cheaper in every row. For two, SendGrid takes over somewhere before 14,000 emails, which is where Hobby’s extra emails at $1.50 per 1,000 catch up with its flat price. At 500,000 emails, MailerSend’s Starter costs $325 and SendGrid’s nearest tier $499, so the order changes again." },
      ],
    },
    {
      id: "limits-to-check",
      title: "Limits to check before you commit",
      blocks: [
        { p: "Both services have a few limits that sit below the headline numbers." },
        {
          list: [
            "**Requests a day on MailerSend.** Hobby allows 1,000. If your app checks statuses through the API as well as sending, count those calls too, or use webhooks and bulk sending to save them.",
            "**Requests a minute on MailerSend.** Email sending is held to 120 a minute, so a big batch belongs in a bulk request, which takes up to 500 emails.",
            "**Webhook answers.** MailerSend waits three seconds for your app to reply. Save the event first and do the slow work afterwards.",
            "**Activity on SendGrid.** Three days on Essentials means weekends can swallow a problem. Store the events yourself if you’ll need them.",
            "**Existing senders on SendGrid.** If you plan to move to EU storage later, know that a current subuser can’t be converted. You’d create a new one.",
          ],
        },
      ],
    },
    {
      id: "beyond-email",
      title: "When email isn’t enough",
      blocks: [
        { p: "Some messages are better as a text. A driver is five minutes away, a table is ready, a code expires in a minute. If you have a few of those, think about them now." },
        { p: "MailerSend keeps it simple by including 100 text messages on Starter and 150 on Professional, with a phone number for $2 a month. The reach is limited to the US and Canada, so it won’t help a shop in Spain. WhatsApp fills some of that gap." },
        { p: "SendGrid’s answer is its parent company. Twilio’s messaging reaches far more countries, and it’s a separate product with its own setup and bill. For a business that depends on texting, that’s the stronger foundation. For one that sends thirty a week, it’s a lot of machinery." },
      ],
    },
    {
      id: "privacy-and-hosting",
      title: "Privacy and where data is kept",
      blocks: [
        { p: "MailerSend stores customer data in a Google data centre in Belgium, whichever plan you’re on. For a European company, that’s one fewer question in a privacy review." },
        { p: "SendGrid can match it from Pro, with an EU subuser, a separate API address and an EU dedicated IP. Marketing features, activity search and validation don’t work on EU subusers, so test your whole workflow before promising anything to a client." },
        { p: "On formal certificates, SendGrid lists SOC 2 Type II. MailerSend points to the ISO 27001 certificate of its data centre, and no SOC 2 report turned up on its public pages. Where you store data is only one part of following a law such as the GDPR, and this isn’t legal advice." },
      ],
    },
    {
      id: "move-guide",
      title: "Moving between MailerSend and SendGrid",
      blocks: [
        {
          steps: [
            "**Get out of the sandbox.** Ask MailerSend for approval, or wait for SendGrid’s review, before you plan a date.",
            "**Set up the domain** and leave the old service’s DNS records in place for now.",
            "**Rebuild templates in the new editor.** Invite the colleagues who’ll use it, since they’ll spot what’s missing sooner than you will.",
            "**Group your sends.** SendGrid batches go up to 1,000 in a request and MailerSend’s bulk endpoint up to 500, so adjust the size in your code.",
            "**Transfer blocked addresses**, including unsubscribes from any marketing you’ve done.",
            "**Switch one email a week** until everything has moved, then cancel the old plan at the end of its billing month.",
          ],
        },
        { p: "If you’re going from MailerSend to SendGrid, look at your text messages first. They won’t come along, so you’d need Twilio’s messaging product or another sender ready before the old account closes. Check your logins too, since a team of four or five won’t fit on Essentials." },
      ],
    },
  ],
  faq: [
    ["Is MailerSend cheaper than SendGrid?", "For small volumes and larger teams, yes. 5,000 emails cost $7 a month with five seats. For one or two people sending 50,000 or 100,000 emails, SendGrid costs less."],
    ["Is MailerSend free?", "There’s a free plan with 500 emails a month, one domain and one user. MailerSend asks for a card at that point, as a guard against spammers. A 14-day trial of Professional is available too, with the same 500-email limit."],
    ["Are MailerSend and MailerLite the same?", "They’re related products with different jobs. MailerLite is for newsletters and marketing, and MailerSend is for emails your app sends, such as receipts and password resets."],
    ["Can SendGrid send SMS?", "SendGrid itself sends email. Text messages come from Twilio, its parent company, as a separate product with its own pricing."],
    ["Which is better for agencies?", "MailerSend suits smaller agencies, with 10 domains on Starter and a way to send before a client’s domain is verified. SendGrid’s subusers on Pro are better for keeping dozens of clients fully apart."],
    ["Does MailerSend work with Claude or ChatGPT?", "Yes, through a hosted MCP server that’s available even on the free plan. It can send messages, pull reports and create webhooks, so review its access before connecting a live account."],
  ],
  close: [
    "A nice way to settle this is to invite the least technical person on your team to edit a template during a trial of each. Their face will tell you most of what you need to know.",
    "If you’re still exploring, have a look at [MailerSend alternatives](/blog/mailersend-alternatives), [MailerSend pricing](/blog/mailersend-pricing) or the broader list of [SendGrid alternatives](/blog/sendgrid-alternatives). Good email is a team effort, and yours is already off to a thoughtful start.",
  ],
};
