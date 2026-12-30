import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailgun-pricing",
  keyword: "mailgun pricing",
  title: "Mailgun pricing in 2027: plans, limits and cheaper options",
  description: "Mailgun plans from Free to Scale, what extra emails and IPs cost, the exact point where upgrading gets cheaper, and four options to compare.",
  category: "Pricing",
  intro: [
    "Say your app outgrew Mailgun’s free plan last month. Basic is $15, Foundation is $35, and the two look similar until you notice that one keeps your logs for a day and the other for five. Choosing between them takes more than a glance at the volume.",
    "Mailgun’s prices are fair for what it does, and its inbound email tools are among the most flexible around. The costs that catch people out sit in the small print: the rate for extra emails, the price of a second IP, and features that wait for a higher plan.",
    "Below you’ll find each of those numbers, the volume at which moving up a plan becomes cheaper than paying for extras, and four alternatives judged on the same emails.",
  ],
  before: [
    {
      id: "what-it-costs",
      title: "What Mailgun costs in 2027",
      blocks: [
        { p: "Paid plans start at **$15 a month for 10,000 emails**. A growing product usually lands on Foundation, at **$35 for 50,000**, because that’s where a second sending domain and the template builder begin. Scale is **$90 for 100,000** and adds live support and 30 days of logs." },
        {
          table: {
            head: ["Plan", "Price", "Emails a month", "Domains", "Logs kept", "Extra emails, per 1,000"],
            rows: [
              ["Free", "$0", "3,000, up to 100 a day", "1", "1 day", "Not listed"],
              ["Basic", "$15", "10,000", "1", "1 day", "$1.80"],
              ["Foundation 50k", "$35", "50,000", "1,000", "5 days", "$1.30"],
              ["Foundation 100k", "$75", "100,000", "1,000", "5 days", "$1.10"],
              ["Scale 100k", "$90", "100,000", "1,000", "30 days", "$1.10"],
              ["Enterprise", "Custom", "Agreed with sales", "Agreed with sales", "Agreed with sales", "Agreed with sales"],
            ],
          },
        },
        { p: "Foundation and Scale both come with the first month free. Larger sizes exist, but their prices sit behind a slider on Mailgun’s site and couldn’t be confirmed for this guide, so you won’t find a guess here." },
      ],
    },
    {
      id: "who-each-plan-suits",
      title: "Who each plan suits",
      blocks: [
        {
          list: [
            "**Free** works for a hobby project. Until you add a card, it only sends to up to 5 approved addresses, which surprises people on launch day.",
            "**Basic** removes the daily limit and raises inbound routes (rules for handling incoming mail) from 1 to 5. Think of it as Free with more volume, since you still have one domain and one day of logs.",
            "**Foundation** is where Mailgun becomes comfortable for a team. Users are unlimited, you can run up to 1,000 domains, and the content of messages is stored for a day.",
            "**Scale** is for companies with a support desk and a security checklist: single sign-on, phone and chat support, 5,000 address checks and pools of dedicated IPs.",
          ],
        },
      ],
    },
    {
      id: "small-print",
      title: "The charges that sit outside the plan",
      blocks: [
        { p: "Your base plan covers the sending. These are the items that can appear next to it:" },
        {
          list: [
            "**Extra emails.** At $1.80 per 1,000, going over on Basic costs more per email than the plan itself does ($15 ÷ 10 = $1.50).",
            "**Dedicated IPs.** One is included at 100,000 emails and up. Each additional one is $59 a month.",
            "**Address checks.** Validating an email address before you send costs $1.20 per 100, or $0.80 on Scale. Checking a list of 20,000 at the standard rate would be 200 × $1.20 = $240, so it pays to check new sign-ups only.",
            "**Inbox testing.** Inbox placement and reputation monitoring belong to Optimize, a separate product with its own price.",
          ],
        },
      ],
    },
  ],
  listTitle: "Options that can cost less than Mailgun",
  listIntro: "Four services compared with Mailgun at the same volumes. Amazon SES is cheaper at every size, and the other three win at particular volumes. All prices come from the companies’ own pages, checked in December 2026.",
  items: [
    {
      tool: "agentsendly",
      best: "Basic-sized senders who want an editor included",
      like: "The email editor is there on the first plan",
      body: [
        "AgentSendly and Mailgun Basic cost the same: $15 a month for 10,000 emails. What you get for it differs, and that’s where the comparison gets interesting.",
        "Mailgun saves its template builder and extra domains for Foundation at $35. AgentSendly includes a visual editor, templates and unlimited domains at every level, so a small product with two or three domains can stay at $15. You’d fill in data fields such as `{{order_total}}` from your code, and a send is refused if a value is missing, so nobody receives a receipt with a blank where the price should be.",
        "Further up, the numbers cross over. 50,000 emails are $39 against Mailgun’s $35, and 100,000 are $59 against $75 on Foundation. The first of those favors Mailgun slightly, the second AgentSendly by $16 a month.",
        "Incoming mail is the clearest reason to stay with Mailgun. AgentSendly can pass replies to your app as webhooks, but it doesn’t have Mailgun’s routing rules. It has no published security certificates either, where Mailgun lists many. Going over works differently as well: Mailgun bills $1.80 per 1,000 on Basic, and AgentSendly stops sending until you upgrade or the month ends.",
      ],
      features: [
        ["Visual editor and templates", "Free"],
        ["Unlimited sending domains", "Free"],
        ["Replies delivered to your app as webhooks", "Free"],
        ["Keys with scopes you choose", "Free"],
        ["Test key that can’t reach customers", "Free"],
        ["Contacts, segments and campaigns", "10k plan, $15 a month"],
      ],
      good: ["Same price as Basic, with the editor and more domains", "$16 a month under Foundation at 100,000 emails", "No bill for going over"],
      improve: ["100 free emails a month, against Mailgun’s 3,000", "New workspaces start at 1,000 emails a day, doubling weekly", "No EU region choice or dedicated IP to offer"],
      pick: "you’re on Basic and the only thing pulling you toward Foundation is the template builder or a second domain.",
      skip: "you depend on inbound routes or need a HIPAA-ready vendor. Mailgun is the better home for both.",
      wrap: "It makes the $15 step go further, provided sending is most of what you do.",
    },
    {
      tool: "resend",
      best: "Lower prices at 50,000 and 100,000",
      like: "100,000 emails for $35",
      body: [
        "Of the four, Resend is the most direct saving for a developer team. It charges $20 for 50,000 emails where Foundation charges $35, and $35 for 100,000 where Foundation charges $75. A year at the larger size comes to $480 less.",
        "It’s a newer service with a tidy API, official libraries in most popular languages and React Email for writing templates as components. Received emails can be posted to your webhook, although they count toward your monthly total.",
        "The free plans match on volume, at 3,000 emails a month and 100 a day. Resend’s is roomier in other ways: three domains instead of one, and 30 days of data instead of a single day. If you’ve ever tried to trace a missing email with Mailgun’s one-day log, that alone may decide it.",
        "Mailgun still has the edge on where data lives. You can send and store in the EU from the same account, whereas Resend sends from several regions but keeps account data in the United States. Extras are a little cheaper here too, at $0.90 per 1,000, and they stay switched off until an admin allows them.",
      ],
      features: [
        ["API, SMTP and official libraries", "Free"],
        ["30 days of data", "Free"],
        ["Inbound email by webhook", "Free"],
        ["10 domains and no daily cap", "Pro, $20 a month"],
        ["Dedicated IP", "Scale at $90, plus $30 a month"],
        ["Single sign-on", "Scale at $90, plus $150 a month"],
      ],
      good: ["$15 to $40 a month less at common volumes", "A month of history from the first day", "Spending stops at a cap you set"],
      improve: ["Nothing between Free and $20, so 5,000 emails cost more than on Basic", "No EU data storage", "Single sign-on costs far more than on Mailgun Scale, where it’s included"],
      pick: "you send 50,000 to 100,000 emails and want the price to drop without giving up a modern API.",
      skip: "you need EU storage, HIPAA terms or included single sign-on. Mailgun covers those.",
      wrap: "For most product teams on Foundation, this is the first quote to compare.",
    },
    {
      tool: "postmark",
      best: "Support teams who live in the logs",
      like: "History that outlasts Mailgun’s top plan",
      body: [
        "Postmark won’t shrink your invoice at 50,000 emails. It charges $55 there on Basic, which is $20 more than Foundation. It belongs in this comparison because of what a small sender gets for the same $15.",
        "At 10,000 emails, both services charge $15 and both bill extras at $1.80 per 1,000. Mailgun gives you a single domain and one day of logs. Postmark gives you 5 domains and 45 days of history with full message content. Mailgun’s longest log, on the $90 Scale plan, is 30 days.",
        "There’s a philosophy behind that. Postmark reviews every new account by hand and keeps bulk email in a separate stream, which protects the shared IPs your sign-in codes travel on.",
        "Watch one detail if your app receives email. Postmark’s Free and Pro plans support inbound, and Basic doesn’t. You’d want Pro at $16.50, which is still less than half the price of Foundation. Remember that received messages count toward your total there, so a busy support address can use up a good part of the 10,000 before your app sends anything.",
      ],
      features: [
        ["Templates with an editor", "Free"],
        ["Full message history for 45 days", "Free"],
        ["10,000 emails with 5 domains", "Basic, $15 a month"],
        ["Inbound email at 10,000 emails", "Pro, $16.50 a month"],
        ["History for up to 365 days", "Pro, from $5 a month extra"],
        ["DMARC monitoring", "From $14 a month per domain"],
      ],
      good: ["Much longer history at the same entry price", "Weekday live chat without a $90 plan", "Shared IPs kept clean by careful vetting"],
      improve: ["More expensive than Foundation from 50,000 up", "No HIPAA agreement and US storage only", "Webhooks can’t be verified with a signature"],
      pick: "you send about 10,000 emails and keep running out of log history.",
      skip: "you’re in healthcare or need data in Europe. Mailgun handles both, and Postmark says plainly that it isn’t HIPAA compliant.",
      wrap: "The better $15 plan for anyone who answers “where’s my email?” for a living.",
    },
    {
      tool: "ses",
      best: "Cutting the cost of large, steady volume",
      like: "No tiers to outgrow",
      body: [
        "With Amazon SES you leave plans behind altogether. Each 1,000 emails cost $0.16 on Essentials, so there’s no size to choose and no overage rate waiting past the edge.",
        "Compare the same 100,000 emails: $75 on Mailgun Foundation, $16 on SES. Receiving email is a separate charge of $0.10 per 1,000, and data adds $0.12 per GB. Even with both, the bill stays far below a Mailgun plan.",
        "The two products aren’t doing the same job, though. Mailgun posts events to your webhook and retries for about eight hours. SES hands them to other AWS services such as SNS, which you connect yourself. Mailgun’s routes parse an incoming message for you, while SES can save the raw mail to storage or pass it to a function you write.",
        "Address checks show the same pattern on price: $0.01 each on SES against $1.20 per 100 at Mailgun, close enough that the difference is small unless you check in bulk. The savings on sending are what should drive this decision, and they grow with every email.",
      ],
      features: [
        ["Sending by API or SMTP", "Essentials, $0.16 per 1,000"],
        ["Event publishing to AWS services", "Essentials"],
        ["Inbound email", "Add-on, $0.10 per 1,000"],
        ["Address validation", "Add-on, $0.01 each"],
        ["Managed IPs and address validation together", "Pro, $105 a month plus usage"],
      ],
      good: ["Roughly a fifth of Foundation’s price at 100,000 emails", "On AWS’s list of HIPAA-eligible services", "Many regions, including several in the EU"],
      improve: ["No ready-made log you can search", "You write and maintain the inbound handling", "A sandbox holds new accounts to 200 emails a day until AWS approves you"],
      pick: "you send 100,000 emails or more each month and already run things on AWS.",
      skip: "you rely on Mailgun’s routes today. Rebuilding them could cost more than the savings.",
      wrap: "The cheapest line on the invoice, with some engineering attached.",
    },
  ],
  afterList: [
    {
      id: "three-bills",
      title: "Three real-sized Mailgun bills",
      blocks: [
        { p: "**14,000 emails on Basic.** The plan covers 10,000, and 4,000 are extra. $15 + (4 × $1.80) = $15 + $7.20 = **$22.20**. That’s still below Foundation, so on cost alone you’d stay put." },
        { p: "**60,000 emails on Foundation.** You’re 10,000 over the 50k size. $35 + (10 × $1.30) = $35 + $13 = **$48**. Moving to the 100k size would cost $75, so paying for extras is cheaper by $27." },
        { p: "**120,000 emails with two dedicated IPs.** On Foundation 100k, the extra 20,000 cost 20 × $1.10 = $22. One IP is included and the second is $59. $75 + $22 + $59 = **$156**. On Scale the same setup is $90 + $22 + $59 = **$171**, and the extra $15 buys 30 days of logs, single sign-on and phone support. At this size, that’s good value." },
      ],
    },
    {
      id: "when-to-upgrade",
      title: "When does upgrading get cheaper?",
      blocks: [
        { p: "There’s a volume where the next plan costs less than your extras. You find it by dividing the gap in price by the overage rate." },
        {
          table: {
            head: ["Moving from", "To", "The sum", "Upgrade once you pass about"],
            rows: [
              ["Basic, $15", "Foundation 50k, $35", "$20 ÷ $1.80 = 11.1 thousand extra", "21,100 emails a month"],
              ["Foundation 50k, $35", "Foundation 100k, $75", "$40 ÷ $1.30 = 30.8 thousand extra", "80,800 emails a month"],
            ],
          },
        },
        { p: "Cost isn’t the only trigger. Many teams move to Foundation well before 21,100 emails because one day of logs makes support difficult. That’s a perfectly good reason to spend the extra $20." },
      ],
    },
    {
      id: "pay-less",
      title: "Ways to pay less without leaving",
      blocks: [
        {
          list: [
            "**Start with the free month.** Foundation and Scale both offer one, so time it for your launch or busiest season.",
            "**Record events on your side.** If you want Scale only for its logs, saving webhook events to your database costs far less than the $55 step from Foundation 50k.",
            "**Check addresses at sign-up.** One check on a new address costs about a cent. Checking an old list again every quarter adds up quickly.",
            "**Look at your size each quarter.** Seasonal apps often sit on a larger plan for months after the rush has passed.",
          ],
        },
      ],
    },
    {
      id: "value",
      title: "Is Mailgun good value?",
      blocks: [
        { p: "It is when you use what makes it different: inbound routing, a choice of US or EU storage, and a compliance list that includes HIPAA. Those are hard to find together at $35 a month. (If health data is involved, have your own adviser read the agreement. Nothing here is legal advice.)" },
        { p: "If you only send receipts and password resets, you’re paying for depth you may never touch. The [Mailgun and Resend comparison](/blog/resend-vs-mailgun) covers the most common switch, [Mailgun against Amazon SES](/blog/mailgun-vs-amazon-ses) looks at the largest saving, and there’s a longer list of [Mailgun alternatives](/blog/mailgun-alternatives) if neither fits." },
      ],
    },
  ],
  faq: [
    ["Does Mailgun have a free plan?", "Yes, with 3,000 emails a month and up to 100 a day. It includes one domain, one inbound route and one day of logs. Without a card on file, you can only send to up to 5 approved addresses."],
    ["How much are extra emails on Mailgun?", "Between $0.75 and $1.80 per 1,000, depending on the plan. Basic is the most expensive at $1.80, Foundation 50k is $1.30, and Scale falls from $1.10 at 100,000 emails to $0.75 at 500,000."],
    ["What’s the difference between Mailgun Foundation and Scale?", "Foundation gives you volume, domains and templates. Scale adds 30 days of logs instead of 5, single sign-on, send time optimization, 5,000 address checks and live support by phone and chat."],
    ["Does Mailgun charge for received emails?", "The number of inbound routes grows with your plan: 1 on Free, 5 on Basic and full use on Foundation. Whether received messages also count toward your monthly volume couldn’t be confirmed for this guide, so ask Mailgun if you receive a lot."],
    ["How much is a dedicated IP on Mailgun?", "One is included at 100,000 emails a month and up, and it can be added from 50,000. Extra IPs cost $59 a month each."],
  ],
  close: [
    "Try this before your next renewal: open your usage page, take the average of the last three months, and place it in the upgrade table above. It takes a couple of minutes and settles the plan question for most people.",
    "If the answer turns out to be a different service, move one low-risk email first and leave Mailgun running beside it. A calm switch is worth more than a quick one.",
  ],
};
