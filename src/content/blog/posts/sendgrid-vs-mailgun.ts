import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "sendgrid-vs-mailgun",
  keyword: "sendgrid vs mailgun",
  title: "SendGrid vs Mailgun: which one should you pick in 2027?",
  description: "SendGrid vs Mailgun compared on price at three volumes, logs, inbound email, EU data and team limits, with a clear pick for each kind of sender.",
  category: "Comparisons",
  intro: [
    "SendGrid and Mailgun look like twins from a distance. Both have an API and SMTP, both have been around for years, and both can carry millions of emails without blinking. If you’ve had their pricing pages open side by side and still can’t choose, that’s understandable.",
    "The difference shows up in what each one holds back. SendGrid’s first paid plan is generous with emails and tight on people. Mailgun starts you off with a lasting free plan and good tools for incoming mail, then keeps you to one domain and one day of logs until you pay more.",
    "So the useful question is which of those limits you’d run into first. This comparison goes through them one at a time, with the real costs at 10,000, 50,000 and 100,000 emails a month.",
  ],
  before: [
    {
      id: "short-answer",
      title: "The short answer",
      blocks: [
        { p: "**Choose SendGrid** if you mostly send, and you want a lot of email for little money. 50,000 emails cost $19.95 a month there, and 100,000 cost $34.95. It’s also the better fit if you’ll later need hundreds of teammates or separate senders in one account." },
        { p: "**Choose Mailgun** if email has to come back into your app, if your data should stay in the EU, or if you handle health data and need a provider that lists HIPAA. You’ll pay more per email, and you get those things much earlier." },
        { p: "If your needs are small and steady, one more point can settle it: Mailgun’s free plan has no end date, while SendGrid’s is a 60-day trial." },
      ],
    },
    {
      id: "side-by-side",
      title: "SendGrid and Mailgun side by side",
      blocks: [
        {
          table: {
            head: ["What to compare", "SendGrid", "Mailgun"],
            rows: [
              ["Free option", "100 emails a day for 60 days", "3,000 emails a month, up to 100 a day, no end date"],
              ["Searchable history", "3 days on Essentials, 7 on Pro", "1 day on Basic, 5 on Foundation, 30 on Scale"],
              ["People", "1 extra teammate on Essentials, 1,000 on Pro", "1 user on Free, unlimited from Foundation"],
              ["Receiving email", "Inbound Parse, posts each message to one address you set", "Routes with rules: 1 on Free, 5 on Basic"],
              ["Data in the EU", "Pro, with an EU subuser and a dedicated IP", "Choose US or EU from one account"],
              ["Dedicated IP", "1 included on Pro, from $89.95 a month", "Included at 100,000 emails and up"],
              ["Event webhooks", "Signed, retried for up to 24 hours", "Signed, retried for about 8 hours"],
              ["HIPAA", "Not eligible, no agreement", "Listed, agreement on eligible plans"],
            ],
          },
        },
        { p: "A webhook is a message the service sends to your app when something happens, such as a bounce. “Signed” means your app can check that it’s genuine before acting on it, and both companies handle that well." },
      ],
    },
  ],
  listTitle: "SendGrid and Mailgun, reviewed one at a time",
  listIntro: "Prices and limits come from each company’s own pages, checked in December 2026.",
  items: [
    {
      tool: "sendgrid",
      best: "High sending volume at a low price, run by a small or a very large team",
      like: "50,000 emails for $19.95 is hard to match among the big names",
      body: [
        "SendGrid is Twilio’s email service, and scale is the thing it does best. Twilio reports 205 billion emails a month across the platform. If you’re planning a big launch, you can be fairly sure the engine underneath won’t be your problem.",
        "Against Mailgun, its strongest card is the first paid plan. Essentials covers 50,000 emails for $19.95 and includes live chat, which Mailgun lists on its $90 plan. You also get dynamic templates (emails with blanks your code fills in) from the trial onward, where Mailgun asks you to reach Foundation at $35.",
        "The squeeze comes from the team side. Essentials allows one extra teammate, so a developer and a founder fit, and a support person doesn’t. The activity feed goes back three days, which means a customer who writes on Friday about Monday’s invoice is already out of reach unless you’ve saved the events yourself or bought the longer history add-on.",
        "Pro fixes much of that at $89.95 and adds a dedicated IP (a sending address nobody else uses), subusers and single sign-on. It’s a well-equipped plan. The awkward part is the distance to it, because the same 100,000 emails cost $34.95 one step below.",
      ],
      features: [
        ["API and SMTP", "Free trial"],
        ["Dynamic templates with an editor", "Free trial"],
        ["Inbound Parse for receiving email", "Free trial"],
        ["Live chat support", "Essentials, $19.95 a month"],
        ["Dedicated IP and subusers", "Pro, $89.95 a month"],
        ["2,500 address validations a month", "Pro, $89.95 a month"],
        ["EU sending and data", "Pro, $89.95 a month"],
      ],
      good: ["A low price per email at 50,000 and 100,000", "Templates and inbound parsing are there before you pay", "Pro has room for 1,000 teammates and many separate senders", "Failed webhooks are retried for a full day"],
      improve: ["Essentials lets you search the last 3 days and nothing older", "One extra teammate until you reach Pro", "Sending stops after day 60 unless you upgrade"],
      pick: "you send tens of thousands of emails a month, one or two people run the account, and you’d rather spend your budget on volume than on extras.",
      skip: "you need rules for incoming mail, EU storage without a $89.95 plan, or a free account that lasts. Mailgun covers all three.",
      wrap: "SendGrid gives you a lot of sending for the money, as long as a short history and a small team suit you.",
    },
    {
      tool: "mailgun",
      best: "Apps that receive email as well as send it, and teams with rules about where data lives",
      like: "Incoming mail can be sorted by rules before it ever reaches your code",
      body: [
        "Mailgun began in 2010 and has been part of Sinch since 2021. It’s built for developers first, and its best features are the ones around sending: routing mail that arrives, checking addresses before you write to them, and keeping data in the region you choose.",
        "Inbound routes are the clearest win here. You can write a rule that sends mail for `support@` to a person and posts mail for `orders@` to your app. SendGrid’s Inbound Parse can hand you the message too, but the sorting is then left to your own code. If your product has reply-by-email or a ticket inbox, that saves real work.",
        "Location is the second one. A single Mailgun account can send and store data in the US or the EU. It also lists HIPAA, PCI DSS and SOC 2 among its certificates and rules, which can shorten a long security questionnaire.",
        "What you give up is room on the cheaper plans. Basic is $15 for 10,000 emails, with one domain, one day of logs and no template builder. Most growing teams will treat Foundation as the true starting price, and at $35 for 50,000 emails that’s $15.05 a month above SendGrid.",
      ],
      features: [
        ["API, SMTP and signed webhooks", "Free"],
        ["One inbound route", "Free"],
        ["Five inbound routes and no daily limit", "Basic, $15 a month"],
        ["1,000 domains and unlimited users", "Foundation, $35 a month"],
        ["Template builder and 5 days of logs", "Foundation, $35 a month"],
        ["Single sign-on, phone and chat support", "Scale, $90 a month"],
      ],
      good: ["A free plan that stays free", "Rules for incoming mail on every plan", "US or EU storage from the same account", "A long list of compliance standards, HIPAA included"],
      improve: ["Logs vanish after 1 day on Free and Basic", "One sending domain until Foundation", "Going over on Basic is dear, at $1.80 for each extra 1,000"],
      pick: "you need replies and incoming messages to land in your app, or a customer has asked you to keep their email data in Europe.",
      skip: "you only send, and price per email decides it. SendGrid costs less from about 13,000 emails a month.",
      wrap: "Mailgun costs more for plain sending and earns it back when email needs to travel in both directions.",
    },
  ],
  afterList: [
    {
      id: "cost-at-three-volumes",
      title: "What you’d pay at three volumes",
      blocks: [
        { p: "Their plans don’t line up neatly, so it’s easier to compare the plan you’d really land on." },
        {
          table: {
            head: ["Emails a month", "SendGrid", "Mailgun"],
            rows: [
              ["10,000", "$19.95 (Essentials, with room for 50,000)", "$15 (Basic)"],
              ["50,000", "$19.95 (Essentials)", "$35 (Foundation)"],
              ["100,000", "$34.95 (Essentials) or $89.95 (Pro)", "$75 (Foundation) or $90 (Scale)"],
            ],
          },
        },
        { p: "At 10,000 emails Mailgun is about $5 cheaper. That lead is gone by 13,000 or so, because extra emails on Basic add up fast. At 50,000 SendGrid is well ahead, and by 100,000 SendGrid’s Essentials costs less than half of Mailgun’s Foundation. Compare the fuller plans, though, and it’s close to a tie: $89.95 against $90, both with a dedicated IP and single sign-on." },
        { p: "Busy months matter too. Mailgun prints its rate for extra emails, from $1.80 per 1,000 on Basic down to $1.10 on the larger plans. SendGrid also keeps sending and bills the extra, but its pricing page doesn’t show the rate, so it’s worth asking support before a big campaign." },
      ],
    },
    {
      id: "finding-a-lost-email",
      title: "Finding out what happened to an email",
      blocks: [
        { p: "Sooner or later a customer says an email never arrived. How far back you can look decides whether you answer in a minute or with an apology." },
        { p: "Neither company is generous on its first paid plan. SendGrid gives you three days, and Mailgun’s Basic gives you one. At around $90 the picture changes in Mailgun’s favour: Scale keeps 30 days of logs, while SendGrid’s Pro keeps seven." },
        { p: "There’s a good way around this with either one. Have your app save each webhook event to your own database, with the recipient, the event and the time. Both services sign their events and retry failed deliveries, so the record you build will be close to complete, and it can last as long as you like." },
      ],
    },
    {
      id: "building",
      title: "What your developer will notice",
      blocks: [
        { p: "The first hour is similar with both. You create a key, add DNS records for your domain and send a test. The details that differ tend to show up once you’re sending in batches or planning ahead." },
        { p: "SendGrid accepts up to 1,000 personalized versions of an email in one request, which suits a nightly digest or a statement run. You can schedule up to 72 hours ahead. Mailgun schedules 3 or 7 days ahead, depending on your plan, and has official libraries for Go, Node.js, PHP, Java and Python." },
        { p: "If you work with an AI coding tool, Mailgun is further along. Its open-source MCP server (a standard way for AI apps to use other tools) connects Claude, Cursor and others to your account. The one Twilio hosts searches documentation, so an assistant can read about SendGrid there but can’t send with it." },
      ],
    },
    {
      id: "growing-pains",
      title: "Teams, domains and separate senders",
      blocks: [
        { p: "It helps to picture your account a year from now. The shape of your business tells you which walls you’ll meet." },
        {
          list: [
            "**Several brands or websites.** Mailgun’s jump from one domain to 1,000 happens at $35 a month, so an agency or a multi-brand shop gets there cheaply.",
            "**A growing support team.** Mailgun has unlimited users from Foundation. On SendGrid, a third person means Pro.",
            "**Customers who send through you.** SendGrid’s subusers keep each sender’s activity and reputation apart, and they come with Pro. Mailgun’s own information page puts subaccounts on contract plans, so you’d need to talk to sales.",
            "**European customers with strict contracts.** SendGrid’s EU option needs a new EU subuser and a dedicated IP there, and existing subusers can’t be converted. With Mailgun, you pick the region when you add a domain.",
          ],
        },
      ],
    },
    {
      id: "switching",
      title: "How to switch between SendGrid and Mailgun",
      blocks: [
        { p: "These two are close enough in design that a move is mostly careful bookkeeping. The steps work in either direction." },
        {
          steps: [
            "**Export the people you shouldn’t email.** Save bounces, spam reports and unsubscribes from the old service and load them into the new one before the first send.",
            "**Verify your domain with the new service.** Each one signs with its own DKIM record (a DNS entry that proves an email is yours), so both can stay in place while you move.",
            "**Rebuild your templates.** Both use curly-brace placeholders such as `{{name}}`, so much of the HTML carries over. Send yourself each one, since conditions and loops can behave differently.",
            "**Rewrite the webhook handler.** Event names differ. A SendGrid `bounce` arrives from Mailgun as a permanent failure, and the signature check is different as well.",
            "**Move incoming mail on its own day.** Changing the MX record redirects every message at once, so choose a slow hour and keep the old setup ready for a few days.",
            "**Shift sending in stages.** Start with your lowest-risk email, then add the others over two or three weeks while you watch bounces.",
          ],
        },
      ],
    },
  ],
  faq: [
    ["Is Mailgun cheaper than SendGrid?", "Only at the small end. 10,000 emails cost $15 on Mailgun and $19.95 on SendGrid. From 50,000 a month SendGrid is cheaper, at $19.95 against $35."],
    ["Does Mailgun or SendGrid have a free plan?", "Mailgun does, with 3,000 emails a month and a limit of 100 a day. SendGrid offers a 60-day trial at 100 emails a day, and you need a paid plan after that."],
    ["Are SendGrid and Mailgun owned by the same company?", "No. SendGrid belongs to Twilio, and Mailgun belongs to Sinch. Mailjet is Mailgun’s sister product under Sinch, which is probably where the mix-up comes from."],
    ["Which has better deliverability, SendGrid or Mailgun?", "There’s no fair public number that settles it, because results depend heavily on your list, your domain setup and what you send. Both offer dedicated IPs around $90 a month, and both can deliver well for a careful sender."],
    ["Can I use SendGrid and Mailgun at the same time?", "Yes, and some teams keep a second service as a backup. Verify your domain in both, and copy bounces and unsubscribes between them so nobody gets an email they opted out of."],
    ["Is Mailgun HIPAA compliant?", "Mailgun lists HIPAA among the standards it supports. You’d still need its signed agreement, offered on eligible plans, and a careful setup, and this isn’t legal advice, so please check with someone qualified."],
  ],
  close: [
    "If you’re still torn, try writing down two numbers: how many people need a login, and how many days back your support team usually has to look. Those two will often choose for you faster than the feature lists can.",
    "And if neither feels right, the wider list of [SendGrid alternatives](/blog/sendgrid-alternatives) and the guide to [Mailgun pricing](/blog/mailgun-pricing) are good places to keep reading. Whichever you land on, you’ll be starting from a service that has carried a lot of important email before yours.",
  ],
};
