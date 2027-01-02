import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailersend-pricing",
  keyword: "mailersend pricing",
  title: "MailerSend pricing in 2027: plans, limits and cheaper options",
  description: "MailerSend costs $7 a month for 5,000 emails and $35 for 50,000. See the request limits, add-on prices, three worked bills and four alternatives.",
  category: "Pricing",
  intro: [
    "Seven dollars a month is a kind price for a first email plan, and MailerSend’s Hobby is one of very few that go that low. For a contact form, a small shop or an app with a few hundred users, it may be all you ever need.",
    "Then the app grows, and the next step is $35. Between those two sit some limits that don’t appear in the headline, including how many API requests you can make in a day and how long you can look back at what was sent.",
    "This review of MailerSend’s pricing works through those limits with real volumes. It also shows where paying for extra emails on Hobby beats upgrading, and which four services come out cheaper at which size.",
  ],
  before: [
    {
      id: "the-prices",
      title: "MailerSend’s prices",
      blocks: [
        { p: "Paid monthly, MailerSend is **$7 for 5,000 emails**, **$35 for 50,000** and **$68 for 100,000**. Paying yearly takes 10% off. The cheaper figure is the one you’ll often see quoted, so check which of the two you’re looking at." },
        {
          table: {
            head: ["Plan", "Monthly", "Billed yearly", "Emails", "Domains", "History", "Extra emails, per 1,000"],
            rows: [
              ["Free", "$0", "$0", "500", "1", "1 day", "Not listed"],
              ["Hobby", "$7", "$6.30", "5,000", "1", "1 day", "$1.50"],
              ["Starter", "$35", "$31.50", "50,000", "10", "7 days", "$1.30"],
              ["Professional", "$110", "$99", "50,000", "Unlimited", "30 days", "$1.30"],
              ["Enterprise", "Custom", "Custom", "Agreed with sales", "Agreed with sales", "Agreed with sales", "Agreed with sales"],
            ],
          },
        },
        { p: "Starter and Professional grow in size. At 100,000 emails they’re $68 and $140, and at 500,000 they’re $325 and $525. Nonprofits can get 30% off, which can’t be combined with the yearly price." },
      ],
    },
    {
      id: "plans-explained",
      title: "What each plan is meant for",
      blocks: [
        {
          list: [
            "**Free** is a place to try things. It holds 500 emails a month and 1 template, and asks for a card to keep abusers away.",
            "**Hobby** is for one small project. You get 5 users with roles, 10 templates and email support, all on a single domain.",
            "**Starter** is the first plan for a business. It adds text messages in the US and Canada (100 included), live chat, split tests, a 99.5% uptime agreement and sending for clients who haven’t verified their domain. Your emails also lose the MailerSend logo.",
            "**Professional** has the same 50,000 emails and costs $75 more. You’re paying for unlimited users and domains, 30 days of history, an account manager and priority support.",
          ],
        },
      ],
    },
    {
      id: "limits-and-extras",
      title: "The limits and extras that matter",
      blocks: [
        {
          list: [
            "**Daily API requests.** 100 on Free and 1,000 on Hobby. If your app makes one request per email, that’s your daily ceiling, however many emails are left in the month. Bulk requests help, since one can carry up to 500 emails.",
            "**One day of history.** On Free and Hobby, yesterday’s email is about as far back as you can see. Longer history is sold from $5 a month.",
            "**Extra domains.** $4 a month each.",
            "**Address checks.** One cent per address, so 5,000 checks cost $50.",
            "**Other channels.** WhatsApp starts at $5 for 1,000 messages, and a phone number is $2 a month.",
            "**Approval.** New accounts begin with 100 emails a month to at most 2 recipients. You ask to be approved from the dashboard, so leave some days for that before launch.",
          ],
        },
        { p: "Dedicated IPs are only for Enterprise accounts sending over 100,000 emails a week, and the price isn’t public." },
      ],
    },
  ],
  listTitle: "Cheaper options than MailerSend",
  listIntro: "MailerSend is hard to beat below 5,000 emails and easier to beat above 15,000. These four are compared at the volume where each one makes sense. Prices were read in December 2026, and MailerSend’s are shown month to month.",
  items: [
    {
      tool: "agentsendly",
      best: "Mixed teams with several domains and a small volume",
      like: "No request limit hiding behind the email limit",
      body: [
        "AgentSendly and MailerSend appeal to the same kind of team, one where a developer sets things up and someone else writes the emails. Both have a visual editor, and both let an AI assistant send and check messages.",
        "Up to 10,000 emails they cost nearly the same. Hobby with 5,000 extra comes to $14.50, and AgentSendly is $15. What’s different is the room around it. Hobby allows one domain, five users, ten templates and one webhook, with a day of history. AgentSendly has no limit on teammates and allows 20 domains, and you can look up a customer’s address to see what was delivered or bounced.",
        "At 50,000 emails MailerSend is $35 and AgentSendly $39. At 100,000 the order reverses, $68 against $59. Neither gap is wide enough to decide the matter alone.",
        "Pick by what else you need. MailerSend brings text messages, WhatsApp, address checks, seven official code libraries and data storage in Belgium. AgentSendly has none of those. It does include newsletters to your contacts from $15, a job MailerSend leaves to its sister product MailerLite.",
      ],
      features: [
        ["Visual editor and unlimited teammates", "Free"],
        ["Up to 20 domains", "Free"],
        ["API, SMTP and MCP server", "Free"],
        ["Sends refused when a value is missing", "Free"],
        ["Contacts and campaigns", "10k plan, $15 a month"],
        ["100,000 emails", "$59 a month"],
      ],
      good: ["Extra domains are free, against $4 each", "$9 a month less at 100,000 emails", "Newsletters are part of the plan"],
      improve: ["No plan below $15, so tiny projects pay more", "Email only, with no SMS or WhatsApp", "The free plan has 100 emails a month"],
      pick: "you send for a few domains, or have more than five people who need a login, and stay under 10,000 emails.",
      skip: "you send fewer than 5,000 emails from a single domain. MailerSend Hobby is less than half the price.",
      wrap: "Similar money for a different set of limits, so let the domains and users decide.",
    },
    {
      tool: "resend",
      best: "Developers sending 14,000 emails or more",
      like: "50,000 emails for $15 less than Starter",
      body: [
        "Resend has no small paid plan, so it loses at the bottom and wins from the middle up. The crossing point with Hobby is easy to find: Resend’s Pro is $20, which equals Hobby plus about 8,700 extra emails, or roughly 13,700 in total.",
        "Past that, the gap opens. 50,000 emails are $20 against $35. 100,000 are $35 against $68. Extra emails are $0.90 per 1,000 rather than $1.30.",
        "Logs improve by a wide margin too. Even free accounts keep 30 days of data, a period MailerSend reserves for its $110 plan. There’s no daily request cap either, though every team is held to 10 requests a second.",
        "What you’d give up is on the shared-work side. Resend’s templates are written in code, usually with React Email, so a colleague who isn’t a developer will need help to change them. Text messages aren’t part of it, and account data is stored in the United States rather than the EU. Going over also works in reverse: MailerSend bills extras by default, and Resend blocks them until an admin says otherwise.",
      ],
      features: [
        ["3,000 emails a month, up to 100 a day", "Free"],
        ["30 days of data", "Free"],
        ["Inbound email", "Free"],
        ["10 domains and 50,000 emails", "Pro, $20 a month"],
        ["Slack support", "Scale, $90 a month"],
        ["Dedicated IP", "Scale, plus $30 a month"],
      ],
      good: ["Over 40% cheaper at 50,000 emails", "A free plan six times larger", "A month of history at every price"],
      improve: ["$20 for an app that sends 4,000 emails", "Less friendly to people who don’t code", "No EU storage"],
      pick: "you’re a developer team past 14,000 emails a month, or tired of one-day history.",
      skip: "you rely on the drag-and-drop builder or send text messages. MailerSend is made for that.",
      wrap: "The natural upgrade when Hobby gets tight and $35 feels like a leap.",
    },
    {
      tool: "mailtrap",
      best: "The lowest price at 100,000 emails with a full dashboard",
      like: "100,000 emails for $30",
      body: [
        "Mailtrap’s Basic plan undercuts MailerSend by a surprising amount once you’re sending in volume. 50,000 emails cost $20 against $35, and 100,000 cost $30 against $68, less than half.",
        "It also gives small senders a kinder start. The free plan covers 4,000 emails a month at 150 a day, eight times MailerSend’s 500. An app that would pay $7 for Hobby could well run on Mailtrap for nothing.",
        "Its statistics are split by mailbox provider, so you can see if Outlook is rejecting messages that Gmail accepts. Webhooks are signed and inbound email works from the free plan, much as they do at MailerSend.",
        "Two things favor MailerSend. Its Starter plan keeps 7 days of history to Mailtrap Basic’s 5, and chat support starts there, where Mailtrap keeps live chat for Business at $85. Testing and marketing are also separate products at Mailtrap, each with a price, so be sure you’re comparing the parts you’d use. If you send real email and test with something else, the $30 figure is the whole story.",
      ],
      features: [
        ["4,000 emails a month", "Free"],
        ["Templates, webhooks and inbound email", "Free"],
        ["Statistics by mailbox provider", "Free"],
        ["Click tracking, 5 domains, 3 users", "Basic, from $15 a month"],
        ["Dedicated IP and live chat", "Business, from $85 a month"],
        ["Catching test emails", "Sandbox, sold separately from $17 a month"],
      ],
      good: ["The cheapest of these at 100,000, apart from Amazon", "A free plan big enough for a real small app", "A dedicated IP you can buy without a sales call"],
      improve: ["Three users on Basic, against five on Hobby", "Five days of logs", "New accounts have hourly sending limits"],
      pick: "you send 25,000 to 100,000 emails and want a lower bill without going near AWS.",
      skip: "you need SMS, WhatsApp or more than three logins at a low price. MailerSend Starter includes five users.",
      wrap: "Strong value for volume, with a free plan that’s worth trying first.",
    },
    {
      tool: "ses",
      best: "High volume when you have a developer to spare",
      like: "50,000 emails for the price of a sandwich",
      body: [
        "At $0.16 per 1,000 emails, Amazon SES makes 50,000 emails cost $8 and 500,000 cost $80. MailerSend’s Starter is $35 and $325 for the same volumes, so the saving goes from pleasant to significant as you grow.",
        "The first product you’d miss is the builder. SES stores templates that you upload through its API, and no visual editor was found. Every wording change would go through a developer unless you design emails somewhere else.",
        "The second is the activity view. SES reports events to other AWS services, and it’s up to you to collect them. If your colleagues are used to opening MailerSend to check on a message, plan to build a small page for them.",
        "Both services check new accounts before full sending. Amazon’s sandbox allows 200 emails a day to verified addresses, and a first answer comes within 96 hours. On the EU question they’re close: MailerSend stores data in Belgium, and SES lets you choose among several EU regions.",
      ],
      features: [
        ["API, SMTP and AWS SDKs", "Essentials, $0.16 per 1,000"],
        ["Deliverability insights", "Essentials, $0.16 per 1,000"],
        ["Inbound email", "Add-on, $0.10 per 1,000"],
        ["Dedicated IP", "Add-on, $24.95 a month"],
        ["Tenants for separate clients", "Enterprise, or an add-on"],
      ],
      good: ["About a quarter of Starter’s price at any size", "Dedicated IPs without an Enterprise contract", "No daily request plan to outgrow"],
      improve: ["No drag-and-drop editor", "Real setup work before the first email", "Help comes through AWS Support, which is separate"],
      pick: "you send 200,000 emails or more and your templates rarely change.",
      skip: "you chose MailerSend so that non-developers could take part. Mailtrap or AgentSendly will feel closer to it.",
      wrap: "A big saving for technical teams, and a poor swap for mixed ones.",
    },
  ],
  afterList: [
    {
      id: "bill-examples",
      title: "Three MailerSend bills, worked through",
      blocks: [
        { p: "**A membership site with 12,000 emails on Hobby.** 7,000 are extra. $7 + (7 × $1.50) = $7 + $10.50 = **$17.50**. Starter would be $35, so extras win by half. Check the request limit, though: 12,000 emails over 30 days is 400 a day, comfortably under 1,000." },
        { p: "**A software company with 60,000 emails on Starter.** $35 + (10 × $1.30) = $35 + $13 = **$48**. The 100,000 size costs $68, which only pays off past about 75,400 emails, since $33 ÷ $1.30 = 25.4 thousand extra." },
        { p: "**An agency with 14 client domains and 50,000 emails.** Starter includes 10 domains, and four more cost 4 × $4 = $16. $35 + $16 = **$51 a month**. Professional, with unlimited domains, is $110. You’d need ($110 − $35) ÷ $4 = 18.75 extra domains, so about 29 in total, before Professional wins on domains alone." },
      ],
    },
    {
      id: "hobby-or-starter",
      title: "Stay on Hobby or move to Starter?",
      blocks: [
        { p: "On price alone, Hobby is cheaper until extras reach $28. That’s $28 ÷ $1.50 = 18.7 thousand emails on top of the first 5,000, or about 23,700 a month. These signs usually appear sooner:" },
        {
          list: [
            "**You’re nearing 1,000 API requests on a busy day.** A single promotion can do it.",
            "**Customers ask about emails from last week.** Seven days of history starts on Starter.",
            "**You need a second domain and live chat.** One extra domain costs $4 on its own. With chat and split tests as well, Starter becomes the better buy.",
            "**The logo bothers you.** It’s removed from Starter up.",
          ],
        },
      ],
    },
    {
      id: "volume-table",
      title: "What the same volume costs elsewhere",
      blocks: [
        {
          table: {
            head: ["Emails a month", "MailerSend", "AgentSendly", "Resend", "Mailtrap", "Amazon SES"],
            rows: [
              ["4,000", "$7", "$15", "$20", "$0, within 150 a day", "$0.64"],
              ["10,000", "$14.50", "$15", "$20", "$15", "$1.60"],
              ["50,000", "$35", "$39", "$20", "$20", "$8"],
              ["100,000", "$68", "$59", "$35", "$30", "$16"],
              ["500,000", "$325", "No plan this size", "$350", "$300", "$80"],
            ],
          },
        },
        { p: "MailerSend is competitive at both ends and expensive in the middle. Between 25,000 and 100,000 emails is where a comparison is most likely to save you money." },
      ],
    },
    {
      id: "is-mailersend-worth-it",
      title: "Is MailerSend worth it?",
      blocks: [
        { p: "For a small project, yes. $7 with a visual builder, roles and EU storage is a lovely offer. For teams that use text messages as well as email, Starter also makes sense, because replacing it would take two services." },
        { p: "If you only send email in the tens of thousands, look around first. [MailerSend vs SendGrid](/blog/mailersend-vs-sendgrid) covers another common choice at 50,000, our [MailerSend alternatives](/blog/mailersend-alternatives) guide lists more, and there’s a separate guide to [the cheapest email APIs](/blog/cheapest-email-api)." },
      ],
    },
  ],
  faq: [
    ["Does MailerSend have a free plan?", "Yes, with 500 emails a month, 100 API requests a day and one domain. You’ll need to enter a card, which MailerSend says is there to prevent abuse."],
    ["Is MailerSend the same as MailerLite?", "They’re separate products with separate bills. MailerLite is for newsletters and is priced by subscribers. MailerSend is for transactional email and is priced by emails sent."],
    ["What happens if I exceed my MailerSend plan?", "Extra emails are charged per 1,000: $1.50 on Hobby and $1.30 on Starter and Professional, with lower rates from 250,000 emails. Daily API request limits still apply."],
    ["How much is SMS on MailerSend?", "Starter includes 100 messages and Professional 150, for the US and Canada. The rate beyond that couldn’t be confirmed for this guide, so check the pricing page before planning a campaign."],
    ["Can I try MailerSend Professional before paying?", "There’s a 14-day trial. It’s limited to 500 emails, so it’s good for exploring the features and less useful for testing volume."],
  ],
  close: [
    "If you’re on Hobby now, check two figures this week: your busiest day’s API requests and your total for the month. Under 600 requests and 20,000 emails, there’s no hurry to change anything.",
    "And if you do outgrow it, that’s good news in disguise. More emails usually means more people using the thing you made.",
  ],
};
