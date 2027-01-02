import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "smtp2go-pricing",
  keyword: "smtp2go pricing",
  title: "SMTP2GO pricing in 2027: plans, limits and cheaper options",
  description: "SMTP2GO costs $15 a month for 10,000 emails and $30 for 50,000, with phone support. See overage rates, three worked bills and four other options.",
  category: "Pricing",
  intro: [
    "The scanner in the hallway needs to email a PDF. So does the accounting program, the alarm system and a website somebody built in 2016. SMTP2GO is popular with the people who look after that sort of list, and its pricing is shaped for them.",
    "It’s refreshingly short: a free plan, a Starter plan in two sizes, and Professional from $75. Phone support comes with every paid plan, which is rare at $15 a month.",
    "What needs a second look is the free plan’s limits, the review that slows down new paid accounts, and the wide gap between 50,000 and 100,000 emails. All three are covered here with numbers, followed by four services that cost less in the right situation.",
  ],
  before: [
    {
      id: "smtp2go-plans",
      title: "SMTP2GO plans at a glance",
      blocks: [
        { p: "You’ll pay **$15 a month for 10,000 emails**, **$30 for 50,000** or **$75 for 100,000**. Paying for a year costs ten months instead of twelve, so $30 a month becomes $300 a year, or $25 a month." },
        {
          table: {
            head: ["Plan", "Price a month", "Emails", "Reports kept", "Extra emails, per 1,000"],
            rows: [
              ["Free", "$0", "1,000, up to 200 a day", "5 days", "Not available"],
              ["Starter 10k", "$15", "10,000", "30 days", "$1.20"],
              ["Starter 50k", "$30", "50,000", "30 days", "$1"],
              ["Professional 100k", "$75", "100,000", "30 days", "$0.85"],
              ["Professional 250k", "$170", "250,000", "30 days", "$0.70"],
              ["Professional 500k", "$280", "500,000", "30 days", "$0.60"],
              ["Professional 1M", "$520", "1,000,000", "30 days", "Not listed"],
              ["Premier", "Custom", "Over 3 million", "Agreed with sales", "Agreed with sales"],
            ],
          },
        },
        { p: "Paid plans come with a 30-day refund promise, which takes some of the worry out of picking a size." },
      ],
    },
    {
      id: "choosing-a-plan",
      title: "Which plan fits which job",
      blocks: [
        {
          list: [
            "**Free** covers a single website’s contact form or a handful of office alerts. It doesn’t expire. You can verify up to 5 senders, and phone and chat help lasts for the first 14 days.",
            "**Starter** is where most small businesses belong. It has round-the-clock phone, chat and ticket support, subaccounts for keeping clients or departments apart, SMS, and up to 10 webhooks (automatic messages to your app about each email).",
            "**Professional** includes a dedicated IP address plus tools that preview your emails and check them for spam signals. It’s meant for steady, larger senders.",
            "**Premier** is a custom deal for more than 3 million emails a month.",
          ],
        },
      ],
    },
    {
      id: "watch-out",
      title: "Limits that can catch you out",
      blocks: [
        {
          list: [
            "**The free plan’s 200 a day.** Anything beyond it waits until tomorrow. An urgent alert could be the one that waits.",
            "**25 emails an hour before you verify.** Free accounts stay at that speed until you’ve added the DNS records for your sender domain.",
            "**1,000 a day on new paid accounts.** SMTP2GO reviews each one once. Until it’s done, a list of 5,000 would take five days, so sign up well ahead of a big send.",
            "**Sending only.** No way to receive and parse email was found in its help pages. If your app needs replies, you’ll want a second service or a different one.",
            "**The step to 100,000.** Going from 50,000 to 100,000 emails takes the price from $30 to $75, because Professional’s dedicated IP comes with it whether you wanted one or not.",
          ],
        },
      ],
    },
  ],
  listTitle: "Cheaper options for the same emails",
  listIntro: "None of these has SMTP2GO’s phone line at $15. What they have is a lower price somewhere, or something SMTP2GO lacks. Prices were checked on each company’s site in December 2026.",
  items: [
    {
      tool: "mailersend",
      best: "Small websites that need fewer than 5,000 emails",
      like: "Half the price of Starter for a small sender",
      body: [
        "SMTP2GO has nothing to sell between 1,000 free emails and 10,000 for $15. MailerSend’s Hobby plan fits right there, with 5,000 emails for $7 a month.",
        "It speaks SMTP, so a website or program that works with SMTP2GO can usually be pointed at it by changing the server, username and password. You also get a drag-and-drop builder for the emails themselves, something SMTP2GO puts less weight on, and inbound routing if you’d like replies to reach an app.",
        "The savings fade as you grow. 10,000 emails come to $14.50 against $15, and 50,000 are $35 against $30, so SMTP2GO takes over from the middle.",
        "Hobby also has a narrower view of the past. It keeps one day of history, where SMTP2GO Starter reports on 30. Help is by email rather than phone, new accounts need approval, and there’s a limit of 1,000 API requests a day. For an office with a dozen devices and nobody to troubleshoot them, those differences would soon cost more than the $8 you saved each month.",
      ],
      features: [
        ["SMTP, API and email builder", "Free"],
        ["Inbound routing", "Free"],
        ["5,000 emails and 5 users", "Hobby, $7 a month"],
        ["Email support", "Hobby, $7 a month"],
        ["10 domains, chat support and SMS", "Starter, $35 a month"],
        ["30 days of history", "Professional, $110 a month"],
      ],
      good: ["A paid plan under $10", "Incoming messages can be passed to your app", "EU data storage, whatever you pay"],
      improve: ["One day of history on Hobby", "One domain until Starter", "No phone support listed"],
      pick: "you send between 1,000 and 5,000 emails a month from one domain and rarely need help.",
      skip: "you want to see last week’s emails or talk to someone. SMTP2GO is worth the extra $8.",
      wrap: "A neat fit for the space SMTP2GO leaves between free and $15.",
    },
    {
      tool: "agentsendly",
      best: "Apps that need designed emails and 100,000 sends",
      like: "$59 for 100,000 emails, without a dedicated IP attached",
      body: [
        "This one suits a different customer. SMTP2GO is at its best carrying mail that some other program wrote. AgentSendly is for products that want to design the email too, with a visual editor, saved templates and data fields filled in by your app.",
        "It does accept SMTP, so it can sit behind an existing site. The prices meet at $15 for 10,000 emails. SMTP2GO is cheaper at 50,000, $30 against $39. At 100,000 AgentSendly is $59 against $75, mostly because you aren’t paying for a dedicated IP.",
        "Two features fill gaps on SMTP2GO’s side. Webhooks are signed, so your app can confirm that a delivery report is real, and replies from customers can be passed to your app.",
        "In an office setting, SMTP2GO is the safer recommendation. It has people on the phone at any hour, a long list of ports for awkward networks and setup guides for many devices. AgentSendly has no phone support, and extra emails aren’t sold: at the limit, sending stops until you upgrade or the month ends. You wouldn’t want that for a building alarm.",
      ],
      features: [
        ["Visual editor and saved templates", "Free"],
        ["SMTP and REST API", "Free"],
        ["Signed webhooks", "Free"],
        ["Customer replies passed to your app", "Free"],
        ["Newsletters to lists and segments", "10k plan, $15 a month"],
        ["100,000 emails", "$59 a month"],
      ],
      good: ["$16 a month less at 100,000 emails", "Templates can be edited without a developer", "Unlimited teammates and up to 20 domains"],
      improve: ["$9 more at 50,000 emails", "Sending stops at the limit", "No phone line and no SMS"],
      pick: "you run a product with emails that customers see, and you’d like to design and send them in one place.",
      skip: "you’re connecting printers, servers and office software. SMTP2GO was made for that job.",
      wrap: "Better for apps than for offices, and priced to match at the larger size.",
    },
    {
      tool: "ses",
      best: "IT teams that already manage AWS",
      like: "10,000 emails for $1.60",
      body: [
        "Amazon SES also gives you an SMTP server to plug into programs and devices, at a fraction of the cost. 50,000 emails are $8 rather than $30, and 250,000 are 250 × $0.16 = $40 rather than $170.",
        "Even the dedicated IP is cheaper. On SES à la carte, 100,000 emails cost $10 and a standard IP $24.95, for $34.95 in all. SMTP2GO Professional is $75 for the same pair of things.",
        "Your own time fills the gap. There’s no phone number included, because AWS sells support separately. A report on last month’s bounces has to be assembled from events that you collect. Before any of it works, you’ll request to leave the sandbox, where sending is limited to 200 emails a day to verified addresses.",
        "Older devices can also be a nuisance. SMTP2GO listens on many ports and has setup guides for plenty of equipment. If a scanner can’t use modern encryption, getting it to talk to Amazon may take an afternoon and a small relay server in between.",
      ],
      features: [
        ["SMTP server and API", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights", "Essentials, $0.16 per 1,000"],
        ["Receiving email", "Add-on, $0.10 per 1,000"],
        ["Standard dedicated IP", "Add-on, $24.95 a month"],
        ["Address validation", "Add-on, $0.01 each"],
      ],
      good: ["Less than a third of the price at 50,000 emails", "A dedicated IP without buying a large plan", "Bills follow your real usage in quiet months"],
      improve: ["No included support by phone or chat", "Reports are something you build", "Old office equipment may need extra work"],
      pick: "you have AWS in place already and send from servers and modern software.",
      skip: "you’re the only IT person and the scanner is from 2012. SMTP2GO’s support line will earn its keep.",
      wrap: "Tiny bills for people who are happy to do their own support.",
    },
    {
      tool: "brevo",
      best: "Small companies that also send a newsletter",
      like: "300 free emails a day",
      body: [
        "Brevo combines an SMTP service with email marketing. If your business pays for SMTP2GO and a newsletter tool, folding both into Brevo could remove one bill.",
        "The free plan is larger than SMTP2GO’s by a good margin: 300 emails a day, which is around 9,000 a month, against 1,000 a month. For a small office with steady, low traffic, that might be all it needs.",
        "Paid prices start lower and climb faster. 5,000 emails cost $9 a month on Starter and 10,000 cost $17, close to SMTP2GO’s $15. At 50,000 it’s $56 against $30, so as a pure relay Brevo is the more expensive one. Its small sizes cap contacts too, at 500 and 1,500.",
        "What you’d gain is the marketing side, with forms, segments and campaigns, and automations from Standard. It can also receive email and pass it to your app. What you’d lose is the phone, which Brevo offers from Professional at $499 a month. Email support begins on Starter, so a question on a Friday evening gets a written answer rather than a voice.",
      ],
      features: [
        ["300 emails a day by SMTP or API", "Free"],
        ["Email support", "Starter, from $9 a month"],
        ["Campaigns, forms and segments", "Starter, from $9 a month"],
        ["Automations and A/B tests", "Standard, from $18 a month"],
        ["Phone support", "Professional, from $499 a month"],
      ],
      good: ["A free plan many small offices could stay on", "Newsletters and system email share one allowance", "Logs can be kept for up to two years"],
      improve: ["Nearly double the price at 50,000 emails", "One user on Starter", "More menus than a simple relay needs"],
      pick: "you send a newsletter as well as system emails, and your volume is modest.",
      skip: "you only need a relay at 50,000 emails or more. SMTP2GO costs $26 a month less.",
      wrap: "Good value when it replaces two tools, and poor value when it replaces one.",
    },
  ],
  afterList: [
    {
      id: "bills-in-detail",
      title: "Three SMTP2GO bills in detail",
      blocks: [
        { p: "**An IT provider sending 18,000 emails for a few clients.** On the 10,000 size, 8,000 are extra: $15 + (8 × $1.20) = $15 + $9.60 = **$24.60**. The 50,000 size is $30. Extras are cheaper until you pass 22,500 emails, because $15 ÷ $1.20 = 12.5 thousand." },
        { p: "**An online shop with 70,000 emails.** Staying on Starter: $30 + (20 × $1) = **$50**. Professional at $75 gives you a dedicated IP, but at this volume you’d pay $25 more for it. The two meet at 95,000 emails a month, since $45 ÷ $1 = 45 thousand extra." },
        { p: "**A larger platform with 320,000 emails.** On the 250,000 size: $170 + (70 × $0.70) = $170 + $49 = **$219**. The 500,000 size is $280, so extras win again by $61. Paid yearly, the base of $170 becomes $1,700 for the year in place of $2,040." },
      ],
    },
    {
      id: "price-by-volume",
      title: "Price by volume, next to the others",
      blocks: [
        {
          table: {
            head: ["Emails a month", "SMTP2GO", "MailerSend", "AgentSendly", "Amazon SES", "Brevo Starter"],
            rows: [
              ["5,000", "$15", "$7", "$15", "$0.80", "$9"],
              ["10,000", "$15", "$14.50", "$15", "$1.60", "$17"],
              ["50,000", "$30", "$35", "$39", "$8", "$56"],
              ["100,000", "$75", "$68", "$59", "$16", "$82"],
            ],
          },
        },
        { p: "Among these, SMTP2GO is strongest around 50,000 emails, where only Amazon charges less. It’s weakest below 10,000 and at exactly 100,000, unless you have a use for the dedicated IP." },
      ],
    },
    {
      id: "lower-your-bill",
      title: "How to lower your SMTP2GO bill",
      blocks: [
        {
          list: [
            "**Pay yearly once your size is stable.** Two free months on the $30 plan save $60 a year.",
            "**Let extras do the work up to the tipping points.** 22,500 emails on the small size and 95,000 on the larger one.",
            "**Turn off chatty devices.** Backup software and monitoring tools often email after every successful job. Asking them to write only when something fails can remove thousands of messages.",
            "**Use subaccounts to find the noise.** Give each site or department its own, and you’ll see at once who is sending what.",
          ],
        },
      ],
    },
    {
      id: "worth-paying",
      title: "Is SMTP2GO worth paying for?",
      blocks: [
        { p: "For offices, IT providers and non-technical site owners, it’s one of the easier recommendations. $15 for a relay with a human on the phone is good value, and one solved problem pays for months of it." },
        { p: "For developers building a product, the lack of inbound email and signed webhooks matters more than the support line does. In that case, start with our [SMTP2GO alternatives](/blog/smtp2go-alternatives) or the wider guide to [SMTP relay services](/blog/smtp-relay-service). If the goal is spending as little as possible, there’s also a guide to the [cheapest SMTP services](/blog/cheapest-smtp-service)." },
      ],
    },
  ],
  faq: [
    ["Is SMTP2GO free?", "It has a free plan with no end date: 1,000 emails a month, up to 200 a day, with 5 days of reports. After the first 14 days, support on it is by ticket only."],
    ["What happens if I go over my SMTP2GO limit?", "Paid plans charge for each extra 1,000 emails, from $1.20 on the smallest size to $0.60 at 500,000. The free plan doesn’t sell extras, and emails over 200 in a day wait until the next one."],
    ["Does SMTP2GO include a dedicated IP?", "From Professional, at $75 a month. Starter sends from shared addresses, which is fine for most small and medium senders."],
    ["Can I get a refund from SMTP2GO?", "Paid plans have a 30-day refund promise. It’s a fair way to try the service with your real devices before you commit to a year."],
    ["Does SMTP2GO charge per domain or user?", "Its published prices are based on emails sent. Free accounts can verify up to 5 senders, and paid plans allow as many as you like."],
  ],
  close: [
    "Make a short list of everything that sends email for you, from the website to the door camera, and guess a daily number for each. The total is often smaller than people fear, and it tells you which size to buy.",
    "Then send one test from the oldest device on the list. If that one works, the rest of your afternoon should be easy.",
  ],
};
