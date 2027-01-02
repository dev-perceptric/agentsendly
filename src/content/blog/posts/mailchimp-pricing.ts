import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailchimp-pricing",
  keyword: "mailchimp pricing",
  title: "Mailchimp pricing in 2027: plans, limits and cheaper options",
  description: "What Mailchimp costs at every common list size, which contacts it bills you for, the charges people miss, and three worked examples with the sums.",
  category: "Pricing",
  intro: [
    "“From $13 a month” is true, and it’s also the price for 500 contacts on the plan with the shortest automations. By the time you have 5,000 contacts and want a welcome series that branches, the same company is asking for $100.",
    "Nothing about that is hidden, but it takes several pages of Mailchimp’s site to piece together, and one important number, the cost of going over your limit, only appears once you have an account.",
    "This guide puts it in one place: each plan with its real limits, who counts as a contact, the extras that surprise people, and three examples worked out in full. Four cheaper options follow, in case the total isn’t one you like.",
  ],
  before: [
    {
      id: "real-cost",
      title: "What Mailchimp really costs",
      blocks: [
        { p: "For most small businesses the honest answer is $20 to $135 a month. That’s Standard, the plan with proper automation, between 500 and 10,000 contacts. Essentials runs from $13 to $110 over the same range and suits people who mainly send newsletters." },
        {
          table: {
            head: ["Contacts", "Essentials", "Standard", "Premium"],
            rows: [
              ["Up to 500", "$13", "$20", "$350"],
              ["501 to 1,500", "$26.50", "$45", "$350"],
              ["1,501 to 2,500", "$45", "$60", "$350"],
              ["2,501 to 5,000", "$75", "$100", "$350"],
              ["5,001 to 10,000", "$110", "$135", "$350"],
              ["40,001 to 50,000", "$385", "$450", "$815"],
            ],
          },
        },
        { p: "These are month-to-month prices in US dollars, read in December 2026. Notice the first step: contact number 501 takes Essentials from $13 to $26.50, which is just over double. If you’re near a line like that, a quick clean-up is worth real money." },
        {
          table: {
            head: ["Limit", "Free", "Essentials", "Standard", "Premium"],
            rows: [
              ["Emails a month", "500, and 250 a day", "10 per contact", "12 per contact", "15 per contact"],
              ["Users", "1", "3", "5", "Unlimited"],
              ["Audiences", "1", "3", "5", "Unlimited"],
              ["Automation", "None", "Up to 4 steps", "Branching, 200 flows", "Branching"],
              ["Support", "Email, first 30 days", "24/7 chat and email", "24/7 chat and email", "Adds phone"],
            ],
          },
        },
        { p: "The email allowance is based on your tier’s limit, so 5,000 contacts on Essentials means 50,000 emails even if you only have 3,000 people today." },
      ],
    },
    {
      id: "each-plan",
      title: "Who each plan is for",
      blocks: [
        {
          list: [
            "**Free** is for trying the editor, or for a very small group. 250 contacts, 500 emails a month, and no scheduling or automation. If you pass a limit, sending pauses until you upgrade or remove people.",
            "**Essentials** is for a regular newsletter. You get scheduling, A/B tests, no Mailchimp branding and round-the-clock help. It ends at 50,000 contacts.",
            "**Standard** is for businesses that want email to work in the background. Branching flows, AI features, predictive segments and your own coded templates begin here. It ends at 100,000 contacts.",
            "**Premium** is for large teams. It costs at least $350 whatever your size, and it’s where phone support, single sign-on and unlimited users are. Above 250,000 contacts the price is custom.",
            "**Pay As You Go** is for people who send a few times a year. You buy credits, one per email per person, starting with 5,000. They expire after 12 months, and their price wasn’t shown on the public pages.",
          ],
        },
        { p: "Essentials and Standard both have a 14-day trial, and you’ll need a card for it." },
      ],
    },
    {
      id: "surprises",
      title: "Charges and limits that surprise people",
      blocks: [
        {
          list: [
            "**Unsubscribed people count.** So do contacts who never subscribed, such as shoppers brought in from your store. Archived, cleaned and deleted contacts don’t.",
            "**The month’s peak is what you pay for.** Importing 2,000 people by mistake and deleting them an hour later can still raise that month’s bill.",
            "**Going over adds blocks.** On paid plans sending continues, and extra contact blocks appear on the bill. Sending too many emails triggers them as well. On Standard a block is 1,000 contacts and 12,000 emails. The price is visible only in your account, so look it up before a big month.",
            "**Transactional email is another product.** Receipts and password resets need Standard or Premium plus blocks of 25,000 emails at $20 each. Unused blocks expire monthly, and a dedicated IP is $29.95 more.",
            "**Texts are an add-on.** They’re available from Essentials. Credit prices weren’t listed publicly.",
            "**The introductory discount ends.** From the 5,001 to 10,000 range up, new plans get 15% off for 12 months. Plan for the full price in year two.",
          ],
        },
        { p: "One point is unclear even in Mailchimp’s own help. A page there says transactional emails count toward your monthly limit, while the add-on sells separate blocks. If you’ll use both heavily, ask support how they interact and keep the answer." },
      ],
    },
  ],
  listTitle: "Four cheaper or simpler options than Mailchimp",
  listIntro: "Each of these charges in a different way, so one of them may cost far less for your habits and another barely less at all. Prices were checked in December 2026.",
  items: [
    {
      tool: "mailerlite",
      best: "The same kind of newsletter, a third cheaper at 5,000 people",
      like: "Unsubscribed people never appear on the bill",
      body: [
        "MailerLite is the easiest like-for-like comparison. Newsletters, forms, landing pages and automations are all here, and the price also follows your list. The difference is what counts as your list, since only subscribers who were active in the month are billed.",
        "Set its Comfort plan against Essentials. 500 subscribers cost $12 against $13, 1,000 cost $19 against $26.50, 5,000 cost $49 against $75 and 10,000 cost $89 against $110. Over a year at 5,000 that’s $312 saved, before you count anyone who has unsubscribed.",
        "Automation makes the gap wider. Comfort includes 50 automations, while Essentials has flows of 4 steps. If you need several triggers and unlimited emails, compare Power with Mailchimp Standard: $69 against $100 at 5,000.",
        "There are costs to know about. Passing your tier moves you up automatically. Live chat is mainly for Power, whereas Mailchimp offers it from $13. And receipts need MailerSend, a separate product, so a shop should price both together. Yearly billing takes off 10%, and nonprofits save 30%.",
      ],
      features: [
        ["250 subscribers and 2,500 emails", "Free"],
        ["Three automations", "Free"],
        ["50 automations, three seats, no logo", "Comfort, $12 a month"],
        ["10 emails per subscriber each month", "Comfort, $12 a month"],
        ["Unlimited emails, seats and automations", "Power, $25 a month"],
      ],
      good: ["Lower at every list size compared here", "Automation without moving to a middle plan", "A nonprofit discount twice the size of Mailchimp’s"],
      improve: ["It moves you up a tier without asking", "Deleted people count until the next billing date", "Fewer connections to other software"],
      pick: "you like how Mailchimp works and would mainly like it to cost less.",
      skip: "you need chat support at any hour on a small plan. Mailchimp Essentials is better there.",
      wrap: "For a typical newsletter of a few thousand people, this is the simplest way to save.",
    },
    {
      tool: "brevo",
      best: "Big lists, few emails, and receipts included",
      like: "Transactional email costs nothing extra",
      body: [
        "Brevo changes the unit. You buy a number of emails, and campaigns and receipts both use it. How many people you store matters only on the three smallest tiers, which stop at 500, 1,500 and 2,500 contacts.",
        "It’s at its best where Mailchimp is at its most expensive. Take 10,000 contacts who get five emails a month. Mailchimp Standard is $135. Brevo Standard is $97 for the same 50,000 emails with automation, and Starter is $56 without it.",
        "If you also use Mailchimp’s transactional add-on, the saving is larger. Standard plus one block starts at $40 for a list under 500 people. Brevo’s Standard starts at $18 for 5,000 emails of any kind, and its free plan includes the API with 300 emails a day.",
        "The advantage fades as you write more. At 100,000 emails a month Brevo Standard is $139, slightly above Mailchimp’s $135 for 10,000 contacts. Remember the logo too, which costs $12 a month to remove on Starter, and the team limit of three users before a $499 plan.",
      ],
      features: [
        ["300 emails a day, API and SMTP", "Free"],
        ["Newsletters, forms and segments", "Starter, $9 a month"],
        ["Automation, A/B tests and no logo", "Standard, $18 a month"],
        ["Phone support and 10 users", "Professional, $499 a month"],
      ],
      good: ["Unsubscribed and silent contacts don’t raise the price", "No second product for order emails", "Extra credits never expire"],
      improve: ["Frequent senders lose the saving", "Contact caps catch small plans with long lists", "Credit pack prices aren’t published"],
      pick: "you have over 2,500 contacts, write to them weekly or less, and send receipts too.",
      skip: "you send every other day. A plan priced by list size, like MailerLite’s, will treat you better.",
      wrap: "Work out your emails per contact, and if it’s five or fewer, Brevo will likely be the cheaper bill.",
    },
    {
      tool: "emailoctopus",
      best: "The lowest price for newsletters alone",
      like: "$44.50 where Mailchimp Essentials asks $110",
      body: [
        "EmailOctopus sells one thing, a simple newsletter service, and prices it accordingly. If your Mailchimp account is mostly campaigns with a sign-up form, you’d keep nearly everything you use.",
        "The figures are hard to argue with. Pro costs $13.50 at 1,000 subscribers, $31.50 at 5,000 and $44.50 at 10,000, compared with $26.50, $75 and $110. At 10,000 people that’s $786 a year. Below 2,500 subscribers it may cost nothing, since the free plan includes 10,000 emails a month.",
        "Sending limits are about the same as Essentials, at 10,000, 50,000 and 100,000 emails for those three sizes. Unlimited users are included on Pro, which would mean Premium’s $350 at Mailchimp.",
        "You’re paying less for less. Automation is light, reports on Free last 30 days, there are no texts and no transactional email, and no round-the-clock chat like Mailchimp’s is listed. Clean up your lists before you import, because a person on two of them is billed twice.",
      ],
      features: [
        ["2,500 subscribers and 10,000 emails a month", "Free"],
        ["Three automations, one form", "Free"],
        ["Unlimited users, forms and pages", "Pro, $10 a month"],
        ["No branding and permanent reports", "Pro, $10 a month"],
        ["Sending through your own Amazon SES", "Connect, from $9 a month"],
      ],
      good: ["Well under half of Essentials from 5,000 people up", "Many small lists never need to pay", "Users aren’t counted on Pro"],
      improve: ["Duplicates across lists add to the price", "Little for shops or complex automation", "Receipts must come from somewhere else"],
      pick: "you send a newsletter, care about the cost and don’t need much else.",
      skip: "you use Mailchimp’s store data, texts or branching flows. You’d miss them within a week.",
      wrap: "If the newsletter is the whole job, it’s the biggest saving on this page.",
    },
    {
      tool: "agentsendly",
      best: "Replacing the transactional add-on, with room for updates",
      like: "$15 where Mailchimp’s cheapest setup for receipts is $40",
      body: [
        "AgentSendly is for email sent by apps and AI agents, so it lines up with one part of a Mailchimp bill: Standard plus transactional blocks. If you pay for Standard mainly because the add-on requires it, this is the comparison to make.",
        "For 10,000 receipts a month, Mailchimp needs Standard at $20 and one block at $20. Here it’s $15. For 50,000, it’s $20 plus two blocks, so $60, against $39. For 100,000, four blocks bring Mailchimp to $100, against $59. Contacts and simple campaigns are included from the $15 plan and use the same emails.",
        "The bill has a ceiling. Sending stops when you reach your limit, until you upgrade or the month ends, and nothing extra is charged. Some people will prefer that to a surprise. Others can’t risk a stopped receipt, so leave headroom when you choose a plan.",
        "It won’t replace Mailchimp’s marketing side. You’d keep email automations on a paid plan, and lose forms, landing pages, texts and hundreds of integrations. Free is 100 emails a month, a dedicated IP isn’t offered, and there’s no phone line.",
      ],
      features: [
        ["API, SMTP and visual editor", "Free"],
        ["Signed webhooks and email search", "Free"],
        ["Unlimited teammates, up to 20 domains", "Free"],
        ["10,000 emails, with campaigns", "10k plan, $15 a month"],
        ["50,000 emails", "50k plan, $39 a month"],
      ],
      good: ["No marketing plan needed before you can send a receipt", "The highest bill is the one on the pricing page", "Newsletter-style updates are part of the price"],
      improve: ["No forms, and simpler automations than Mailchimp’s", "Reaching the limit pauses sending", "Little track record compared with a giant"],
      pick: "you send receipts and codes from an app, plus a product update now and then.",
      skip: "you came for newsletters with sign-up forms. EmailOctopus and MailerLite are made for that.",
      wrap: "It’s a saving on one half of the bill, and you can see the plans on the [pricing page](/#pricing).",
    },
  ],
  afterList: [
    {
      id: "worked-examples",
      title: "Three worked examples",
      blocks: [
        { p: "**1. A small charity with a monthly letter.** It has 900 subscribers and 250 people who unsubscribed over the years. Mailchimp counts 900 + 250 = 1,150 contacts, so it’s in the 501 to 1,500 range. Essentials is $26.50 a month. With the 15% nonprofit discount that’s $26.50 x 0.85 = $22.53, or about $270 a year. MailerLite would count 900 people: $19 with 30% off is $13.30 a month, about $160 a year. EmailOctopus would be free." },
        { p: "**2. An online shop that sends its own receipts.** It has 3,200 subscribers, 600 shoppers who never subscribed and 900 who left, so 3,200 + 600 + 900 = 4,700 contacts. Standard costs $100. It also sends 30,000 receipts and shipping emails, which takes two blocks of 25,000 at $20 each. The total is $100 + $40 = $140 a month, or $1,680 a year. With four campaigns a month to subscribers (12,800 emails) plus the receipts, Brevo would see 42,800 emails and charge $97 on its 50,000 Standard tier." },
        { p: "**3. A newsletter that goes out three times a week.** It has 8,200 contacts and sends 13 issues a month, so 8,200 x 13 = 106,600 emails. Essentials allows 100,000 at this size, which is too few. Standard allows 120,000 and costs $135, or $114.75 with the first-year discount. Year one is $1,377 and year two is $1,620. MailerLite Power, with unlimited emails, would be $129 a month, so the saving here is small." },
        { p: "The lesson from the three is that Mailchimp is at its most expensive when you have many inactive contacts or need receipts. For a clean list that hears from you often, it’s closer to the pack than its reputation suggests." },
      ],
    },
    {
      id: "lower-the-bill",
      title: "How to lower your Mailchimp bill",
      blocks: [
        { p: "These take under an hour altogether, and the first two are where most of the money is." },
        {
          steps: [
            "**Archive everyone who can’t be emailed.** Filter for unsubscribed and non-subscribed contacts and archive them. Their history stays, and they stop counting from the next billing period.",
            "**Check how far you are from a line.** If you have 2,700 contacts, removing 200 takes Essentials from $75 to $45.",
            "**Win back or let go.** Send people who’ve been silent for six months one warm, honest email. Archive those who don’t answer. Your open rate will look better too.",
            "**Merge duplicate audiences.** The same person in two audiences is two contacts. One audience with tags does the same work.",
            "**Do your cleaning before the billing date.** The peak of the month is what’s charged, so a clean-up the day after renewal won’t show for weeks.",
            "**Question the plan itself.** If you’ve never opened the branching builder, you may not need Standard. The step down to Essentials saves $25 a month at 5,000 contacts.",
            "**Ask about the nonprofit rate.** It’s 15%, and nobody will apply it unless you ask.",
          ],
        },
      ],
    },
    {
      id: "worth-it",
      title: "Is Mailchimp worth the price?",
      blocks: [
        { p: "It is when you use its breadth. If your team relies on several integrations, runs ads and texts beside email, and asks support for help now and then, replacing Mailchimp could mean three subscriptions and more to look after. $100 a month looks different in that light." },
        { p: "It’s harder to justify when it’s a newsletter and a form. You’d be paying for a big toolbox to use one screwdriver. And if you bought Standard to be able to send receipts, a separate sender is nearly always cheaper. The guide to [Mandrill alternatives](/blog/mandrill-alternatives) covers that part of the bill." },
        { p: "For a wider look, the list of [Mailchimp alternatives](/blog/mailchimp-alternatives) reviews ten tools, including several for shops and creators that aren’t on this page." },
      ],
    },
  ],
  faq: [
    ["How much does Mailchimp cost for 1,000 contacts?", "$26.50 a month on Essentials or $45 on Standard, in the 501 to 1,500 range. Unsubscribed contacts are included in that count until you archive them."],
    ["How much is Mailchimp for 10,000 contacts?", "Essentials is $110, Standard is $135 and Premium is $350 a month. New plans at this size are offered 15% off for 12 months, which brings Standard to $114.75."],
    ["Is Mailchimp free for nonprofits?", "No, nonprofits get 15% off paid plans. A very small group could use the free plan, with 250 contacts and 500 emails a month."],
    ["What happens if I go over my Mailchimp contact limit?", "On the free plan, sending pauses. On paid plans it continues, and extra contact blocks are added to your bill. The price of a block is shown inside your account and wasn’t found on the public site."],
    ["Does Mailchimp have annual billing?", "The prices checked for this guide are month to month, and no yearly price was found. The savings listed are 15% for 12 months at larger sizes and 15% for nonprofits."],
    ["Does Mailchimp charge for deleted contacts?", "Not after the current period. Deleted and archived contacts stop counting, but the bill uses the highest total in the month, so removing people halfway through only helps the following one."],
  ],
  close: [
    "Before anything else, open your audience, filter by unsubscribed and see how many there are. It takes a minute, and it’s the quickest way to learn whether you have a pricing problem or a tidying one.",
    "If the bill still seems too high after that, you’ll be comparing other tools with a smaller, healthier list, and every price on this page will look a little better. That’s a good place to start from.",
  ],
};
