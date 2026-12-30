import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "brevo-vs-sendgrid",
  keyword: "brevo vs sendgrid",
  title: "Brevo vs SendGrid: which one should you pick in 2027?",
  description: "Brevo puts newsletters and app emails in one plan. SendGrid sells them apart and charges less per email. See which suits your business, with costs.",
  category: "Comparisons",
  intro: [
    "A small business usually needs two kinds of email. There’s the kind customers trigger, like an order confirmation, and the kind you decide to send, like the spring sale. Brevo and SendGrid can both do both. The way they package them is what should guide you.",
    "Brevo, which used to be Sendinblue, is a marketing platform with an email API inside. One monthly allowance covers newsletters and app emails, and a sales CRM, sign-up forms and SMS are close by. SendGrid is an email API first, with Marketing Campaigns as a separate product at a separate price.",
    "If you’re a shop owner, a marketer or a founder wearing both hats, that packaging will matter more than any technical detail. Here’s how each one works out in practice.",
  ],
  before: [
    {
      id: "one-plan-or-two",
      title: "One plan or two?",
      blocks: [
        { p: "Choose **Brevo** if marketing is a real part of your week. You’ll have campaigns, contacts and app emails in one account, and people without technical skills can run most of it. It’s also a good match if you want your data hosted in the EU as standard." },
        { p: "Choose **SendGrid** if your app does nearly all the sending. At 50,000 emails you’d pay $19.95 against Brevo’s $56, and developers get a service made with them in mind." },
        { p: "There’s a third answer that suits many growing companies: a marketing tool for newsletters and a separate email API for the app. It means two accounts, but each does one job well, and a poorly received campaign can’t slow down your receipts." },
      ],
    },
    {
      id: "overview",
      title: "Brevo and SendGrid: an overview",
      blocks: [
        {
          table: {
            head: ["Need", "Brevo", "SendGrid"],
            rows: [
              ["Free sending", "300 emails a day, no end date", "100 emails a day for 60 days"],
              ["Newsletters", "Included in the same allowance", "Marketing Campaigns, priced separately"],
              ["Automated sequences", "Standard, from $18 a month", "Not part of the Email API plans"],
              ["Other channels", "SMS, WhatsApp and push", "Through other Twilio products"],
              ["Hosting", "France and Germany", "US, or EU from Pro"],
              ["Email history", "Stays until you set a limit of 1 to 24 months", "3 days on Essentials, 7 on Pro"],
              ["Webhook security", "Password, token or IP allowlist", "Signature, OAuth 2.0, or both"],
              ["Dedicated IP", "Add-on for Professional, included on Enterprise", "Included on Pro at $89.95"],
            ],
          },
        },
        { p: "The history row may surprise you. Transactional logs in Brevo stay put until you choose to limit them, which is far longer than most email APIs offer. Previews of the email content are off until you switch them on, so do that early if you’ll want them." },
      ],
    },
  ],
  listTitle: "Brevo and SendGrid for a growing business",
  listIntro: "Each is reviewed for how it handles marketing and app email together, since that’s the reason most people compare them.",
  items: [
    {
      tool: "brevo",
      best: "Small businesses that run newsletters and order emails from one place",
      like: "Every email in your plan can be a campaign or a receipt",
      body: [
        "Brevo is built for the person who writes the newsletter on Tuesday and checks order emails on Wednesday. Campaigns, transactional email, contacts, forms and a CRM share one login, so a customer’s purchase and their newsletter clicks can sit on the same record.",
        "The free plan is a good place to learn it. 300 emails a day comes to about 9,000 a month, with storage for up to 100,000 contacts and no card needed. That’s roomier than SendGrid’s trial, and it doesn’t run out after two months. A daily limit does shape how you work, since a newsletter to 1,000 people can’t all go in one day.",
        "On paid plans, look past the first price. Starter begins at $9 for 5,000 emails, but it has one user, and taking the Brevo logo off costs $12 a month more. Automation and A/B tests need Standard, from $18. At the lower tiers there’s a cap on contacts too, such as 1,500 at 10,000 emails.",
        "Developers will find a capable API, with official libraries in eight languages and up to 1,000 emails in one request. One detail needs care: if your server answers a webhook with a 5xx error, Brevo stops trying, so a short outage can lose events that SendGrid would have sent again.",
      ],
      features: [
        ["Transactional API and SMTP", "Free"],
        ["Campaigns, sign-up forms and AI writing help", "Starter, from $9 a month"],
        ["Automation and A/B testing", "Standard, from $18 a month"],
        ["A landing page and no Brevo logo", "Standard, from $18 a month"],
        ["WhatsApp, push and phone support", "Professional, from $499 a month"],
        ["Dedicated IP and single sign-on included", "Enterprise, from $2,499 a month"],
      ],
      good: ["Marketing and app email share one allowance and one bill", "EU hosting for every customer", "Email logs can be kept for months", "Free sending with no closing date"],
      improve: ["Nearly three times SendGrid’s price at 50,000 emails", "A brief outage on your side can cost you webhook events for good", "From Standard, the next plan up starts at $499"],
      pick: "you want one tool for newsletters, automations and order emails, and the person running it is more marketer than developer.",
      skip: "you only need an API for receipts and alerts. SendGrid does that for much less, with sturdier webhooks.",
      wrap: "Brevo is a full marketing toolkit that happens to send your receipts too, and it’s good value when you use both halves.",
    },
    {
      tool: "sendgrid",
      best: "Apps that send a lot, with marketing handled elsewhere or on the side",
      like: "You aren’t paying for a CRM you’ll never open",
      body: [
        "SendGrid keeps its Email API and its marketing tools apart. If your business is a web app that sends confirmations, alerts and codes, you can buy the first and ignore the second. The plan you get is about volume and delivery, with no contact limits to work around.",
        "It’s the better machine for developers. Webhooks are signed, and failed ones are retried for up to 24 hours. Templates handle conditions and loops. One API call can carry 1,000 personalized messages. Pro adds subusers, which let you give marketing and receipts their own sender and their own reputation.",
        "Marketing is possible here, and it feels like a neighbour more than a room in the same house. You’d add Marketing Campaigns with its own price and its own way of working. For a team that sends one update a month, that can be fine. For weekly campaigns with automations, Brevo is the more natural home.",
        "The gaps are the ones small businesses notice first. There’s no lasting free plan, only one extra person can join on Essentials, and email activity is searchable for three days. A shop owner who wants to look up last month’s order email would need a developer’s help.",
      ],
      features: [
        ["Email API, SMTP and templates", "Free trial"],
        ["Receiving email with Inbound Parse", "Free trial"],
        ["50,000 app emails", "Essentials, $19.95 a month"],
        ["Live chat", "Essentials, $19.95 a month"],
        ["Separate senders and a dedicated IP", "Pro, $89.95 a month"],
        ["Marketing Campaigns", "Sold as a separate product"],
      ],
      good: ["Much cheaper for pure app email", "Event delivery that survives a server outage", "No cap on stored contacts in the Email API plans", "Grows to millions of emails on published prices"],
      improve: ["Newsletters mean buying and learning a second product", "A trial of 60 days, then at least $19.95 a month", "Little help for non-technical users looking up an email"],
      pick: "you have a developer, your app sends most of your email, and marketing is small or lives in another tool.",
      skip: "you want campaigns, forms, automations and receipts under one roof without stitching products together. Brevo has them all.",
      wrap: "SendGrid is the leaner buy for an app, and an awkward one for a business that lives by its newsletter.",
    },
  ],
  afterList: [
    {
      id: "worked-costs",
      title: "What each would cost you",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Brevo Starter", "Brevo Standard", "SendGrid Email API"],
            rows: [
              ["10,000", "$17", "$35", "$19.95"],
              ["50,000", "$56", "$97", "$19.95"],
              ["100,000", "$82", "$139", "$34.95 (Essentials) or $89.95 (Pro)"],
              ["500,000", "Not listed", "$429", "$499 (Pro, up to 700,000)"],
            ],
          },
        },
        { p: "Remember that the two columns buy different things. Brevo’s price includes campaigns, and SendGrid’s doesn’t. To compare fairly, add the price of SendGrid’s Marketing Campaigns, or of another newsletter tool, to the last column." },
        { p: "Here’s an example. A shop sends 10,000 emails a month in all, with 1,200 subscribers. Brevo Starter is $17, plus $12 to remove the logo, or $29. SendGrid is $19.95 before any marketing tool. If that tool costs more than about $9 a month, Brevo is the cheaper answer." },
      ],
    },
    {
      id: "running-a-campaign",
      title: "Running a campaign alongside receipts",
      blocks: [
        { p: "Sharing one allowance is convenient, and it asks for a little planning. If a sale campaign uses most of your month’s emails on the 20th, order confirmations are drawing from what’s left. Brevo sells one-time credit packs that never expire, and keeping one in reserve is a sensible habit." },
        { p: "Separate your senders as well. Use something like `news.yourshop.com` for campaigns and `orders.yourshop.com` for receipts, whichever service you choose. Mailbox providers judge each on its own behaviour, so a few complaints about a newsletter do less harm to your order emails." },
        { p: "On SendGrid’s Pro plan you can go a step further and give each one a subuser. On Brevo, managing several accounts under one roof belongs to Enterprise." },
      ],
    },
    {
      id: "for-developers",
      title: "What your developer will think",
      blocks: [
        { p: "Brevo’s API is better than people expect from a marketing tool. It has libraries for PHP, Node.js, Python, Ruby, Go, Java, C# and Rust, handles 1,000 requests a second, and accepts an idempotency key that lasts 30 minutes, so a quick retry won’t send twice." },
        { p: "Webhooks are the weaker spot. There’s no signature to check, only a password, a token or a list of allowed addresses. Failed calls are tried again after 10 minutes, 1 hour, 2 hours and 8 hours, but an answer in the 5xx range ends the attempts. A good defence is to accept every event straight away, store it, and process it afterwards." },
        { p: "SendGrid is ahead on both points. Your developer will probably prefer it, and your marketer will probably prefer Brevo, which is a conversation worth having before anyone signs up." },
        { p: "One caution about AI assistants: Brevo’s hosted MCP server is handy for contacts and campaigns, but its key can read and change the whole account. Give it only to people you’d trust with your password." },
      ],
    },
    {
      id: "privacy",
      title: "Hosting, privacy and support",
      blocks: [
        { p: "Brevo hosts its data in France and Germany and lists ISO 27001 and the GDPR. SendGrid offers EU storage from Pro, with some features unavailable there. For a small European business, Brevo is the simpler route. Your own consent forms and records still matter, and this isn’t legal advice." },
        { p: "For help, Brevo gives email support from Starter in six languages, with phone support on Professional. SendGrid has live chat on every paid plan and a phone callback from Pro. If you like quick answers in English on a small plan, SendGrid has a slight edge. If you’d rather write in French, German or Spanish, ask Brevo which languages its team covers." },
      ],
    },
    {
      id: "transfer",
      title: "How to move from SendGrid to Brevo",
      blocks: [
        {
          steps: [
            "**Export contacts and suppressions separately.** One file holds people who want your emails, the other holds people you mustn’t write to. Import the second one first.",
            "**Verify your domain in Brevo** and add its DNS records beside SendGrid’s.",
            "**Rebuild your order emails** in Brevo’s editor, and turn on previews so you can check later what was sent.",
            "**Point your shop at Brevo.** There are ready connections for WordPress, WooCommerce, Shopify and Magento, or you can change the SMTP details.",
            "**Send a small campaign** to your most active readers before you write to everyone.",
            "**Cancel SendGrid** once two or three weeks of orders have gone through without trouble.",
          ],
        },
        { p: "Moving to SendGrid, decide first where your newsletter will live. It’s the piece that’s most often forgotten until the week it’s due." },
      ],
    },
  ],
  faq: [
    ["Is Brevo better than SendGrid?", "For small businesses that do regular marketing, it usually is, because campaigns and app emails share one plan. For apps that mostly send receipts and alerts, SendGrid is cheaper and has more dependable webhooks."],
    ["Is Brevo the same as Sendinblue?", "Yes. Sendinblue changed its name to Brevo, and you’ll still see the old name in some of its server addresses."],
    ["Is Brevo free forever?", "Its free plan has no end date and lets you send 300 emails a day. If you go over, up to 1,000 extra emails wait in a queue and anything beyond that isn’t delivered."],
    ["Can Brevo replace Mailchimp and SendGrid together?", "For many small businesses, it can. It covers newsletters, automations and transactional email in one account. If either side of your sending is very large or unusual, a specialist tool may still serve you better."],
    ["Does Brevo have an SMTP server?", "It does, and SMTP is available on the free plan. That makes it easy to connect a website or plugin without writing code."],
    ["Which one is better for WooCommerce?", "Brevo, for most shops. It has a WooCommerce connection, campaigns and contact lists in one place. SendGrid works well over SMTP if you only need order emails to arrive."],
  ],
  close: [
    "To find your answer, open last month’s calendar and count how many emails you chose to send and how many your app sent for you. If the first number is a big part of the whole, start with Brevo’s free plan. If it’s tiny, SendGrid’s trial is the better use of your week.",
    "The guides to [Brevo alternatives](/blog/brevo-alternatives), [Brevo pricing](/blog/brevo-pricing) and [email for small businesses](/blog/email-service-for-small-businesses) go further if you’d like them. Your customers opened the door by giving you their address, and it’s lovely that you’re taking care over what comes next.",
  ],
};
