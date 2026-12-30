import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "sendgrid-pricing",
  keyword: "sendgrid pricing",
  title: "SendGrid pricing in 2027: plans, limits and cheaper options",
  description: "What SendGrid really costs in 2027: every plan, the limits that push people up to Pro, three worked examples and four options that can cost less.",
  category: "Pricing",
  intro: [
    "SendGrid’s first paid plan costs $19.95 a month and covers 50,000 emails. On price per email, that’s one of the better deals among the well-known services, so if the number alone brought you here, it holds up.",
    "The harder question is what happens around that number. The free option ends after 60 days, the activity log is short on Essentials, and the next plan up costs $55 a month more for the same 100,000 emails.",
    "This guide goes through each plan, the limits that tend to decide which one you need, and three bills worked out line by line. After that you’ll find four other services, with an honest note on when each one saves you money and when it doesn’t.",
  ],
  before: [
    {
      id: "short-answer",
      title: "How much does SendGrid cost?",
      blocks: [
        { p: "Most small apps will pay **$19.95 a month** for up to 50,000 emails, or **$34.95** for up to 100,000. Both are sizes of the Essentials plan. If you need a dedicated IP address (one that only your company sends from), single sign-on or data kept in the EU, you’re on Pro, and that starts at **$89.95 a month**." },
        {
          table: {
            head: ["Plan", "Monthly price", "Emails", "Extra teammates", "Searchable activity"],
            rows: [
              ["Free trial", "$0 for 60 days", "100 a day", "1", "3 days"],
              ["Essentials 50k", "$19.95", "50,000 a month", "1", "3 days"],
              ["Essentials 100k", "$34.95", "100,000 a month", "1", "3 days"],
              ["Pro 100k", "$89.95", "100,000 a month", "Up to 1,000", "7 days"],
              ["Pro 300k", "$249", "300,000 a month", "Up to 1,000", "7 days"],
              ["Pro 700k", "$499", "700,000 a month", "Up to 1,000", "7 days"],
              ["Pro 1.5M", "$799", "1,500,000 a month", "Up to 1,000", "7 days"],
              ["Pro 2.5M", "$1,099", "2,500,000 a month", "Up to 1,000", "7 days"],
              ["Premier", "Custom", "Agreed with sales", "Agreed with sales", "Agreed with sales"],
            ],
          },
        },
        { p: "Taxes are added on top. These prices cover the Email API, the part of SendGrid that apps use. Newsletters sent with Marketing Campaigns are a separate product with a separate bill." },
      ],
    },
    {
      id: "each-plan",
      title: "What each plan is for",
      blocks: [
        {
          list: [
            "**Free trial.** You get the API, SMTP (the standard way programs hand over email), templates and inbound email without entering a card. It’s enough to build and check an integration. On day 61 you need a paid plan to keep sending.",
            "**Essentials.** This suits one or two people running one product. Live chat support is included, along with two event webhooks (messages that tell your app when an email is delivered or bounces).",
            "**Pro.** The plan for companies. It adds a dedicated IP, 2,500 address checks a month, single sign-on, phone support by callback, and subusers, which are separate senders inside one account.",
            "**Premier.** A negotiated contract with 5,000 address checks and the option of having someone help manage your email program.",
          ],
        },
      ],
    },
    {
      id: "limits",
      title: "Extra charges and limits to know about",
      blocks: [
        { p: "The plan price is the main part of the bill, but a few details can change it or send you to a higher plan than your volume suggests." },
        {
          list: [
            "**Going over your plan is billed.** Sending continues and the extra emails are added to what you owe. The pricing page doesn’t print the current rate. A Twilio notice from 2022 gave $0.00133 per email on the 50k size and $0.0009 on the 100k size. Please treat those as old figures and ask support for today’s.",
            "**Three days of activity goes quickly.** If a customer writes on Thursday about a receipt from Sunday, the record may already be out of reach on Essentials. A longer history is sold as an add-on.",
            "**The second teammate is where Essentials ends.** You and one other person fit. A third needs Pro, or a workaround you’d probably regret.",
            "**EU data needs Pro and some planning.** You create an EU subuser with an EU dedicated IP. Existing subusers can’t be converted, and activity search doesn’t work on EU ones.",
            "**Review can add a delay.** Some new accounts are held for 24 to 72 hours, so it helps to sign up a week before launch.",
          ],
        },
      ],
    },
  ],
  listTitle: "Cheaper or simpler options than SendGrid",
  listIntro: "Cheaper depends on your volume. Each review below starts from what SendGrid would charge for the same emails. Prices were read on each company’s own site in December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "Small apps under 10,000 emails a month",
      like: "Every plan has the full set of tools",
      body: [
        "AgentSendly sends email for apps and AI agents, with an editor for the people who write it. You design an email in a visual editor, mark the parts that change, such as `{{name}}`, and send it through a REST API, SMTP or an assistant like Claude. Behind the scenes it delivers through Amazon SES.",
        "On cost, volume decides it. For 10,000 emails you’d pay $15 a month, which is $4.95 less than SendGrid’s smallest plan. At 50,000 the order flips: $39 here against $19.95 there. At 100,000 it’s $59 against $34.95. If price per email is your only measure and you send a lot, SendGrid Essentials wins.",
        "What you may save on is the plan upgrade. Teammates and domains are unlimited on every AgentSendly plan, so adding a third person doesn’t change the bill, while on SendGrid that step leads to Pro at $89.95. A team of four sending 80,000 emails would pay $59.",
        "There’s no charge for going over, either. Sending stops at the limit until you upgrade or the month ends, which keeps the bill predictable but means you’ll want to watch your usage in a busy month.",
      ],
      features: [
        ["Visual editor, templates and your own HTML", "Free"],
        ["REST API, SMTP and MCP server", "Free"],
        ["Unlimited teammates and domains", "Free"],
        ["Search by address, with delivery status", "Free"],
        ["Signed webhooks", "Free"],
        ["Campaigns with unsubscribe links", "10k plan, $15 a month"],
      ],
      good: ["Costs less than SendGrid up to 10,000 emails", "A growing team doesn’t raise the price", "No surprise charge after a busy month"],
      improve: ["Nearly twice SendGrid’s price at 50,000 emails", "The free plan holds 100 emails a month, so it’s for trying things out", "No dedicated IP, single sign-on or phone support"],
      pick: "you send up to 10,000 emails a month, or several people need to work on the emails and Pro is more than you want to pay.",
      skip: "you send 50,000 or more and one teammate is enough. SendGrid Essentials or Resend will cost less.",
      wrap: "A sensible fit for small products with more than two people involved.",
    },
    {
      tool: "resend",
      best: "The same 50,000 emails with a longer history",
      like: "30 days of data on every plan you can buy online",
      body: [
        "Resend is an email API for developers, made by the team behind React Email. It suits teams whose templates already live in their code.",
        "The prices sit almost on top of SendGrid’s: $20 for 50,000 emails and $35 for 100,000, a nickel more in each case. So the reason to look here is what’s included. Resend keeps 30 days of data, against 3 on Essentials, and it has a lasting free plan of 3,000 emails a month with a cap of 100 a day.",
        "Extra emails have a published rate of $0.90 per 1,000, and you choose whether to allow them at all. Pay-as-you-go stays off until an admin turns it on and sets a cap. With it off, emails past the limit are blocked and aren’t queued.",
        "The gap widens for larger senders. 500,000 emails cost $350 on Resend’s Scale plan, while SendGrid has no 500,000 size and would put you on the 700,000 one at $499. Dedicated IPs work differently, though: SendGrid Pro includes one at $89.95, and Resend’s Scale plan costs $90 before you add $30 for yours.",
      ],
      features: [
        ["API, SMTP and code libraries", "Free"],
        ["Receiving email", "Free"],
        ["Open and click tracking", "Free"],
        ["No daily limit, 10 domains", "Pro, $20 a month"],
        ["Slack support, 1,000 domains", "Scale, $90 a month"],
        ["Dedicated IP", "Scale, plus $30 a month"],
      ],
      good: ["Ten times the history of Essentials for five cents more", "A free plan that doesn’t run out", "The overage rate is public and can be capped"],
      improve: ["All account data is stored in the United States", "Single sign-on adds $150 a month to Scale", "Newsletters are billed separately by number of contacts"],
      pick: "you like SendGrid’s price but need to look back further than three days.",
      skip: "you need EU data storage or phone support. SendGrid Pro has both.",
      wrap: "The closest like-for-like swap on this page, and an easy one to try on the free plan.",
    },
    {
      tool: "ses",
      best: "Large volumes with an engineer on hand",
      like: "You pay per email, with no monthly fee",
      body: [
        "Amazon SES is the email engine inside Amazon Web Services. It charges $0.16 per 1,000 emails on its Essentials tier, so 50,000 emails come to $8 and 500,000 come to $80, plus a small charge for data.",
        "Put next to SendGrid’s $499 for the same half million, that’s a saving of about $419 a month. Over a year it’s roughly $5,000, which is real money for a small company.",
        "Part of that saving gets spent on your own time. SES has no direct webhooks, so delivery events travel through another AWS service before they reach your app. A searchable history, the thing SendGrid gives you for three days, is something you set up and store yourself.",
        "New accounts also begin in a sandbox that only sends to verified addresses. You ask to leave it, and AWS first replies within 96 hours. If nobody on your team enjoys working in AWS, a $19.95 plan is a bargain by comparison. A fair way to judge it is to estimate the setup in days, price those days, and see how many months of savings they’d take to pay back.",
      ],
      features: [
        ["API, SMTP and AWS code libraries", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights", "Essentials, $0.16 per 1,000"],
        ["Receiving email", "Add-on, $0.10 per 1,000"],
        ["Standard dedicated IP", "Add-on, $24.95 a month"],
        ["Managed dedicated IPs and address checks", "Pro, $105 a month plus usage"],
      ],
      good: ["The lowest cost of the four at any real volume", "A choice of 30-plus sending regions, with some in Europe", "Nothing to pay in a month when you send nothing"],
      improve: ["You build event handling and history yourself", "Approval is needed before real sending, region by region", "Related AWS services bring their own charges"],
      pick: "you send hundreds of thousands of emails and someone on your team is comfortable in AWS.",
      skip: "you’d like logs and support ready on day one. Resend or Postmark will save you the building work.",
      wrap: "Hard to beat on the invoice, as long as you count the hours too.",
    },
    {
      tool: "postmark",
      best: "Fewer emails that matter more",
      like: "45 days of full message content, even on Free",
      body: [
        "Postmark concentrates on transactional email: receipts, sign-in codes and alerts that one person is waiting for. It’s rarely the cheapest choice, and it earns a place here because it can be cheaper for small senders.",
        "Its Basic plan is $15 a month for 10,000 emails, under SendGrid’s $19.95. Past that point it climbs quickly. 50,000 emails cost $55 and the 125,000 size costs $115, so a growing app would pay roughly three times what SendGrid Essentials charges.",
        "In return you get 45 days of history with the full content of each message, on every plan. For a support team, that’s the difference between “it was sent” and opening the exact email the customer is asking about.",
        "Support is the same whichever plan you’re on, with live chat on weekdays. Extra emails have a published price too: $1.80 per 1,000 on Basic, falling to $1.20 on Platform. The steps between plans are small as well. Going from Basic to Platform at 10,000 emails adds $3 a month and removes the limits on users and domains, where the same kind of change at SendGrid means a new plan at $89.95.",
      ],
      features: [
        ["Separate streams for app and bulk email", "Free"],
        ["45 days of message history", "Free"],
        ["Templates with an editor", "Free"],
        ["10,000 emails, 5 domains, 4 users", "Basic, $15 a month"],
        ["Dedicated IP, from 300,000 emails a month", "Pro, plus $50 a month"],
        ["Unlimited users and domains", "Platform, $18 a month"],
      ],
      good: ["Less than SendGrid at 10,000 emails", "Very long history at no extra cost", "Unlimited users for $18 a month at 10,000 emails"],
      improve: ["$55 for 50,000 emails is well above SendGrid", "Webhooks aren’t signed", "Every new account waits for a review by a person"],
      pick: "you send around 10,000 important emails a month and your support team looks things up often.",
      skip: "you’re heading for 50,000 emails or more on a tight budget. Resend costs $20 there.",
      wrap: "Worth the extra when a lost email costs more than the plan does.",
    },
  ],
  afterList: [
    {
      id: "worked-examples",
      title: "Three SendGrid bills, worked out",
      blocks: [
        { p: "**A small booking app, 8,000 emails a month.** The smallest plan holds 50,000, so the bill is $19.95 and most of it goes unused. $19.95 ÷ 8 = about $2.49 for each 1,000 emails sent. AgentSendly and Postmark would charge $15, and Amazon SES would come to 8 × $0.16 = $1.28 before data." },
        { p: "**A software company, 90,000 emails, five people who need a login.** By volume, Essentials 100k at $34.95 would do. The five logins rule it out, so the plan is Pro at $89.95. The difference is $89.95 − $34.95 = $55 a month, or $660 a year. If those logins are the only reason for Pro, it’s worth seeing whether two people could cover the work." },
        { p: "**A marketplace, 500,000 emails a month.** There’s no size between 300,000 and 700,000. The 700k plan costs $499, which works out at $499 ÷ 500 = about $1 per 1,000 emails sent. You could also take the 300k plan at $249 and pay for 200,000 extra emails, but without a current published rate you’d need a quote before relying on that." },
        {
          table: {
            head: ["Emails a month", "SendGrid", "AgentSendly", "Resend", "Amazon SES", "Postmark"],
            rows: [
              ["10,000", "$19.95", "$15", "$20", "$1.60", "$15"],
              ["50,000", "$19.95", "$39", "$20", "$8", "$55"],
              ["100,000", "$34.95", "$59", "$35", "$16", "$115 (125,000 size)"],
              ["500,000", "$499 (700,000 size)", "No plan this size", "$350", "$80", "$455 (700,000 size)"],
            ],
          },
        },
        { p: "Each cell is the lowest plan that covers the volume. Amazon’s figures leave out data, at $0.12 per GB." },
      ],
    },
    {
      id: "lower-the-bill",
      title: "How to lower a SendGrid bill",
      blocks: [
        {
          steps: [
            "**Read your last three months of usage.** One spike can push you onto a larger size that you then keep out of habit.",
            "**Clean out addresses that bounce.** Every attempt counts toward your plan, and high bounce rates hurt delivery as well.",
            "**Combine low-value alerts.** Ten “new comment” emails can often become one daily summary, and most readers will thank you for it.",
            "**Store delivery events yourself.** Saving webhook events in your own database gives you a longer history without the add-on or Pro.",
            "**List what you use from Pro.** If the dedicated IP is the only item, ask whether you send enough to keep it warm. At 100,000 a month a good shared IP may serve you as well.",
          ],
        },
      ],
    },
    {
      id: "worth-it",
      title: "Is SendGrid worth the price?",
      blocks: [
        { p: "At 50,000 to 100,000 emails with a team of one or two, yes. Few established services charge less, and you get signed webhooks and a 99.95% uptime agreement with it." },
        { p: "It’s weaker value at the edges. Under 10,000 emails you’re paying for room you don’t use, and between Essentials and Pro there’s a large step that has little to do with volume. If either describes you, compare a couple of the [SendGrid alternatives](/blog/sendgrid-alternatives), or read how it lines up against [Resend](/blog/resend-vs-sendgrid) and [Amazon SES](/blog/amazon-ses-vs-sendgrid) in more depth." },
      ],
    },
  ],
  faq: [
    ["Is SendGrid still free?", "Only for the first 60 days. The trial allows 100 emails a day and doesn’t ask for a card. After that you need Essentials, from $19.95 a month, to keep sending."],
    ["What happens if I go over my SendGrid limit?", "Your emails keep going out and the extra ones are billed. The rate isn’t shown on the pricing page, so ask support for the current figure before a big send."],
    ["Does SendGrid charge for contacts?", "The Email API plans are priced by emails sent. Marketing Campaigns, the newsletter product, has its own plans and is billed on top."],
    ["Does SendGrid include a dedicated IP?", "Pro includes one, and you can buy more. Essentials doesn’t offer it at all, so $89.95 a month is the lowest price for a dedicated IP there."],
    ["Can I get a longer email history on Essentials?", "Yes, as a paid add-on. The other route is to save the events SendGrid posts to your webhook, which costs you a little storage and some setup time."],
  ],
  close: [
    "Before you change anything, write down three numbers: emails sent last month, people who need a login, and how many days back your support questions usually reach. Together they’ll tell you which plan fits faster than any pricing page.",
    "If SendGrid still comes out ahead, stay with a clear conscience. If it doesn’t, most of the services above let you try them for free, and a small test send is a gentle way to begin.",
  ],
};
