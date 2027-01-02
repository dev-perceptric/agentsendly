import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "brevo-pricing",
  keyword: "brevo pricing",
  title: "Brevo pricing in 2027: plans, limits and cheaper options",
  description: "Brevo starts at $9 a month, but contacts, users and the logo change the real price. See each plan, three worked bills and four options compared.",
  category: "Pricing",
  intro: [
    "“From $9 a month” is true, and it describes a fairly small account: 5,000 emails, 500 contacts, one user and a Brevo logo at the bottom of each message. Few businesses stay there long, so the more useful question is what the second and third steps cost.",
    "Brevo, once known as Sendinblue, prices by emails sent rather than by the size of your list. That’s good news if you have many contacts and write to them now and then. Newsletters and app emails such as order updates share one allowance, which keeps the bill in one place.",
    "The pages below cover each plan at real volumes, a quirk with the logo fee that makes the cheaper plan the dearer one, and four other tools that could fit better depending on whether you mostly send campaigns or receipts.",
  ],
  before: [
    {
      id: "brevo-cost",
      title: "How much Brevo costs",
      blocks: [
        { p: "A small business sending 10,000 emails a month pays **$17 on Starter or $35 on Standard**. At 50,000 it’s **$56 or $97**. The main thing Standard adds is automation, so most of the decision comes down to whether you need emails that send themselves in a sequence." },
        {
          table: {
            head: ["Emails a month", "Starter", "Standard", "Contacts allowed"],
            rows: [
              ["5,000", "$9", "$18", "500"],
              ["10,000", "$17", "$35", "1,500"],
              ["50,000", "$56", "$97", "500,000"],
              ["100,000", "$82", "$139", "500,000"],
              ["500,000", "Not listed", "$429", "500,000"],
            ],
          },
        },
        { p: "These are month-to-month prices, and paying yearly takes 10% off. Above them sit Professional, from $499 for 150,000 emails, and Enterprise, from $2,499." },
      ],
    },
    {
      id: "plan-by-plan",
      title: "The plans, one by one",
      blocks: [
        {
          list: [
            "**Free** sends 300 emails a day, around 9,000 in a month, and stores up to 100,000 contacts. No card is needed. If you try to send more than 300 in a day, up to 1,000 extra wait in a queue and the rest aren’t delivered.",
            "**Starter** removes the daily limit and adds sign-up forms, segments, AI writing help and email support. It’s for one person, since there’s a single user.",
            "**Standard** adds automations with several steps, A/B tests, heatmaps, one landing page and up to 3 users. The Brevo logo is gone.",
            "**Professional** is a different kind of product: 10 users, phone support, WhatsApp campaigns, push messages and AI segments. Moving up from Standard at 100,000 emails takes the bill from $139 to $499.",
            "**Enterprise** includes a dedicated IP, single sign-on and several accounts managed under one.",
          ],
        },
      ],
    },
    {
      id: "what-changes-the-bill",
      title: "What changes the real price",
      blocks: [
        {
          list: [
            "**The logo.** Removing it on Starter costs $12 a month. At 5,000 emails that makes Starter $9 + $12 = $21, while Standard is $18 with no logo and more features. If you want clean emails at that size, choose Standard.",
            "**Contact limits on small sizes.** You can hold 500 contacts at 5,000 emails and 1,500 at 10,000. A shop with 2,000 subscribers has to buy the 15,000 size, even if it only sends twice a month. After that the limit rises to 500,000 and stops mattering.",
            "**Users.** One on Starter and up to three on Standard. A fourth colleague means Professional.",
            "**Going over.** You can buy one-time packs of 5,000 to 1 million emails that never expire. They act as a cushion. Their prices couldn’t be confirmed for this guide, so look inside your account before counting on them.",
            "**A dedicated IP.** Brevo’s help pages give $251 a year, which is about $21 a month, on Professional.",
          ],
        },
      ],
    },
  ],
  listTitle: "Alternatives that may cost less than Brevo",
  listIntro: "Two of these are newsletter tools priced by subscribers, one is mainly for app email, and one does both like Brevo. That difference matters more than the headline price, so each review says which kind of sender it suits.",
  items: [
    {
      tool: "agentsendly",
      best: "App emails first, with an occasional newsletter",
      like: "Fewer marketing extras to pay for",
      body: [
        "If the emails you care about are receipts, sign-in links and alerts, much of Brevo is furniture you walk around. AgentSendly covers the narrower job: a visual editor for templates, an API or SMTP to send them, and a record of what happened to each one.",
        "At 10,000 emails it’s $15 a month against $17 on Brevo Starter, or against $29 once you’ve paid to remove the Brevo logo. At 50,000 it’s $39 against $56, and at 100,000 it’s $59 against $82. Colleagues are free to add at every size, where Brevo’s Starter allows one person.",
        "You can also send campaigns to contacts, lists and segments from the $15 plan, with unsubscribe links included. App emails go first, so a big announcement won’t hold up someone’s password reset.",
        "For marketing beyond that, Brevo is clearly stronger. AgentSendly has no sign-up forms, landing pages, SMS or WhatsApp. It can run a welcome series from its $15 plan, though you’d need another way to collect sign-ups. Brevo’s free plan is also far bigger, at 300 emails a day against 100 a month.",
      ],
      features: [
        ["Visual email editor", "Free"],
        ["API and SMTP for app emails", "Free"],
        ["Unlimited colleagues", "Free"],
        ["Delivery status for every email", "Free"],
        ["Lists, segments and campaigns", "10k plan, $15 a month"],
        ["50,000 emails", "$39 a month"],
      ],
      good: ["Lower than Starter at every paid size from 10,000 up", "The whole team can log in at no charge", "App emails take priority over campaigns"],
      improve: ["No sign-up forms, and no automations on Free", "Email only, with no text messages", "A very small free plan next to Brevo’s"],
      pick: "you run an app that sends mostly transactional email and a simple newsletter now and then.",
      skip: "you’re building a marketing program with journeys and forms. Brevo Standard or MailerLite will serve you better.",
      wrap: "Cheaper than Brevo because it does less, and a good deal if that’s all you need.",
    },
    {
      tool: "mailerlite",
      best: "Small lists that hear from you often",
      like: "Automations are included at every level",
      body: [
        "MailerLite charges for subscribers. On its Comfort plan, 500 people cost $12 a month, 1,000 cost $19 and 5,000 cost $49, and you can send up to ten times that number of emails.",
        "Here’s how that plays out with 1,000 subscribers who get a weekly email, about 4,300 sends. Brevo’s 5,000-email size only allows 500 contacts, so you’d need the 10,000 size: $17 on Starter, or $35 on Standard if you want automations. MailerLite Comfort is $19 with up to 50 automations.",
        "With a large list and few sends, Brevo wins easily. 10,000 subscribers cost $89 on Comfort. If you write to them once a month, that’s 10,000 emails, and even Brevo’s 50,000 size at $56 leaves you plenty of room.",
        "There’s less to learn in MailerLite, since it stays close to newsletters, landing pages and forms. What it doesn’t do is app email. Receipts and password resets go through MailerSend, a separate product with a separate bill, so a shop that needs both should add the two prices together.",
      ],
      features: [
        ["Campaigns, with 3 automations", "Free"],
        ["Sign-up forms and landing pages", "Free"],
        ["Logo removed, full API", "Comfort, from $12 a month"],
        ["Up to 50 automations", "Comfort, from $12 a month"],
        ["Unlimited sends under fair use", "Power, from $25 a month"],
        ["Live chat day and night", "Power, from $25 a month"],
      ],
      good: ["Automation costs far less than on Brevo Standard for small lists", "Three seats on the first paid plan", "30% off for nonprofits"],
      improve: ["Transactional email needs MailerSend", "The free plan ends at 250 subscribers", "Deleting a contact doesn’t lower the bill until the next billing date"],
      pick: "you have up to a few thousand subscribers and want welcome emails and landing pages without paying for Standard.",
      skip: "you have a big list you rarely write to, or need app emails in the same place. Brevo handles both.",
      wrap: "A friendlier price for small, active newsletters.",
    },
    {
      tool: "emailoctopus",
      best: "Plain newsletters on a tight budget",
      like: "2,500 subscribers for free",
      body: [
        "EmailOctopus keeps to newsletters and prices them low. The free Starter plan allows 2,500 subscribers and 10,000 emails a month with no daily limit mentioned, so a community group or small blog may never need to pay.",
        "On Pro, 5,000 subscribers cost $31.50 a month and include 50,000 emails. Sending that volume on Brevo Starter costs $56, or $68 with the logo removed, and Pro has no branding. At 10,000 subscribers you’d pay $44.50 with 100,000 emails, against Brevo’s $82.",
        "Those are clear savings for a regular newsletter. The free plan does carry EmailOctopus branding and keeps reports for 30 days. If you like to compare this December’s campaign with last December’s, that’s a reason to pay for Pro, where reports stay for good.",
        "There’s an unusual second route called Connect. It sends through your own Amazon SES account, so 10,000 subscribers cost $33.50 plus what Amazon charges, with no monthly send limit on EmailOctopus’s side. It needs some comfort with AWS. Like MailerLite, EmailOctopus leaves out transactional email, and its own blog tells readers to use another service for receipts.",
      ],
      features: [
        ["2,500 subscribers and 10,000 emails", "Free"],
        ["Drag-and-drop editor", "Free"],
        ["3 automations", "Free"],
        ["No branding, unlimited users", "Pro, from $10 a month"],
        ["Reports kept for good", "Pro, from $10 a month"],
        ["Sending through your own Amazon SES", "Connect, free to 2,500 subscribers"],
      ],
      good: ["Well under Brevo’s price for frequent newsletters", "Unlimited users from the first paid plan", "Prices are published at every list size"],
      improve: ["No receipts, codes or other app emails", "Someone on two lists is counted twice", "Fewer channels than Brevo: no SMS or WhatsApp"],
      pick: "you send a regular newsletter to fewer than 10,000 people and don’t need much around it.",
      skip: "you want email, SMS and customer records in one account. That’s Brevo’s home ground.",
      wrap: "Hard to argue with if a good, simple newsletter is the whole job.",
    },
    {
      tool: "mailjet",
      best: "The same mix of campaigns and app email",
      like: "Several people can edit one email together",
      body: [
        "Mailjet is the nearest match to Brevo here. It sends campaigns and transactional email from one account, hosts data in Europe and has a free plan: 6,000 emails a month at 200 a day, compared with Brevo’s roughly 9,000 at 300 a day.",
        "For small senders its Essential plan is attractive. $19 a month covers 15,000 emails with unlimited contacts and no logo. On Brevo, 10,000 emails without the logo cost $29 on Starter, and you’d be held to 1,500 contacts.",
        "Automation narrows the gap. Mailjet’s Premium is about $29 for 15,000 emails, while Brevo Standard is $35 for 10,000. At 50,000 it’s $59 against $97, and at 100,000 it’s $112 against $139, so Mailjet stays ahead on that feature all the way up.",
        "Brevo pulls ahead on range. It has a sales CRM, WhatsApp and push messages, and its transactional logs can be kept for up to 24 months or longer. Mailjet keeps statistics for 13 months on paid plans but holds raw message content for no more than 48 hours.",
      ],
      features: [
        ["Editor, forms, API and SMTP", "Free"],
        ["8,000 emails with no daily limit", "Starter, about $9 a month"],
        ["Unlimited contacts, no logo", "Essential, $19 a month"],
        ["Automations and team tools", "Premium, about $29 a month"],
        ["Receiving email", "Premium at 50,000, $59 a month"],
      ],
      good: ["Automations for less than Brevo Standard", "No contact limits from Essential", "Extra emails have a public price, from $1.20 to $1.52 per 1,000"],
      improve: ["New accounts can be limited to 10 emails an hour until verified", "Webhooks aren’t signed", "Dedicated IPs only at 100,000 emails or more, on request"],
      pick: "you want what Brevo does for email, at a lower price, and can live without its CRM and chat channels.",
      skip: "you plan to use WhatsApp, push or sales pipelines. Those are the reasons to stay with Brevo.",
      wrap: "The first quote to get if you use Brevo for email alone.",
    },
  ],
  afterList: [
    {
      id: "three-sums",
      title: "Three Brevo bills, added up",
      blocks: [
        { p: "**A café with 400 contacts and a weekly email.** That’s about 1,700 emails a month. The free plan can hold everyone, though 400 emails on one day is more than 300, so 100 would wait in the queue. Splitting the list over two days keeps the bill at **$0**." },
        { p: "**An online shop: 40,000 newsletter emails and 10,000 order updates.** Both count together, so it needs the 50,000 size. Starter without the logo is $56 + $12 = **$68**. Billed yearly, it’s $56 less 10% = $50.40, plus $10.80 for the logo, or **$61.20 a month**. With automations, Standard is **$97**." },
        { p: "**A company sending 100,000 emails with five marketers.** Volume fits Standard at $139, and five users don’t, because Standard stops at three. Professional is **$499**, a difference of $499 − $139 = $360 a month, or $4,320 a year. Sharing logins isn’t a safe answer, so a team this size should compare other tools before upgrading." },
      ],
    },
    {
      id: "contacts-or-emails",
      title: "Pay by emails or by contacts?",
      blocks: [
        { p: "This one choice often decides which tool is cheapest. Brevo and Mailjet count emails. MailerLite and EmailOctopus count people. Take 5,000 contacts and see how the answer moves:" },
        {
          table: {
            head: ["How often you write to 5,000 people", "Emails a month", "Brevo Starter", "MailerLite Comfort", "EmailOctopus Pro"],
            rows: [
              ["Twice a month", "10,000", "More than $17, as 10,000 emails allow only 1,500 contacts", "$49", "$31.50"],
              ["Weekly", "About 21,700", "Up to $56", "$49", "$31.50"],
              ["Ten times a month", "50,000", "$56", "$49", "$31.50"],
              ["Every day", "About 150,000", "Above $82", "Over Comfort’s 50,000 limit", "Over Pro’s 50,000 limit"],
            ],
          },
        },
        { p: "The Brevo sizes between 15,000 and 50,000 have prices of their own, so use its calculator for the first two rows. A useful rule: the more rarely you write to a big list, the better Brevo looks." },
      ],
    },
    {
      id: "save-on-brevo",
      title: "How to save on Brevo",
      blocks: [
        {
          list: [
            "**Compare Starter plus the logo fee with Standard.** At 5,000 emails Standard is cheaper outright. At 10,000 it’s $6 more and brings automations.",
            "**Send to people who open.** A segment of readers active in the last six months is often smaller, cheaper and kinder to your reputation.",
            "**Pay yearly once your volume is settled.** 10% off $97 is $9.70 a month, or $116.40 over a year.",
            "**Keep a credit pack for the holidays.** Since credits don’t expire, one pack may carry you through a busy season without a bigger plan.",
          ],
        },
      ],
    },
    {
      id: "should-you-pay",
      title: "Is Brevo worth it?",
      blocks: [
        { p: "Yes, when you use its breadth. Campaigns, app email, forms, a CRM and automations for $35 a month would cost more as separate tools. It’s also a comfortable choice for European companies, with data kept in France and Germany." },
        { p: "For transactional email alone, it’s on the expensive side. $56 for 50,000 emails compares with about $20 at developer services, as our [Brevo vs SendGrid](/blog/brevo-vs-sendgrid) comparison shows. You can also browse the wider list of [Brevo alternatives](/blog/brevo-alternatives), or see [Brevo vs Mailchimp](/blog/brevo-vs-mailchimp) if marketing is the main job." },
      ],
    },
  ],
  faq: [
    ["Is Brevo really free?", "Yes, for 300 emails a day, with room for up to 100,000 contacts and no card. The daily limit is the catch, since a newsletter to 500 people won’t all go out on the same day."],
    ["Does Brevo charge per contact?", "It charges per email. Small plans do cap contacts, at 500 for 5,000 emails and 1,500 for 10,000, and from the larger sizes the cap is 500,000."],
    ["How do I remove the Brevo logo?", "Pay $12 a month extra on Starter ($10.80 billed yearly), or choose Standard, which doesn’t add it."],
    ["Are transactional emails included in Brevo’s plans?", "They are, on every plan, and they use the same monthly total as campaigns. If you send 8,000 newsletter emails on a 10,000 plan, 2,000 are left for receipts."],
    ["Which Brevo plan has automation?", "Standard, from $18 a month for 5,000 emails. Starter has segments and campaigns, but no multi-step automations."],
    ["Can I use Brevo with ChatGPT or Claude?", "Yes. Brevo has a hosted connection for AI assistants that works with contacts, campaigns and the CRM, listed from Starter. Its key can change the whole account, so share it carefully."],
  ],
  close: [
    "Start with two numbers on a scrap of paper: how many people you write to, and how often. Then find your row in the table above. You’ll probably know within a minute whether paying by emails or by contacts suits you.",
    "If Brevo is still your answer, the free plan is a pleasant way to learn it before a card is involved. Happy sending.",
  ],
};
