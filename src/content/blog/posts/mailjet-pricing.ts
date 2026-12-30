import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailjet-pricing",
  keyword: "mailjet pricing",
  title: "Mailjet pricing in 2027: plans, limits and cheaper options",
  description: "Mailjet has 6,000 free emails a month and paid plans from about $9. See the monthly and yearly prices, overage rates, three bills and four options.",
  category: "Pricing",
  intro: [
    "Two people can look up Mailjet’s price on the same day and come back with different numbers. One saw the yearly rate, the other the monthly one. On top of that, Premium prices changed in September 2026, so plenty of older articles are now wrong.",
    "Cleared of that confusion, Mailjet is reasonably priced for what it is: one account for newsletters and app email, with an editor that several people can use together. It’s cheap at the start and gets less so as volume rises.",
    "This guide sticks to figures from Mailjet’s own pages, points out the one place where those pages disagree, and works out three bills in full. Then it looks at four services that may suit your budget better.",
  ],
  before: [
    {
      id: "mailjet-cost",
      title: "How much does Mailjet cost?",
      blocks: [
        { p: "The free plan gives you 6,000 emails a month at 200 a day. After that, expect **about $9 a month for 8,000 emails**, **$19 for 15,000 without the Mailjet logo**, or **about $29 for 15,000 with automations**. Paying yearly is 10% less." },
        {
          table: {
            head: ["Plan", "Monthly", "Billed yearly", "Emails", "Contacts", "Main additions"],
            rows: [
              ["Free", "$0", "$0", "6,000, up to 200 a day", "1,000", "Editor, forms, API, SMTP, webhooks"],
              ["Starter", "About $9", "$8.10", "8,000", "2,000", "No daily limit, brand kit"],
              ["Essential", "$19", "$17.10", "15,000", "Unlimited", "No logo, segments, AI writing"],
              ["Premium", "About $29", "$26.10", "15,000", "Unlimited", "Automations, landing pages, team tools"],
              ["Custom", "Quote", "Quote", "Agreed with sales", "Agreed with sales", "Account manager, delivery help"],
            ],
          },
        },
        { p: "Larger Premium sizes, paid monthly, are $59 for 50,000 emails, $112 for 100,000, $265 for 250,000 and $499 for 500,000. For Essential at 50,000, Mailjet’s own pages don’t agree and show somewhere between $40 and $42. Check the figure at sign-up before you plan around it." },
      ],
    },
    {
      id: "picking-a-plan",
      title: "Picking between the plans",
      blocks: [
        {
          list: [
            "**Free** is among the most generous around by volume. The daily cap is what limits it: a newsletter to 600 people would take three days to go out.",
            "**Starter** suits a small list and one sender. Your emails still carry the Mailjet logo at this level.",
            "**Essential** is the best value for most small businesses. For $10 more than Starter you get almost twice the emails, unlimited contacts and no logo, plus 500 address checks and 500 previews.",
            "**Premium** is for teams. It’s the first plan with automations, team and account management, and priority support.",
          ],
        },
      ],
    },
    {
      id: "fees-and-limits",
      title: "Extra fees and limits",
      blocks: [
        {
          list: [
            "**Going over is billed.** Paid plans keep sending and charge per 1,000 extra: $1.52 at the 50,000 size, $1.39 on Premium at 100,000, $1.25 at 250,000 and $1.20 at 500,000.",
            "**Unused emails expire.** A slow month doesn’t help the next one.",
            "**Some features wait for volume as well as a plan.** Receiving email needs Premium at 50,000 or more. Phone and chat support start at the 50,000 size. A dedicated IP needs Premium at 100,000, and you have to ask for it.",
            "**New accounts start slowly.** You can be held to 10 emails an hour in test mode, and paying doesn’t lift it. Mailjet checks your details first and may want to see a week of good sending.",
            "**App email content isn’t kept long.** The raw content of transactional messages is stored for 48 hours at most. Statistics last 90 days on Free and 13 months on paid plans.",
          ],
        },
      ],
    },
  ],
  listTitle: "Other options to price against Mailjet",
  listIntro: "Mailjet does two jobs, so the right alternative depends on which one you use. The first review covers both jobs, and the rest lean toward one or the other. Prices are monthly and were checked in December 2026.",
  items: [
    {
      tool: "brevo",
      best: "The same two jobs, with more ways to reach people",
      like: "300 free emails a day, with room for 100,000 contacts",
      body: [
        "Brevo and Mailjet overlap more than any other pair here. Each sends newsletters and app email from one monthly allowance, and each keeps its data in Europe.",
        "Brevo is cheaper in a few places. Its Starter plan is $56 for 50,000 emails against $59 for Mailjet Premium, and $82 for 100,000 against $112. You’d be giving up automations at that price, though, and there’s a fee of $12 a month to take the Brevo logo off. With the logo removed, 50,000 emails cost $68.",
        "If you compare plans that both include automation, Mailjet wins. Premium at 50,000 is $59, and Brevo Standard is $97. For the smallest accounts Brevo Standard starts at $18 for 5,000 emails, a lower first step than Mailjet’s $29 if you send very little.",
        "Free plans are close. Brevo allows 300 emails a day to Mailjet’s 200, and stores up to 100,000 contacts to Mailjet’s 1,000. For a big list that hears from you rarely, that contact limit is the detail that decides it.",
      ],
      features: [
        ["300 emails a day, 100,000 contacts", "Free"],
        ["App email by API or SMTP", "Free"],
        ["Segments and sign-up forms", "Starter, from $9 a month"],
        ["Automations, no logo", "Standard, from $18 a month"],
        ["WhatsApp and push", "Professional, from $499 a month"],
        ["Dedicated IP included", "Enterprise, from $2,499 a month"],
      ],
      good: ["$30 a month less than Premium at 100,000 emails, without automations", "Far more contacts on the free plan", "A sales CRM and other channels in the same account"],
      improve: ["Automation costs more than on Mailjet from 10,000 emails up", "The logo fee applies to Starter at every size", "Only one user on Starter"],
      pick: "you have a long contact list, send without automations or want WhatsApp and a CRM nearby.",
      skip: "you want automations at 50,000 emails. Mailjet Premium costs $38 a month less.",
      wrap: "Worth a careful side-by-side, because either can win depending on one feature.",
    },
    {
      tool: "agentsendly",
      best: "Product teams paying for marketing tools they don’t open",
      like: "App emails with a visual editor, at a lower price",
      body: [
        "Many developers end up on Mailjet for its API and ignore the rest. If that’s you, AgentSendly is closer to what you use: templates in a visual editor, sends by API or SMTP, and a clear record of each email.",
        "Compared with Premium, it’s $39 against $59 at 50,000 emails and $59 against $112 at 100,000. For Essential at 50,000 the difference all but disappears, since Mailjet’s pages show $40 to $42. At 10,000 emails it’s $15 against $19.",
        "For a developer, a few details are better. Webhooks are signed, which Mailjet’s aren’t. Customer replies can reach your app from the first plan, where Mailjet asks for Premium at 50,000. And you can keep looking up an email by address after Mailjet’s 48-hour content window would have closed.",
        "For a marketing team it’s a step down. Campaigns, lists and segments are included from $15, but there are no automations, sign-up forms or landing pages, and no several-people-at-once editing is offered. Data location is another difference, as Mailjet hosts in the EU as standard.",
      ],
      features: [
        ["Visual editor with `{{variables}}`", "Free"],
        ["API, SMTP and MCP server that can send", "Free"],
        ["Replies as webhooks", "Free"],
        ["Signed delivery webhooks", "Free"],
        ["Campaigns to lists and segments", "10k plan, $15 a month"],
        ["50,000 emails", "$39 a month"],
      ],
      good: ["$20 to $53 a month under Premium", "Receives replies without a large plan", "Unlimited teammates included"],
      improve: ["A free plan sixty times smaller than Mailjet’s", "No automations or forms", "Less established, with no published certificates"],
      pick: "you send app emails and a plain newsletter, and nobody on the team uses Mailjet’s automations.",
      skip: "you design campaigns as a group or need EU hosting. Mailjet or Brevo will suit you more.",
      wrap: "A trimmer bill for teams whose email mostly comes from their product.",
    },
    {
      tool: "mailerlite",
      best: "Newsletters with a small, loyal audience",
      like: "Unlimited sending from $25 a month",
      body: [
        "MailerLite is a newsletter and automation tool, priced by the number of people on your list. That makes it a good comparison if you came to Mailjet for campaigns.",
        "Take 1,000 subscribers. Comfort is $19 a month, the same as Mailjet Essential, and it includes up to 50 automations, which Mailjet saves for Premium at about $29. If you write daily, Power gives those 1,000 people unlimited emails for $39 under a fair use policy.",
        "With a bigger list the advantage switches sides. 10,000 subscribers cost $89 on Comfort. Mailjet charges for emails and not contacts, so two newsletters a month to the same 10,000 people are 20,000 emails, which the 50,000 size on Premium covers for $59.",
        "The large gap is app email. MailerLite has none and points you to MailerSend, its sister product, which starts at $7 a month. Add the two before deciding. The free plan is also modest, at 250 subscribers and 2,500 emails, less than half of what Mailjet gives away.",
      ],
      features: [
        ["Newsletters, forms and 3 automations", "Free"],
        ["Landing pages", "Free, 2 included"],
        ["50 automations and no logo", "Comfort, from $12 a month"],
        ["Email support", "Comfort, from $12 a month"],
        ["Unlimited sends and users", "Power, from $25 a month"],
      ],
      good: ["Automations at a lower price for small lists", "Good for writers who send often", "Clear limits on each plan"],
      improve: ["No receipts or password resets", "Price grows with every subscriber", "Passing your tier moves you up without asking"],
      pick: "you have up to about 2,000 readers, write often and want automated welcome emails.",
      skip: "your app sends email too, or your list is large and rarely used. Mailjet is cheaper in both cases.",
      wrap: "A better price than Premium for small lists, and only for newsletters.",
    },
    {
      tool: "resend",
      best: "Developers who only need the API",
      like: "A third of Premium’s price at 50,000 emails",
      body: [
        "If you’re using Mailjet purely to send from code, Resend is the saving to look at first. Its Pro plan is $20 for 50,000 emails and $35 for 100,000. Mailjet Premium charges $59 and $112, and even Essential is about twice Resend’s price at 50,000.",
        "Records last longer for individual emails, with 30 days of data against 48 hours of raw content. Webhooks are signed. Inbound email is included for free, where at Mailjet it takes a $59 plan.",
        "Mailjet keeps two real advantages. Its data centers are in Europe, while Resend stores account data in the US. And people who don’t code can work in its editor, with several of them in the same email at once. Resend expects templates to be written by developers.",
        "Newsletters are where you should be careful with the sums. Resend bills marketing separately by contacts: 5,000 cost $40 a month and 10,000 cost $80. A company sending both kinds of email to 10,000 people would pay $20 + $80 = $100, well above Premium’s $59.",
      ],
      features: [
        ["3,000 emails a month", "Free"],
        ["Inbound email", "Free"],
        ["Signed webhooks", "Free"],
        ["50,000 emails", "Pro, $20 a month"],
        ["Marketing for up to 1,000 contacts", "Free, then from $40 a month"],
        ["Slack support and dedicated IP option", "Scale, $90 a month"],
      ],
      good: ["$39 a month less than Premium at 50,000", "Lower overage, at $0.90 per 1,000", "New senders aren’t held to a few emails an hour"],
      improve: ["Combined marketing and app email can cost more", "Half of Mailjet’s free allowance", "Not a tool for non-technical editors"],
      pick: "you’re a developer sending transactional email and never open the campaign side.",
      skip: "you send newsletters to thousands of contacts. Mailjet’s single allowance will be cheaper.",
      wrap: "The clearest saving for code-first teams, and only for them.",
    },
  ],
  afterList: [
    {
      id: "bills",
      title: "Three Mailjet bills from start to finish",
      blocks: [
        { p: "**A local business with 10,000 emails a month.** Essential covers 15,000 for $19 monthly, which is $19 × 12 = **$228 a year**. Paid yearly it’s $17.10 × 12 = **$205.20**, so you keep $22.80. Starter won’t do here, since it stops at 8,000 emails." },
        { p: "**A shop on Premium at 50,000 that has a busy November.** It sends 56,000. $59 + (6 × $1.52) = $59 + $9.12 = **$68.12** for that month. Moving to the 100,000 size at $112 would only pay off past about 84,900 emails, since $53 ÷ $1.52 = 34.9 thousand extra." },
        { p: "**A travel company sending 120,000 emails on Premium.** The 100,000 size plus extras is $112 + (20 × $1.39) = $112 + $27.80 = **$139.80**. The next size, 250,000, is $265, so extras remain cheaper up to about 210,000 emails ($153 ÷ $1.39 = 110 thousand)." },
      ],
    },
    {
      id: "how-it-compares",
      title: "How Mailjet compares by volume",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Mailjet", "Brevo Starter", "AgentSendly", "Resend (app email only)"],
            rows: [
              ["10,000", "$19 on Essential", "$17", "$15", "$20"],
              ["50,000", "$59 on Premium", "$56", "$39", "$20"],
              ["100,000", "$112 on Premium", "$82", "$59", "$35"],
              ["Newsletters in the same allowance", "Yes", "Yes", "Yes", "No, billed by contacts"],
              ["Automations at these prices", "Yes on Premium, no on Essential", "No", "No", "10,000 runs included"],
            ],
          },
        },
        { p: "MailerLite isn’t in the table because it charges by subscriber. For 1,000 people it’s $19 a month, and for 10,000 it’s $89." },
      ],
    },
    {
      id: "cut-the-cost",
      title: "How to cut the cost of Mailjet",
      blocks: [
        {
          list: [
            "**Drop to Essential if you don’t automate.** At 15,000 emails that’s $10 a month back. At larger sizes, confirm Essential’s price first.",
            "**Spread free newsletters over several days.** With 200 emails a day, a list of 800 can go out from Monday to Thursday at no cost.",
            "**Verify your account early.** The hourly limit on new accounts can’t be bought away, so finishing the checks before launch saves a paid month of waiting.",
            "**Wait before paying yearly.** The 10% is welcome once your volume is steady. In a growth phase, monthly billing lets you change size without regret.",
            "**Link to large files.** Keeping attachments out of campaigns keeps messages light, and readers on phones will be glad.",
          ],
        },
      ],
    },
    {
      id: "is-it-worth-paying",
      title: "Is Mailjet worth paying for?",
      blocks: [
        { p: "Essential at $19 is a strong plan for a small business that wants tidy newsletters and a few app emails from one place. Premium earns its price if colleagues edit together or automations bring customers back." },
        { p: "It’s a weaker choice when your email comes only from code, or when you need to receive messages on a small plan. You’ll find more names in our guide to [Mailjet alternatives](/blog/mailjet-alternatives). Readers in Europe may also like the [European email providers](/blog/european-email-service-provider) guide, and teams who write together can compare [collaborative email editors](/blog/collaborative-email-editor)." },
      ],
    },
  ],
  faq: [
    ["Is Mailjet free forever?", "The free plan has 6,000 emails a month, up to 200 a day and 1,000 contacts, with no card needed. Online support on it covers the first month only."],
    ["Did Mailjet’s prices change?", "Yes. The Premium prices in this guide took effect on September 9, 2026: $59 for 50,000 emails, $112 for 100,000, $265 for 250,000 and $499 for 500,000, paid monthly."],
    ["Which Mailjet plan removes the logo?", "Essential, at $19 a month or $17.10 billed yearly. Free and Starter both show it."],
    ["Does Mailjet charge for contacts?", "It charges for emails. The two smallest plans have contact limits, 1,000 on Free and 2,000 on Starter, and from Essential they’re unlimited."],
    ["Is Mailjet cheaper than Mailgun?", "They have the same owner and different purposes. Mailgun is $15 for 10,000 emails and $35 for 50,000, so it’s cheaper than Mailjet Premium for app email. Mailjet’s price includes newsletters and a shared editor."],
  ],
  close: [
    "Open your Mailjet account and look at which parts you used in the last 30 days. If automations and shared editing are on the list, you’re getting what you pay for. If not, there’s probably a plan or a service with your name on it for less.",
    "Take the free plans for a walk before you decide. An hour of trying them will tell you more than another evening of price tables, and it’s kinder on the eyes.",
  ],
};
