import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailgun-vs-postmark",
  keyword: "mailgun vs postmark",
  title: "Mailgun vs Postmark: which one should you pick in 2027?",
  description: "Mailgun keeps 1 day of logs and Postmark keeps 45. See how they differ on history, inbound email, EU data, HIPAA and price before you choose.",
  category: "Comparisons",
  intro: [
    "A single number tells you a lot about these two. On its $15 plan, Mailgun keeps your email logs for one day. On its own $15 plan, Postmark keeps the whole message for 45.",
    "That gap comes from two ideas of what an email service is for. Mailgun is a toolbox: routing, validation, a choice of regions, plenty of settings. Postmark is closer to a delivery desk, where every parcel is tracked and somebody can tell you where it went.",
    "If your work involves customer questions, you’ll lean one way. If it involves complicated mail flows or strict data rules, you’ll lean the other. Here’s how to work out which one describes you.",
  ],
  before: [
    {
      id: "toolbox-or-delivery-desk",
      title: "A toolbox or a delivery desk",
      blocks: [
        { p: "**Mailgun is the better choice** when you need email to fit around your system. You might be sending from hundreds of customer domains, sorting incoming mail by address, storing data in the EU or working with health information. It has an answer for each of those." },
        { p: "**Postmark is the better choice** when you want email to stay out of the way. You send receipts and codes, you’d like them kept apart from bulk mail, and you want to see exactly what was delivered when somebody asks." },
        { p: "On price, they start level at $15 for 10,000 emails. By 50,000 Mailgun is $20 a month cheaper, at $35 against $55." },
      ],
    },
    {
      id: "where-they-differ",
      title: "Where Mailgun and Postmark differ",
      blocks: [
        {
          table: {
            head: ["Question", "Mailgun", "Postmark"],
            rows: [
              ["How far back can I look?", "1 day on Free and Basic, 5 on Foundation, 30 on Scale", "45 days on every plan"],
              ["Can I see the email itself?", "1 day of stored messages from Foundation, up to 7 on Scale", "Yes, the full content for 45 days"],
              ["Can data stay in the EU?", "Yes", "No"],
              ["Is HIPAA covered?", "Listed", "No, and no agreement is offered"],
              ["Are webhooks signed?", "Yes, retried for about 8 hours", "No, retried for under an hour"],
              ["How do I separate bulk mail?", "Separate domains, from Foundation", "Message streams on every plan"],
              ["Who answers me?", "Tickets, with chat and phone on Scale", "Email and weekday live chat for all"],
              ["How many domains?", "1 until Foundation, then 1,000", "10 on Free, 5 on Basic, unlimited on Platform"],
            ],
          },
        },
      ],
    },
  ],
  listTitle: "Reviews of Mailgun and Postmark",
  listIntro: "Read these with your own mail in mind. The better service is the one whose weak spots you’d never notice.",
  items: [
    {
      tool: "mailgun",
      best: "Complicated mail flows, many domains and strict rules on data",
      like: "It has an option for nearly every unusual requirement",
      body: [
        "Mailgun gives developers a wide set of controls. You can route incoming mail with patterns, check an address before writing to it, choose the region for your data and, on Scale, group several dedicated IPs into pools. If you’ve ever said “our case is a bit unusual”, it’s a good place to look.",
        "Its inbound side goes further than Postmark’s. Postmark turns each message into JSON and posts it to a URL. Mailgun can do that and also forward, filter and match on the recipient, so one domain can serve a support desk, a reply-to address and an invoice inbox. Even the free plan has one route to experiment with.",
        "For regulated work, it has the longer list of the two. HIPAA, PCI DSS, SOC 2 and ISO 27001 all appear, along with a choice of US or EU storage from the same account. Postmark can’t offer either EU storage or a HIPAA agreement, and says so openly.",
        "The cost is visibility. One day of logs on Basic means the trail is cold by the time most people complain, and the stored copy of a message only begins on Foundation, for a single day. Save webhook events from the start and this stops being a daily annoyance.",
      ],
      features: [
        ["REST API, SMTP and webhooks", "Free"],
        ["Inbound routes with matching rules", "Free (1), Basic (5)"],
        ["1,000 domains", "Foundation, $35 a month"],
        ["Template builder", "Foundation, $35 a month"],
        ["Send time optimization", "Scale, $90 a month"],
        ["Dedicated IP pools", "Scale, $90 a month"],
        ["Inbox placement checks", "Optimize, sold separately"],
      ],
      good: ["Incoming mail can be matched, forwarded or posted to code", "Handles hundreds of sending domains for $35 a month", "Webhook signatures are standard", "Lower price from 50,000 emails upward"],
      improve: ["Day-old emails can’t be traced on the two smallest plans", "Phone and chat help begin at $90", "Checking inbox placement means buying another product"],
      pick: "you send on behalf of many domains, receive a lot of mail, or must keep data in Europe or under HIPAA.",
      skip: "you want to answer “did it arrive?” without storing events yourself. Postmark has that covered from the free plan.",
      wrap: "Mailgun bends to fit awkward requirements, and asks you to keep your own records in return.",
    },
    {
      tool: "postmark",
      best: "Support-heavy products that send a modest amount of important mail",
      like: "Anyone on the team can find an email and read what the customer read",
      body: [
        "Postmark does fewer things than Mailgun and does them with a lot of thought. Transactional email comes first, bulk email is welcome in its own stream, and the interface is plain enough that a support person can use it without a tour.",
        "The 45-day history is what changes your working day. Search an address and you’ll see each message in full, when it was accepted, and what the receiving server said. A customer who swears the invoice was blank can be answered with the actual invoice. In Mailgun’s Basic plan, that same email would have left the logs the next day.",
        "It’s also more relaxed about how you’re treated as a small customer. Live chat is open to everyone on weekdays, while Mailgun lists live help on Scale. There’s no daily sending limit either, even on the free plan, though 100 emails a month won’t take long to use.",
        "The boundaries are firm. Data stays in the United States, webhooks have no signature, and a person has to approve your account. Inbound email is missing from Basic, so a reply-by-email feature starts at $16.50 a month. If any of those is a deal-breaker, it’s better to find out now.",
      ],
      features: [
        ["45 days of searchable, complete messages", "Free"],
        ["Two kinds of message stream", "Free"],
        ["Template editor", "Free"],
        ["10,000 emails with no daily cap", "Basic, $15 a month"],
        ["Inbound email and optional longer history", "Pro, $16.50 a month"],
        ["Unlimited domains, users and servers", "Platform, $18 a month"],
      ],
      good: ["The clearest record of what was sent and received", "Weekday live chat at every price", "Unlimited domains cost only $18 at 10,000 emails", "Vetted senders share the IP addresses"],
      improve: ["No choice of region for your data", "50,000 emails cost $20 a month more than on Mailgun", "Webhook retries end after about 50 minutes"],
      pick: "you run a shop, a booking app or a SaaS product where people write in about their emails, and US storage is fine.",
      skip: "you handle health data or have promised customers EU storage. Mailgun is made for those conversations.",
      wrap: "Postmark keeps things simple and keeps the evidence, which is what most support teams are really after.",
    },
  ],
  afterList: [
    {
      id: "a-support-question",
      title: "One support question, two experiences",
      blocks: [
        { p: "On a Thursday, a customer writes: “I ordered last Friday and the confirmation never came.” Six days have passed." },
        { p: "**On Postmark** you open the activity page, search the address and find Friday’s message. The mail server replied that the mailbox was full. You tell the customer, resend it to another address, and move on. The whole thing takes a couple of minutes." },
        { p: "**On Mailgun Basic or Foundation** the log has expired. If your app stored its webhook events, you’d find the same answer in your own database. If it didn’t, the honest reply is that you can’t tell. On Scale the email would still be there, since logs last 30 days." },
        { p: "If you choose Mailgun, make that event storage part of the first week’s work. A table with the recipient, the event, the time and the reason is enough to start with." },
      ],
    },
    {
      id: "price-by-volume",
      title: "Price at 10,000, 50,000 and 100,000 emails",
      blocks: [
        {
          table: {
            head: ["Volume", "Mailgun", "Postmark"],
            rows: [
              ["10,000", "$15 (Basic)", "$15 (Basic) or $18 (Platform)"],
              ["50,000", "$35 (Foundation)", "$55 (Basic) or $66 (Platform)"],
              ["100,000", "$75 (Foundation) or $90 (Scale)", "$115 (Basic, for 125,000)"],
            ],
          },
        },
        { p: "At 10,000 emails the interesting comparison is what comes with the money. If you have six domains, Mailgun needs Foundation at $35, while Postmark’s Pro plan covers them for $16.50. If you have one domain, it’s a draw and history should decide." },
        { p: "Mailgun’s first month is free on Foundation and Scale, which gives you time to try the bigger plans with real traffic. Postmark bills monthly and doesn’t carry unused emails over." },
      ],
    },
    {
      id: "delivery-habits",
      title: "How each one looks after delivery",
      blocks: [
        { p: "Postmark works mostly by prevention. It reviews senders on the way in, separates bulk from urgent, and keeps dedicated IPs for people sending at least 300,000 emails a month, because a quiet IP address builds no reputation." },
        { p: "Mailgun gives you more instruments and leaves the playing to you. Address validation costs $1.20 per 100 checks, or $0.80 on Scale. A dedicated IP can be added from 50,000 emails for $59 a month. Inbox placement and reputation monitoring live in a separate product called Optimize." },
        { p: "If you have someone who enjoys this work, Mailgun’s tools will reward them. If nobody on your team wants to think about reputation, Postmark’s approach asks less of you." },
      ],
    },
    {
      id: "incoming-mail",
      title: "Handling email that comes in",
      blocks: [
        { p: "Plenty of apps send only. If yours lets people reply to a comment by email, forward a receipt or open a ticket, this section may decide things for you." },
        { p: "With Mailgun you write routes. Each one has a pattern to match and an action to take, such as forwarding to a colleague or posting to your app. You can keep simple mail away from your code completely. Basic allows five routes, which is enough for a support address, a billing address and a reply handler, with two to spare." },
        { p: "With Postmark, every message to an inbound address is turned into JSON and posted to your URL, up to 35 MB each. If your app is down, it tries up to 10 times over about 10.5 hours, so a short outage won’t lose a customer’s reply. Sorting happens in your code, which many developers prefer because the rules sit with everything else." },
        { p: "One detail is easy to miss. Postmark counts received emails toward your monthly total, so an address that attracts spam will nibble at your plan. Keep the address out of public pages where you can, and give each use its own." },
      ],
    },
    {
      id: "migration",
      title: "Moving between Mailgun and Postmark",
      blocks: [
        {
          steps: [
            "**Map your domains.** Mailgun organises everything by domain. Postmark uses servers and streams, so decide which domain becomes which server before you begin.",
            "**Start the approval early.** If you’re going to Postmark, apply at least a week ahead and describe your emails honestly.",
            "**Add the new DNS records.** Leave the old DKIM record where it is, so emails already on their way still check out.",
            "**Rework webhooks.** Coming from Mailgun you lose the signature, so put a password on the address and allow only Postmark’s IP addresses. Going to Mailgun, add the signature check.",
            "**Rebuild inbound rules.** Several Mailgun routes usually become one Postmark address plus some logic in your app.",
            "**Carry over suppressions, then switch one email at a time.** Give each a few days before the next.",
          ],
        },
        { p: "Download any logs or messages you’d hate to lose before closing the old account. With Mailgun, that means exporting as you go, since there’s little left to download at the end." },
      ],
    },
  ],
  faq: [
    ["Is Mailgun or Postmark more reliable?", "Both have long records, since each began in 2010. Mailgun states an uptime target of 99.99%. Postmark shares its service and delivery figures on a public status page, so you can check recent months for yourself."],
    ["Which is cheaper, Mailgun or Postmark?", "They cost the same at 10,000 emails, $15 a month. Mailgun is cheaper from 50,000 up. It also has the larger free plan, with 3,000 emails a month against 100."],
    ["Can I use Postmark for healthcare emails?", "Not for protected health information. Postmark says it isn’t HIPAA compliant and doesn’t sign business associate agreements. Mailgun lists HIPAA support. This isn’t legal advice, so please confirm the details with someone qualified."],
    ["Does Mailgun have message streams like Postmark?", "It has no feature by that name. The usual approach is one sending domain for receipts and another for bulk mail, which needs Foundation because the smaller plans allow a single domain."],
    ["Which has better support?", "For smaller customers, Postmark. Weekday chat and email are the same on all of its plans. Mailgun offers tickets to everyone and lists phone and chat on Scale, at $90 a month."],
  ],
  close: [
    "Before you decide, look through your support inbox for the last ten questions about email and note how old each email was. If most were more than a day old, you’ll know how much Postmark’s history, or your own event log, would help.",
    "There’s more to explore in the guides to [Mailgun alternatives](/blog/mailgun-alternatives), [Postmark alternatives](/blog/postmark-alternatives) and [email log tools](/blog/email-log-tools). Take your time with it, because both of these companies will still be here next week.",
  ],
};
