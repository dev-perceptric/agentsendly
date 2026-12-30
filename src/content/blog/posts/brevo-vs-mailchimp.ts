import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "brevo-vs-mailchimp",
  keyword: "brevo vs mailchimp",
  title: "Brevo vs Mailchimp: which one should you pick in 2027?",
  description: "Brevo vs Mailchimp compared on price at four list sizes, automation, receipts, support and team seats, with a clear pick for each kind of sender.",
  category: "Comparisons",
  intro: [
    "Take two businesses with 10,000 contacts each. One is a hotel that writes to past guests once a month. The other is a deals newsletter that goes out ten times a month. Brevo is much cheaper for the hotel. For the newsletter, the two Standard plans end up $4 apart.",
    "That’s the heart of this choice. Brevo charges for the emails you send. Mailchimp charges for the people you keep, including some who’ve asked you to stop writing. Nearly every other difference matters less than which of those matches your habits.",
    "The rest is still worth knowing, though. This comparison goes need by need through price, automation, receipts, help and team access, so you can find the two or three that matter to you and skip the others.",
  ],
  before: [
    {
      id: "quick-answer",
      title: "The quick answer",
      blocks: [
        { p: "**Pick Brevo** if you have a long list and write to it a few times a month, if your website or app needs to send receipts, or if you want your data in the EU. It’s also the better free plan for anything that sends a little every day." },
        { p: "**Pick Mailchimp** if you want help at any hour from the first paid plan, need one of its 300 or more integrations, or share the work between four or five people. Its first paid plan also removes the logo at no extra cost." },
        { p: "If you have under 500 contacts and send a simple newsletter, either will serve you well at around $9 to $20 a month. Choose the editor you like better and don’t lose sleep over it." },
      ],
    },
    {
      id: "need-by-need",
      title: "Need by need, side by side",
      blocks: [
        {
          table: {
            head: ["What you need", "Brevo", "Mailchimp"],
            rows: [
              ["What you pay for", "The emails you send, though small tiers cap contacts", "Contacts, at the month’s highest total"],
              ["Free plan", "300 emails a day, 100,000 stored contacts", "250 contacts, 500 emails a month, 250 a day"],
              ["Logo removed", "Standard, or $12 extra on Starter", "Essentials"],
              ["Branching automation", "Multi-step from Standard, $18", "From Standard, $20 (4 steps on Essentials)"],
              ["Receipts and other app email", "Every plan, from the same allowance", "Add-on to Standard or Premium, $20 a block"],
              ["Users", "1 on Starter, up to 3 on Standard, 10 on Professional", "3 on Essentials, 5 on Standard, no limit on Premium"],
              ["Support", "Email from Starter, phone from $499", "24/7 chat and email from Essentials, phone from $350"],
              ["Where data lives", "France and Germany", "Not stated in the pages checked"],
            ],
          },
        },
        { p: "Two rows deserve a second look. The user limits make Brevo tight for a team of four, because the next plan after Standard is Professional at $499. And the receipts row matters to every online shop and app, since it can add a whole second bill on Mailchimp’s side." },
      ],
    },
  ],
  listTitle: "Brevo and Mailchimp, reviewed",
  listIntro: "Prices come from each company’s own pricing pages, read in December 2026, and are month to month.",
  items: [
    {
      tool: "brevo",
      best: "Long lists, light schedules and businesses that also send receipts",
      like: "Ten thousand people can sit in your account without setting the price",
      body: [
        "Brevo, which older guides call Sendinblue, is a marketing platform that grew up beside a sending service. Newsletters, texts, WhatsApp, a sales CRM and transactional email share one account, and campaigns and receipts draw from one monthly number.",
        "That design pays off when email has more than one job. A hotel can send booking confirmations through the API, a pre-arrival note through automation and a spring offer to past guests, and see them all in one place. With Mailchimp the first of those is a separate purchase.",
        "Its price needs reading with care at the small end. The 5,000-email tier allows 500 contacts, 10,000 allows 1,500 and 15,000 allows 2,500, so a long list pushes you up even if you write rarely. Past that the ceiling is 500,000 and stops mattering. If you go over your emails, one-time credit packs fill in and never expire, though their prices weren’t listed.",
        "The weak spot is the space between plans. Standard is affordable and holds three people. The next step costs $499 a month, and phone support waits there as well. A growing marketing team will feel that sooner than a shop owner will.",
      ],
      features: [
        ["API and SMTP for transactional email", "Free"],
        ["300 emails a day", "Free"],
        ["Forms, segments and email support", "Starter, $9 a month"],
        ["Automation, A/B tests, no logo", "Standard, $18 a month"],
        ["10 users, phone support, WhatsApp", "Professional, $499 a month"],
        ["Dedicated IP and single sign-on", "Enterprise, $2,499 a month"],
      ],
      good: ["Receipts and campaigns share an allowance on every plan", "ISO 27001 and EU hosting as standard", "Transactional logs can stay for as long as 24 months", "Code libraries in eight languages"],
      improve: ["The free daily limit breaks up a newsletter", "Hiding the logo on Starter costs more than the first tier itself", "Nothing between three users and a $499 plan"],
      pick: "you write to a big list now and then, or your website sends as much email as your marketing does.",
      skip: "you need four people logged in or help on a Sunday. Mailchimp gives you both for much less than Professional.",
      wrap: "Brevo is the better engine for mixed email, and its price is kindest to people who send thoughtfully.",
    },
    {
      tool: "mailchimp",
      best: "Teams that want help, connections and a familiar home",
      like: "Someone is there to answer at midnight on the $13 plan",
      body: [
        "Mailchimp belongs to Intuit, the company behind QuickBooks, and it’s the tool that taught a generation of small businesses to send newsletters. Forms, landing pages, ads, texts and reports are all here, and there’s hardly a shop, form or payment tool it can’t connect to.",
        "Its plans suit people working together. Essentials has three users and Standard five, and both come with help by chat and email around the clock. When a campaign goes wrong at ten in the evening, that’s worth more than any feature on the list.",
        "Standard is where it becomes a proper automation tool, with branching, up to 200 flows, predictive segments and send time suggestions. Essentials holds flows to 4 steps, which is enough for a welcome and too short for much else.",
        "The bill asks for regular attention. Unsubscribed and never-subscribed people count until you archive them, the month’s peak is what you pay for, and going over adds contact blocks whose price you can only see inside your account. Setting a monthly reminder to archive is dull and will probably save you a tier.",
      ],
      features: [
        ["Newsletters to 250 contacts", "Free"],
        ["Scheduling, A/B tests, no branding", "Essentials, $13 a month"],
        ["Text messages as an add-on", "Essentials, $13 a month"],
        ["Branching flows and AI features", "Standard, $20 a month"],
        ["Transactional email", "Add-on to Standard, $20 a block"],
        ["Phone support and single sign-on", "Premium, $350 a month"],
      ],
      good: ["Help day and night from the first paid plan", "Room for three to five people at modest prices", "A credit option for those who send a few times a year", "Sending carries on when you outgrow a paid plan"],
      improve: ["People who left still cost money until archived", "No automation or scheduling on Free", "Extra charges aren’t shown publicly"],
      pick: "you share the work, value quick answers, and keep a tidy list that you write to often.",
      skip: "you need to send receipts or keep a very large, quiet list. Brevo does both for less.",
      wrap: "Mailchimp costs more in many cases and gives a busy team fewer reasons to get stuck.",
    },
  ],
  afterList: [
    {
      id: "price-at-four-sizes",
      title: "What you’d pay at four sizes",
      blocks: [
        { p: "Each row takes a list and a rhythm, then finds the plan you’d need. The first price in each cell is the entry plan, and the second is Standard, where both tools have proper automation." },
        {
          table: {
            head: ["List and rhythm", "Emails a month", "Brevo Starter / Standard", "Mailchimp Essentials / Standard"],
            rows: [
              ["1,000 people, 4 emails each", "4,000", "$17 / $35", "$26.50 / $45"],
              ["10,000 people, 5 emails each", "50,000", "$56 / $97", "$110 / $135"],
              ["10,000 people, 10 emails each", "100,000", "$82 / $139", "$110 / $135"],
              ["50,000 people, 10 emails each", "500,000", "Not confirmed / $429", "$385 / $450"],
            ],
          },
        },
        { p: "In the first row, 4,000 emails would fit Brevo’s smallest tier, but 1,000 contacts wouldn’t, so you’d take the 10,000-email one. In the third row the Standard plans are $4 apart. That’s the point where writing often has used up Brevo’s advantage." },
        { p: "Two extras can tip a close result. Removing Brevo’s logo on Starter adds $12, which turns $17 into $29 in the first row, above Mailchimp’s $26.50. And if a quarter of your Mailchimp contacts have unsubscribed, your 10,000 readers would be more than 13,000 contacts, a larger tier than the one shown." },
      ],
    },
    {
      id: "receipts-and-automation",
      title: "Receipts, automation and texts",
      blocks: [
        { p: "**Receipts and app email.** This is Brevo’s clearest win. 50,000 transactional emails cost $56 a month on Starter with nothing else to buy. On Mailchimp you’d need Standard at $20 and two blocks of 25,000 at $20 each, so $60 before you’ve grown your marketing list at all. The totals are close, but Mailchimp’s blocks expire each month, and small senders pay at least $40 for what Brevo does free at low volume." },
        { p: "**Automation.** Mailchimp Standard is a little more polished for marketers, with predictive segments and send time suggestions at $20. Brevo’s AI segments belong to Professional. For a welcome series, a cart reminder and a win-back, both Standard plans have what you need." },
        { p: "**Texts.** Both offer them. Mailchimp sells them as an add-on from Essentials and doesn’t publish credit prices. Brevo also sells texts by volume, and WhatsApp campaigns are kept for Professional. Ask both for the rate in the countries you’d write to, since it varies widely." },
      ],
    },
    {
      id: "daily-use",
      title: "Living with each one",
      blocks: [
        { p: "Mailchimp feels like a marketing studio. It nudges you toward campaigns, suggests content and shows what worked. If marketing is one of six things you do, that guidance is welcome. The cost is a busier screen, because there’s so much in the account." },
        { p: "Brevo feels more like a control room. Deals, conversations, campaigns and transactional logs each have their own area. It takes a day to learn where things are, and then it’s handy to see a customer’s receipt and their newsletter history in one account." },
        {
          list: [
            "**For a developer,** Brevo is easier to work with, with one API for everything and up to 1,000 emails in a request. One caution: its webhooks stop retrying after a server error, so save events carefully.",
            "**For an assistant that uses AI,** Brevo has a hosted MCP server from Starter for contacts and campaigns, and its key can change the whole account. Mailchimp has one for its transactional product.",
            "**For a volunteer or a new colleague,** Mailchimp has the edge, because so many people have used it before.",
          ],
        },
      ],
    },
    {
      id: "switching-between",
      title: "How to switch between Brevo and Mailchimp",
      blocks: [
        { p: "These steps work in both directions. The first two are different for each, so read them with your own direction in mind." },
        {
          steps: [
            "**Work out your new tier.** Moving to Brevo, count last month’s emails, receipts included, and check the contact cap. Moving to Mailchimp, count only the people you’ll import, and leave unsubscribed ones out of the paid list.",
            "**Export contacts by status.** Mailchimp gives you separate files for subscribed, unsubscribed and cleaned. In Brevo, export blocked contacts as well as active ones.",
            "**Block before you import.** Load everyone who opted out as unsubscribed or blocked. In Mailchimp, archive them afterward so they don’t count.",
            "**Turn audiences into lists or tags.** Mailchimp’s separate audiences become lists in Brevo. Going the other way, put everyone in one audience with tags, since each plan limits how many you can have.",
            "**Verify your domain.** Add the new tool’s DKIM record next to the old one, so both can send while you move.",
            "**Rebuild the emails and automations.** The HTML will mostly carry over, and the merge tags won’t. Check first names and the unsubscribe link in a test.",
            "**Deal with receipts by themselves.** If your site sends through Brevo’s SMTP, set up the replacement and place a test order before you close anything.",
          ],
        },
        { p: "If your receipts are the main reason you’re weighing this up, a service made for them may be simpler than either. [AgentSendly](/signup) and the others in the guide to [transactional email services](/blog/best-transactional-email-services) are worth a look for that half of the job." },
      ],
    },
  ],
  faq: [
    ["Is Brevo cheaper than Mailchimp?", "Often, yes. At 10,000 contacts and 50,000 emails a month, Brevo Starter is $56 and Mailchimp Essentials is $110. If you send ten emails a month to each person, the Standard plans cost nearly the same, at $139 and $135."],
    ["Which has the better free plan, Brevo or Mailchimp?", "Brevo’s is larger, with 300 emails a day and 100,000 stored contacts. Mailchimp’s allows 250 contacts and 500 emails a month. For a single newsletter to 250 people, though, Mailchimp can deliver it in one day and so can Brevo."],
    ["Does Brevo charge for unsubscribed contacts?", "Its price follows emails sent, so unsubscribed people don’t add to it directly. Small tiers do have a contact cap. Mailchimp counts unsubscribed contacts until you archive them."],
    ["Is Brevo or Mailchimp better for a small online shop?", "Brevo, if you want order emails and marketing together at a low price. Mailchimp, if you’d like more guidance and help at odd hours. Shops that depend on cart and product emails may prefer a store tool such as Omnisend."],
    ["Can both tools be used for GDPR-compliant marketing?", "Both can be part of it, and the rules apply to how you collect consent and handle data. Brevo hosts data in France and Germany, which some companies prefer. This isn’t legal advice, so please check your own case."],
    ["Can I try both without a card?", "Brevo’s free plan needs no card. Mailchimp has a free plan as well, and its 14-day trial of Essentials or Standard asks for one, so set a reminder if you start it."],
  ],
  close: [
    "To settle it, find two numbers: the emails you sent last month and the people you’d keep on the list. Divide one by the other. Around ten or more points to Mailchimp or a draw, and five or fewer points clearly to Brevo.",
    "If neither feels right after that, the guides to [Brevo alternatives](/blog/brevo-alternatives) and [Mailchimp alternatives](/blog/mailchimp-alternatives) cover eleven others between them. Both of these are good tools, so whichever you choose, your next email will be in capable hands.",
  ],
};
