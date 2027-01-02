import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailtrap-pricing",
  keyword: "mailtrap pricing",
  title: "Mailtrap pricing in 2027: plans, limits and cheaper options",
  description: "Mailtrap bills sending, testing and marketing separately. See what each costs, the full price for all three, worked examples and four alternatives.",
  category: "Pricing",
  intro: [
    "Mailtrap has three price lists, and it helps to know that before you open any of them. Sending real email is one product. The Sandbox, which catches test emails so they never reach a customer, is another. Email marketing is the third. You can take one, two or all of them, and each has its own bill.",
    "Taken alone, the sending plans are among the lowest around: $20 a month for 50,000 emails and $30 for 100,000. The surprise usually comes when a team that knew Mailtrap for testing adds up both.",
    "So this guide treats them separately first, then puts them together in three example bills. The alternatives include a free testing tool, because for some readers the cheapest answer is to replace only that half.",
  ],
  before: [
    {
      id: "sending-prices",
      title: "What Mailtrap’s sending plans cost",
      blocks: [
        { p: "Live sending is free up to **4,000 emails a month**, with a limit of 150 a day. Paid plans start at **$15 a month for 10,000**." },
        {
          table: {
            head: ["Plan", "Price a month", "Emails", "Domains and users", "Logs", "Extra emails, per 1,000"],
            rows: [
              ["Free", "$0", "4,000, up to 150 a day", "1 and 1", "3 days", "Not available"],
              ["Basic", "$15", "10,000", "5 and 3", "5 days", "$1"],
              ["Basic", "$20", "50,000", "5 and 3", "5 days", "$1"],
              ["Basic", "$30", "100,000", "5 and 3", "5 days", "$1"],
              ["Business", "$85", "100,000", "100 and 100", "15 days", "$0.88"],
              ["Business", "$200", "250,000", "100 and 100", "15 days", "$0.88"],
              ["Business", "$300", "500,000", "100 and 100", "15 days", "$0.88"],
              ["Business", "$450", "750,000", "100 and 100", "15 days", "$0.88"],
              ["Enterprise", "$750", "1,500,000", "Not listed", "30 days", "$0.55"],
              ["Enterprise", "$1,250", "2,500,000", "Not listed", "30 days", "$0.55"],
            ],
          },
        },
        { p: "Paying for a year saves up to 20%, which brings the smallest Basic size to $12 a month. Accounts in the EU region pay in euros, starting from €13." },
      ],
    },
    {
      id: "sandbox-and-marketing",
      title: "Sandbox and marketing prices",
      blocks: [
        { p: "These two are added to whatever you pay for sending." },
        {
          table: {
            head: ["Product", "Free allowance", "Paid sizes"],
            rows: [
              ["Sandbox (testing)", "50 test emails a month", "$17 for 500, $42 for 5,000, $123 for 50,000"],
              ["Email marketing", "500 contacts", "$15 for 10,000 contacts and 30,000 emails"],
            ],
          },
        },
        { p: "Look at the Sandbox numbers for a moment. A single automated test run that sends 25 emails would use half the free month. Teams that test on every code change can find themselves paying more to catch emails than to deliver them." },
      ],
    },
    {
      id: "plans-and-surprises",
      title: "Who each plan is for, and what to watch",
      blocks: [
        {
          list: [
            "**Free** suits one developer with one product. Inbound email, webhooks and statistics by mailbox provider are already included, which is generous. Click tracking isn’t.",
            "**Basic** is the value plan. The jump from 10,000 to 50,000 emails costs $5, so most people should skip the smallest size.",
            "**Business** is for teams that need a dedicated IP, single sign-on or live chat at any hour. At the same 100,000 emails, it’s $55 more than Basic.",
            "**Enterprise** adds audit logs (a record of who changed what) and a month of email history.",
          ],
        },
        { p: "Three limits deserve attention. Extra emails are allowed only up to a cap, so a large spike can still stop you. Received messages use the same quota as sent ones. And new accounts are held to an hourly rate, 150 emails on Free and 600 or 800 to begin with on paid plans, with anything above that waiting in a queue. If you plan a big announcement, ask support to raise it first." },
      ],
    },
  ],
  listTitle: "Cheaper or simpler options than Mailtrap",
  listIntro: "Mailtrap’s sending prices are hard to undercut, so these are chosen for the places where it’s weaker: short logs, paid testing and several bills. Prices were checked in December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "Newsletters and app email on one bill",
      like: "A test key comes with every account",
      body: [
        "AgentSendly folds into one plan what Mailtrap sells in parts. For $15 a month you get 10,000 emails to spend on receipts, alerts or campaigns to your contacts, with one invoice at the end.",
        "Testing works in a simpler way. A test key accepts a request as the real one would and never emails a customer, so your automated tests can run without reaching anyone or using a separate Sandbox plan. It isn’t a full replacement, though. Mailtrap’s Sandbox catches the message and lets you look at it, which is what designers usually want.",
        "On sending alone, Mailtrap is cheaper. Both ask $15 for 10,000, but at 50,000 it’s $20 against $39, and at 100,000 it’s $30 against $59. The picture shifts if you add Mailtrap’s smallest paid Sandbox: $20 + $17 = $37, which is nearly level.",
        "Users are unlimited here and you can add 20 domains, where Basic allows three and five. Mailtrap answers with a much larger free plan, statistics split by Gmail and Outlook, and certificates such as ISO 27001 and SOC 2 that AgentSendly doesn’t publish.",
      ],
      features: [
        ["Test key that can’t reach customers", "Free"],
        ["Visual editor and templates", "Free"],
        ["Unlimited users, up to 20 domains", "Free"],
        ["Search by address with opens and clicks", "Free"],
        ["Campaigns in the same plan", "10k plan, $15 a month"],
        ["100,000 emails", "$59 a month"],
      ],
      good: ["One plan covers app email and newsletters", "Automated tests don’t use up a paid allowance", "No limit on teammates at any price"],
      improve: ["Close to double Mailtrap’s price for sending alone", "No sandbox inbox for viewing caught emails", "100 emails a month on Free, against 4,000"],
      pick: "you’d otherwise pay for two or three Mailtrap products and would like one plan in their place.",
      skip: "you only need low-cost sending. Mailtrap Basic is the better price from 50,000 emails up.",
      wrap: "Simpler to budget for, though rarely the cheapest for sending alone.",
    },
    {
      tool: "resend",
      best: "The same price with six times the history",
      like: "30 days of data for $20",
      body: [
        "Set the two price lists next to each other and you’ll see why people compare them. 50,000 emails cost $20 on both. At 100,000 Mailtrap asks $30 and Resend $35.",
        "For that $5, look at how long you can search. Resend keeps 30 days of data on every plan you can buy yourself. Mailtrap Basic keeps 5 days, and you’d reach 30 only on Enterprise at $750. If your customers tend to write in a week or two after something goes wrong, Resend’s extra weeks are worth much more than five dollars.",
        "Mailtrap keeps a few advantages of its own. Its statistics show how Gmail, Outlook and Yahoo each treat your email, and you can pick an EU region when you sign up. It also has a purpose-built place for test messages, which Resend doesn’t offer in the same form.",
        "The free plans are close on paper: 3,000 emails at 100 a day on Resend, 4,000 at 150 a day on Mailtrap. Resend allows three domains where Mailtrap allows one, handy if you run a couple of side projects.",
      ],
      features: [
        ["30 days of data", "Free"],
        ["3 domains", "Free"],
        ["Open and click tracking", "Free"],
        ["50,000 emails and 10 domains", "Pro, $20 a month"],
        ["Automations, 10,000 runs", "Free"],
        ["Dedicated IP", "Scale at $90, plus $30 a month"],
      ],
      good: ["Longer logs without moving up a plan", "Click tracking included for free", "New accounts can send as soon as a domain is verified"],
      improve: ["$5 more at 100,000 emails", "A dedicated IP comes to $120 a month, against $85 at Mailtrap", "Account data is held in the US only"],
      pick: "you like Mailtrap’s price but have been caught out by its five-day logs.",
      skip: "you want an EU region or a dedicated IP at a fair price. Mailtrap Business has the advantage on both.",
      wrap: "Almost the same bill, with a much longer memory.",
    },
    {
      tool: "mailpit",
      best: "Replacing the paid Sandbox",
      like: "Test as much as you like for nothing",
      body: [
        "Mailpit takes care of the testing half and leaves sending to someone else. It’s a small open source program that catches the emails your app sends during development and shows them on a web page. There’s no account, no monthly quota and no paid version.",
        "The saving is easy to work out. A team on the $42 Sandbox plan would keep $504 a year. A busy one at $123 would keep $1,476. You can still use Mailtrap Basic for real email, since the two don’t depend on each other.",
        "It does more than display messages. It checks your HTML against what common email apps support, looks for broken links, previews phone sizes and offers an API your automated tests can query. A “chaos” mode returns errors on purpose, so you can see how your app copes when a send fails.",
        "The cost is a little responsibility. You install it, keep it updated and, for a shared copy, give it a place to run. It has no team accounts, and by default it holds the latest 500 emails. For a whole department including designers and testers, Mailtrap’s hosted inboxes are easier to share.",
      ],
      features: [
        ["Catching test email over SMTP", "Free"],
        ["Web page with search and previews", "Free"],
        ["HTML and link checks", "Free"],
        ["API for automated tests", "Free"],
        ["Error simulation", "Free"],
        ["Spam scores", "Free, with your own SpamAssassin or Rspamd"],
      ],
      good: ["No limit on test emails", "Messages stay on your own machine", "One program to install, or a Docker image"],
      improve: ["It can’t deliver real campaigns or receipts by itself", "You host and update it", "No built-in user accounts for a larger team"],
      pick: "you’re a developer or a small team, and the Sandbox is the bill you’d like to remove.",
      skip: "you want testing hosted and shared with people who don’t install software. Mailtrap’s Sandbox earns its price there.",
      wrap: "The easiest saving on this page, and it changes nothing for your customers.",
    },
    {
      tool: "postmark",
      best: "Paying more for history and care",
      like: "Every message is kept for 45 days",
      body: [
        "Postmark costs more than Mailtrap from the middle sizes up, so it’s here for readers who find Mailtrap’s logs or support hours too thin. At 10,000 emails both charge $15. At 50,000 Postmark is $55 against $20.",
        "The $15 plans show the contrast well. Mailtrap Basic keeps 5 days of logs, with email support on weekdays. Postmark Basic keeps 45 days with full content, and live chat on weekdays. If you send about 10,000 important emails and have customers to answer, Postmark gives you more for the same money.",
        "There’s a limit to that logic. Postmark Basic has no inbound email, which Mailtrap includes even for free, and its webhooks can’t be verified by signature, while Mailtrap signs each one.",
        "As volume grows the argument weakens quickly. For 100,000 emails, Mailtrap Business gives you 15 days of logs, chat at any hour and a dedicated IP for $85, and Postmark’s nearest size costs $115 without the IP. A dedicated address at Postmark starts at $50 a month more and is reserved for people sending at least 300,000.",
      ],
      features: [
        ["45 days of history with content", "Free"],
        ["Separate streams for bulk email", "Free"],
        ["Email support and weekday chat", "Free"],
        ["10,000 emails", "Basic, $15 a month"],
        ["Inbound email on a paid plan", "Pro, $16.50 a month"],
        ["A year of history", "Pro add-on, from $5 a month"],
      ],
      good: ["Nine times Mailtrap Basic’s history at the same first price", "Same support for every customer", "Adding inbound email costs $1.50 a month at the smallest size"],
      improve: ["$35 more each month at 50,000 emails", "100 free emails a month is little to test with", "US data storage only"],
      pick: "you stay near 10,000 emails a month and answer questions about them often.",
      skip: "you send 50,000 or more, or need an EU region. Mailtrap costs less and offers one.",
      wrap: "The better $15, as long as your volume stays where it is.",
    },
  ],
  afterList: [
    {
      id: "adding-it-up",
      title: "Three Mailtrap bills, added up",
      blocks: [
        { p: "**A small app that also tests: 10,000 emails and 400 test messages.** Basic is $15 and the 500-email Sandbox is $17. $15 + $17 = **$32 a month**. More than half of it goes to testing, so swapping the Sandbox for Mailpit would bring this back to $15." },
        { p: "**A growing product with 60,000 emails.** On the 50,000 size: $20 + (10 × $1) = **$30**. That’s exactly the price of the 100,000 size, so move up as soon as you expect to pass 60,000. You’d get 40,000 more emails for the same money." },
        { p: "**A company using all three: 100,000 emails with a dedicated IP, 5,000 test messages and 9,000 marketing contacts.** Business is $85, Sandbox $42 and marketing $15. $85 + $42 + $15 = **$142 a month**. If the dedicated IP isn’t essential, Basic makes it $30 + $42 + $15 = **$87**." },
      ],
    },
    {
      id: "side-by-side",
      title: "Sending prices side by side",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Mailtrap", "Resend", "AgentSendly", "Postmark"],
            rows: [
              ["10,000", "$15", "$20", "$15", "$15"],
              ["50,000", "$20", "$20", "$39", "$55"],
              ["100,000", "$30", "$35", "$59", "$115 (125,000 size)"],
              ["500,000", "$300", "$350", "No plan this size", "$455 (700,000 size)"],
              ["Days of searchable history at 50,000", "5", "30", "Not stated", "45"],
            ],
          },
        },
        { p: "On sending alone, Mailtrap is level with the lowest here or below it at every row. Its weak column is the last one." },
      ],
    },
    {
      id: "reduce-mailtrap",
      title: "How to pay less for Mailtrap",
      blocks: [
        {
          steps: [
            "**Count your test emails for a month.** Separate the ones people looked at from the ones a script sent. If automated runs make up most of them, point those at Mailpit and keep the hosted Sandbox for people.",
            "**Start at the 50,000 size.** It costs $5 more than the 10,000 one, the same as paying for 5,000 extra emails.",
            "**Save events before they expire.** Send webhook events to your own database, and five days of logs stops being a reason to pay for Business.",
            "**Pay yearly if you’re settled.** At the smallest size that’s $12 × 12 = $144, down from $180.",
            "**Choose your region with care.** It’s fixed at sign-up, so changing your mind later means a new account and a fresh domain check.",
          ],
        },
      ],
    },
    {
      id: "good-value",
      title: "Is Mailtrap good value?",
      blocks: [
        { p: "For sending, very. Thirty dollars for 100,000 emails with signed webhooks, inbound email and recognized security certificates is hard to match. The Sandbox is pleasant to use and priced for teams, so solo developers may find it steep." },
        { p: "If you’re deciding between two services, [Mailtrap vs Mailgun](/blog/mailtrap-vs-mailgun) goes further into daily use. Our guides to [Mailtrap alternatives](/blog/mailtrap-alternatives) and [email testing tools](/blog/email-testing-tools) cover the sending and testing sides on their own." },
      ],
    },
  ],
  faq: [
    ["Is Mailtrap free to use?", "Each product has a free level: 4,000 real emails a month at 150 a day, 50 test emails a month in the Sandbox, and 500 marketing contacts. Since they’re billed apart, using one doesn’t eat into another."],
    ["Does Mailtrap’s sending plan include the Sandbox?", "No, they’re billed apart. A paid sending plan doesn’t raise the Sandbox’s 50 free test emails, and the first paid Sandbox size is $17 a month."],
    ["What happens when I pass my Mailtrap limit?", "On Free, sending stops. Paid plans continue and charge $1 per 1,000 on Basic or $0.88 on Business, up to a cap. Emails you receive count as well."],
    ["How long does Mailtrap keep email logs?", "3 days on Free, 5 on Basic, 15 on Business and 30 on Enterprise. If you need longer, store the webhook events in your own system."],
    ["Can I change from the global to the EU region?", "Not on an existing account. The region is set when you sign up. EU accounts are billed in euros and lack a few connections, such as Heroku and Salesforce."],
  ],
  close: [
    "Before you compare totals, split your last month into two counts: emails that reached customers and emails that were only tests. Many teams discover that one number is far larger than they thought, and that it’s the easy one to cut.",
    "Whichever tools you end up with, keep testing. The small typo you catch on a Tuesday afternoon is one that thousands of people will never see.",
  ],
};
