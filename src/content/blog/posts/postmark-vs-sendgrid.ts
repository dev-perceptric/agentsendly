import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "postmark-vs-sendgrid",
  keyword: "postmark vs sendgrid",
  title: "Postmark vs SendGrid: which one should you pick in 2027?",
  description: "Postmark costs almost three times as much as SendGrid at 50,000 emails. See what the extra money buys, who should pay it and who can safely save it.",
  category: "Comparisons",
  intro: [
    "Someone on your team wants Postmark. Someone else has noticed that 50,000 emails cost $55 there and $19.95 on SendGrid. Now you need a good reason to pay $35.05 more every month, or a good reason not to.",
    "It’s a fair thing to argue about, because both services can deliver a receipt. What you’d be paying for with Postmark is care around that receipt: who else sends from the same servers, how long you can look back at it, and how quickly a person answers when you ask.",
    "Below you’ll find what that money buys, when it’s worth it, and the cases where SendGrid gives you more even before you count the savings.",
  ],
  before: [
    {
      id: "is-it-worth-it",
      title: "Is Postmark worth the higher price?",
      blocks: [
        { p: "**Yes, if a late or missing email costs you something real.** Think of sign-in codes, booking confirmations, appointment changes or paid invoices. A support team that can open the exact email from five weeks ago will win back the difference in saved time fairly soon." },
        { p: "**No, if most of what you send can wait ten minutes.** Weekly summaries, comment notifications and product news don’t need special treatment, and SendGrid moves them for about a third of the price at 50,000 emails." },
        { p: "Company size plays a part as well. SendGrid is built to hold large organisations, with subusers, single sign-on and published plans up to 2.5 million emails. Postmark stays deliberately smaller in scope." },
      ],
    },
    {
      id: "what-you-get",
      title: "What you get for the money",
      blocks: [
        {
          table: {
            head: ["What you’re paying for", "Postmark", "SendGrid"],
            rows: [
              ["Message history", "45 days with full content, on every plan", "3 days of activity on Essentials, 7 on Pro"],
              ["Keeping receipts apart from bulk mail", "Message streams, from the free plan", "Subusers, from Pro"],
              ["Who can join", "A person reviews every new account", "Some accounts are held for review"],
              ["Support", "Email and weekday chat, the same on all plans", "Tickets, chat on paid plans, callback on Pro"],
              ["Daily limit", "None on any plan", "100 a day during the trial"],
              ["Webhook security", "Password and IP allowlist, no signature", "Signed, OAuth 2.0, or both"],
              ["Data location", "United States only", "United States, or EU from Pro"],
              ["Dedicated IP", "From $50 a month, at 300,000 emails or more", "Included on Pro at $89.95"],
            ],
          },
        },
        { p: "The first three rows are where Postmark earns its price. The last three belong to SendGrid, and if one of them is a hard rule at your company, it settles the question early." },
      ],
    },
  ],
  listTitle: "Postmark and SendGrid in detail",
  listIntro: "Here’s what each service does well, where it falls short and what its plans hold, as listed in December 2026.",
  items: [
    {
      tool: "postmark",
      best: "Products where a slow email means a lost customer or a support ticket",
      like: "You can reopen any email from the last 45 days exactly as it was sent",
      body: [
        "Postmark is an email service for apps that has been running since 2010 and now belongs to ActiveCampaign. It’s made for the messages people are waiting for, and it makes a few strict choices to protect them.",
        "One of those choices is who gets in. A person looks at each new account, usually within a weekday, and until then you can only write to your own verified domains. That can be frustrating if you hoped to launch tonight. The benefit is that most senders share IP addresses, so your neighbours’ habits affect how your own mail is treated.",
        "The other is separation. A message stream is a lane with its own sending path, and bulk email never shares one with receipts. If your newsletter annoys people in March, your password resets have some shelter from it. On SendGrid, a comparable split means moving up to Pro.",
        "Prices climb steadily with volume: $15 for 10,000, $55 for 50,000 and $115 for 125,000 on Basic. There’s a catch in the lowest plan, too. Basic leaves out inbound email, so an app that reads replies needs Pro at $16.50.",
      ],
      features: [
        ["Message streams for transactional and bulk email", "Free"],
        ["45 days of full message history", "Free"],
        ["Templates with an editor", "Free"],
        ["Open and link tracking", "Free"],
        ["Bulk Email API", "Basic, $15 a month"],
        ["History for up to 365 days, from $5 a month", "Pro, $16.50 a month"],
        ["Unlimited users and domains", "Platform, $18 a month"],
      ],
      good: ["Careful vetting keeps shared sending addresses in good company", "The same support for a $15 customer as for a large one", "Only $3 a month separates the lowest and highest plans at 10,000 emails", "Every plan can send without a daily limit"],
      improve: ["Close to three times SendGrid’s price at 50,000 emails", "Webhooks carry no signature, so you protect the address yourself", "No EU storage and no HIPAA agreement"],
      pick: "you send mostly receipts, codes and alerts, your volume is under about 50,000 a month, and your support team answers “where’s my email?” every week.",
      skip: "you’re sending hundreds of thousands of low-stakes notifications, or your contract demands EU data. SendGrid is the better home for both.",
      wrap: "Postmark charges more and spends it on the parts of email that customers notice.",
    },
    {
      tool: "sendgrid",
      best: "Large or mixed volumes where cost per email counts",
      like: "100,000 emails for $34.95, less than Postmark asks for 50,000",
      body: [
        "SendGrid is the generalist here. The same account can send receipts, digests, alerts and, with a separate product, marketing campaigns. Twilio, which owns it, reports a median delivery time of 1.9 seconds across 205 billion emails a month, so “cheaper” doesn’t have to mean “slow”.",
        "The savings are real and they grow. At 100,000 emails you’d pay $34.95 on Essentials, while Postmark’s nearest tier is $115 for 125,000. Over a year that’s $960.60, enough to pay for a good monitoring tool and a nice team dinner.",
        "What you’ll miss is comfort when you’re investigating. Essentials shows three days of activity, and it’s a list of events more than an archive of what each person received. If your team needs to answer older questions, plan on storing events yourself or paying for extended history.",
        "Shared sending also needs more thought. On Essentials your urgent and bulk email leave from the same pool, so it’s a good habit to use separate subdomains, such as one for receipts and another for news. Moving to Pro adds a dedicated IP and subusers, which let you draw that line properly.",
      ],
      features: [
        ["API, SMTP and dynamic templates", "Free trial"],
        ["Inbound Parse", "Free trial"],
        ["50,000 emails and live chat", "Essentials, $19.95 a month"],
        ["Extended activity history as an add-on", "Essentials, $19.95 a month"],
        ["Subusers and a dedicated IP", "Pro, $89.95 a month"],
        ["60 email testing credits a month", "Pro, $89.95 a month"],
      ],
      good: ["A much lower cost per email as you grow", "Receives email on every plan, the trial included", "Signed webhooks with a full day of retries", "An EU option for companies on Pro"],
      improve: ["History is short unless you pay for more", "Properly separating urgent and bulk mail takes the Pro plan", "Only 2 people can use an Essentials account, counting the owner"],
      pick: "you send a broad mix of email, watch the budget closely, and have a developer who can store webhook events for later.",
      skip: "you want long history and separate lanes without building anything or paying $89.95. Postmark includes both on its free plan.",
      wrap: "SendGrid is the sensible buy when volume is high and each message matters a little less.",
    },
  ],
  afterList: [
    {
      id: "price-gap",
      title: "How the price gap grows",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Postmark Basic", "SendGrid", "Difference in a year"],
            rows: [
              ["10,000", "$15", "$19.95", "Postmark saves $59.40"],
              ["50,000", "$55", "$19.95", "SendGrid saves $420.60"],
              ["100,000", "$115 (tier for 125,000)", "$34.95", "SendGrid saves $960.60"],
            ],
          },
        },
        { p: "Up to 10,000 emails, Postmark is the cheaper of the two, which surprises people. With extra emails at $1.80 per 1,000 on Basic, SendGrid takes the lead at around 13,000, and it widens each time you move up." },
        { p: "To judge whether $35 a month is a lot, compare it with an hour of your support team’s time. If longer history saves one long investigation a month, the two bills are closer than they look." },
      ],
    },
    {
      id: "protecting-urgent-email",
      title: "Protecting urgent email from everything else",
      blocks: [
        { p: "Mailbox providers such as Gmail watch how people react to your mail. When a promotion gets marked as spam, the damage can spill over to anything else sent the same way." },
        { p: "Postmark asks you to choose a stream each time you send, and that small habit does the protecting for you. With SendGrid you design the protection yourself. Separate subdomains are a helpful first step on Essentials, and subusers with their own dedicated IP are the thorough version on Pro." },
        { p: "If your company sends nothing but receipts, you may not need any of this. It becomes important on the day somebody in marketing asks to email the whole customer list." },
      ],
    },
    {
      id: "a-normal-week",
      title: "What a normal week looks like",
      blocks: [
        { p: "On most days you won’t open either dashboard. The difference shows on the day you have to." },
        { p: "Say a customer insists her receipt showed the wrong total. In Postmark you search her address, open the message and see the same email she saw, along with the reply from her mail server. If it was sent within the last 45 days, the question is settled in one screen." },
        { p: "In SendGrid you’d see that an email was processed, delivered and opened, provided it happened this week. To check the total, you’d go to your own database for the data you sent and compare it with the template. That’s workable for a team with a developer nearby. It’s harder for a support person working alone on a Saturday." },
        { p: "SendGrid has the smoother week when you’re sending in bulk. One API request can carry 1,000 personalized versions of an email, so a Monday digest to 20,000 users takes about 20 calls." },
      ],
    },
    {
      id: "support-and-security",
      title: "Support, security and paperwork",
      blocks: [
        {
          list: [
            "**Getting a person.** Postmark has live chat from 9am to 6pm Eastern on weekdays for everybody. SendGrid adds chat on paid plans and a phone callback on Pro.",
            "**Trusting a webhook.** SendGrid signs each event, so your app can prove where it came from. Postmark suggests a username, a password and a list of allowed IP addresses, which works but gives your security reviewer more to ask about.",
            "**Where data sits.** Postmark stores everything in the United States. SendGrid can keep email data in the EU on Pro, using a dedicated IP there and a new subuser.",
            "**Health data.** Postmark says plainly that it isn’t HIPAA compliant. Twilio says the same of SendGrid and can’t sign an agreement for it, so neither one suits patient data. This isn’t legal advice.",
          ],
        },
      ],
    },
    {
      id: "changing-over",
      title: "Changing from SendGrid to Postmark",
      blocks: [
        { p: "Postmark publishes a migration guide for SendGrid customers. This is the order that keeps surprises small." },
        {
          steps: [
            "**Apply early.** Sign up with your company address, because a Gmail or Yahoo one counts against you, and explain clearly what you send.",
            "**Sort your emails into two piles.** One is for messages a person triggered, like a receipt. The other is for anything sent to many people at once. Those become your transactional and broadcast streams.",
            "**Verify your domain.** Add Postmark’s DKIM and Return-Path records next to the ones SendGrid gave you. They can coexist.",
            "**Convert the templates.** Both use curly braces for data, though their rules for lists and conditions differ, so test each email with real-looking values.",
            "**Load your suppressions.** Bring over bounced addresses, complaints and unsubscribes before anything is sent.",
            "**Move sign-in emails last.** Start with a welcome message, let a week go by, and finish with the ones people can’t live without.",
          ],
        },
        { p: "Leaving Postmark for SendGrid follows the same path. Save any message history you may need first, since it stays behind when you close the account." },
      ],
    },
  ],
  faq: [
    ["Is Postmark better than SendGrid?", "For receipts, codes and alerts at modest volume, it usually is, because of its long history and separate streams. For large or mixed volumes, SendGrid costs far less and has more room for teams."],
    ["Why is Postmark more expensive?", "You’re paying for things like account vetting, 45 days of stored messages and equal support on every plan. At 10,000 emails it’s cheaper than SendGrid, and the difference only shows as you grow."],
    ["Can Postmark send marketing emails?", "Yes, through broadcast streams and a Bulk Email API from the Basic plan. It doesn’t try to be a full marketing suite, so a company with frequent campaigns may want a separate tool for them."],
    ["Does Postmark have a free plan?", "It does, with 100 emails a month and no end date. That’s enough to build and test with. SendGrid’s trial allows 100 a day, and it ends after 60 days."],
    ["Is SendGrid good for transactional email?", "It is. Plenty of large apps send receipts and resets through it. Consider keeping marketing on a separate subdomain, and save your webhook events so that you can look back further than three days."],
  ],
  close: [
    "To make the decision with your own numbers, count last month’s “I never got the email” tickets and guess how long each one took. If the total is more than an hour or two, Postmark has a strong case. If you can’t remember the last one, SendGrid’s lower price is easy to accept.",
    "You can see more options in the lists of [Postmark alternatives](/blog/postmark-alternatives) and [transactional email services](/blog/best-transactional-email-services), or read the full breakdown of [Postmark pricing](/blog/postmark-pricing). May your team have very few lost emails to look for.",
  ],
};
