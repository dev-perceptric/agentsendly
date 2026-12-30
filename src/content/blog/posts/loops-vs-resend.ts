import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "loops-vs-resend",
  keyword: "loops vs resend",
  title: "Loops vs Resend: which one should you pick in 2027?",
  description: "Loops vs Resend compared need by need: cost for three kinds of SaaS company, workflows, templates, SMTP, limits, and when using both is best.",
  category: "Comparisons",
  intro: [
    "Loops and Resend turn up in the same conversations, usually when a software company is about three months old and needs to send its first real emails. Both have good taste, both look after developers, and both now claim the other’s territory: Loops sends transactional email, and Resend sends marketing.",
    "They still start from opposite ends. Loops asks “who are your users, and what should they hear from you?” Resend asks “what does your code need to send?” Nearly every difference below, the price included, follows from those two questions.",
    "So this comparison goes by need. Find the two or three that matter to you, and you’ll have your answer without reading a feature grid twice.",
  ],
  before: [
    {
      id: "quick-verdict",
      title: "Which one, in a few lines",
      blocks: [
        { p: "**Pick Loops** if you want onboarding series, product updates and receipts in one place, and someone who doesn’t write code will look after them. You’ll pay by subscribed contact and can send as often as you like." },
        { p: "**Pick Resend** if your emails are mostly triggered by your app, developers own them, and you have many more users than newsletter readers. You’ll pay by email for system messages, and by contact only for the people you market to." },
        { p: "**Use both** if you’re past the early stage and have a developer and a marketer who each want their own tool. It’s a common setup and doesn’t cost as much as it sounds. There’s a section on it further down." },
      ],
    },
    {
      id: "need-by-need",
      title: "Loops and Resend, need by need",
      blocks: [
        {
          table: {
            head: ["What you need", "Loops", "Resend"],
            rows: [
              ["A free start", "4,000 emails in any 30 days, to 1,000 contacts", "3,000 emails a month, up to 100 a day"],
              ["First paid step", "$49 for 5,000 contacts, unlimited emails", "$20 for 50,000 transactional emails"],
              ["Automated series", "Workflows with timers, branches and events, no published cap", "Automations, 10,000 runs free, then $0.0015 a run on paid plans"],
              ["Where templates live", "Designed in Loops, filled with your data", "In your code as React components, or stored in Resend"],
              ["Existing app with SMTP", "Needs templates made in Loops first", "Works as a normal SMTP service"],
              ["Receiving email", "Not found", "Yes, with 3 inboxes free"],
              ["History", "Not stated", "30 days on self-serve plans"],
              ["Dedicated IP", "Not found", "Scale, $30 a month extra"],
            ],
          },
        },
        { p: "“Not found” means it didn’t appear on the company’s pages when we read them in December 2026. If one of those rows decides it for you, a short email to their team is worth the wait." },
      ],
    },
  ],
  listTitle: "Loops and Resend, each on its own terms",
  listIntro: "Both reviews use each company’s own pricing and documentation, checked in December 2026.",
  items: [
    {
      tool: "loops",
      best: "SaaS teams where one person looks after everything users hear",
      like: "No feature is held back for a higher plan",
      body: [
        "Loops is email for software companies, and it’s arranged around the life of a user. Somebody signs up, an event arrives from your app, and a workflow welcomes them, waits, checks whether they’ve done the important thing, and writes again if they haven’t. Campaigns and transactional messages sit beside that, in the same style and with the same contact record.",
        "Next to Resend, the difference you’ll feel is who can use it. A founder or a marketer can build a trial series alone, with themes and components that keep each email on brand. Goals and experiments show whether it’s working. The developer’s part is mostly to send events and to trigger receipts.",
        "The price is easy to say aloud. Up to 1,000 contacts it’s free, 5,000 cost $49 a month, 10,000 cost $99 and 25,000 cost $199, with sending included. People who’ve unsubscribed don’t count. Users who’ve forgotten you but never unsubscribed do, and for a product with a big free tier that’s the number to watch.",
        "On the technical side, it’s friendly but particular. There’s an API, a JavaScript SDK, a command line tool and an MCP server. Transactional emails have to exist as Loops templates before you can send them, SMTP included, so your code can’t hand over a finished HTML message. The API allows about 10 requests a second for a team.",
      ],
      features: [
        ["Campaigns, segments and filters", "Free"],
        ["Workflows with timers, branches and events", "Free"],
        ["Transactional email by API or SMTP", "Free"],
        ["Goals and experiments", "Free"],
        ["Unlimited team members", "Free"],
        ["Unlimited emails, no Loops branding", "Growth, from $49 a month"],
        ["Migration help and priority support", "Enterprise, custom price"],
      ],
      good: ["Marketing and transactional email on one bill", "Non-developers can run it day to day", "Writing often doesn’t raise the cost", "Free for approved open source projects under 50,000 contacts"],
      improve: ["$49 is the first paid price, even with 1,100 contacts", "SMTP can’t accept ready-made emails", "Log history and support hours aren’t published"],
      pick: "you care as much about onboarding and retention as about delivery, and your list is mostly people who use the product.",
      skip: "you need to send finished HTML from code, receive email, or serve a huge free tier. Resend handles all three better.",
      wrap: "Loops feels like a small, well-run marketing department for a SaaS company.",
    },
    {
      tool: "resend",
      best: "Product engineers who want email to behave like the rest of their stack",
      like: "$20 covers 50,000 emails, whoever they go to",
      body: [
        "Resend is an email API with a lot of care in the details. You verify a domain, install a library for Node.js, Python, PHP, Ruby, Go or several others, and send. There’s no account review to wait for. If you use React, you can write emails as components and keep them beside the rest of your interface.",
        "Compared with Loops, it gives the developer more control and more information. Webhooks are signed and can be replayed. Sends can carry an idempotency key, so a retry doesn’t reach a customer twice. Mail that comes in is parsed and posted to your app. If something goes wrong, there are 30 days of data to look through.",
        "Marketing has grown into a real part of it, with broadcasts and automations, billed by contact: free for 1,000, $40 for 5,000 and $80 for 10,000, with no cap on sends. It’s capable, though a marketer who opens both tools in one afternoon will probably feel more looked after in Loops.",
        "Know the limits before launch day. Free stops at 100 emails a day. On Pro, sending stops at the monthly limit unless an admin has turned on pay-as-you-go, and blocked emails aren’t kept for later. Account data is stored in the United States, even if you send from Ireland.",
      ],
      features: [
        ["REST API, SMTP and official libraries", "Free"],
        ["React Email templates", "Free"],
        ["Receiving email, 3 inboxes", "Free"],
        ["Broadcasts to 1,000 contacts", "Free"],
        ["Automations", "Free, 10,000 runs"],
        ["No daily limit, 10 domains", "Pro, $20 a month"],
        ["Slack support, optional dedicated IP", "Scale, $90 a month"],
      ],
      good: ["Low, predictable cost for app email", "Works with old and new apps alike, by API or SMTP", "SOC 2 Type II on every plan", "Clear, signed webhooks"],
      improve: ["100 emails a day until you pay", "Marketing is a second charge", "Less comfortable for people who don’t code"],
      pick: "you want system email that’s cheap, observable and close to your code, and marketing is a small extra for now.",
      skip: "you want a marketer to own lifecycle email without asking for help. Loops was made for exactly that person.",
      wrap: "Resend feels like a well-kept library with a dashboard attached, and developers tend to love it for that.",
    },
  ],
  afterList: [
    {
      id: "three-companies",
      title: "What three SaaS companies would pay",
      blocks: [
        { p: "The two price lists can’t be compared line by line, because one counts people and the other counts emails and people. Examples make it clearer." },
        {
          table: {
            head: ["Company", "Loops", "Resend"],
            rows: [
              ["A: 900 users, all on the newsletter, 2,900 emails a month in total", "$0", "$0, if no day passes 100 transactional emails"],
              ["B: 5,000 subscribed contacts, 30,000 system emails", "$49", "$60 ($20 plus $40)"],
              ["C: 40,000 users, 4,000 on the newsletter, 90,000 system emails", "$49 to $249, see below", "$75 ($35 plus $40)"],
            ],
          },
        },
        { p: "**Company A** can use either for free. With Resend, the daily cap is the thing to watch. With Loops, it’s the 1,000th contact." },
        { p: "**Company B** saves $11 a month with Loops, and gets the workflows that go with it. If it writes often, the gap widens in Loops’ favor on convenience, since neither tool charges more for extra marketing emails." },
        { p: "**Company C** needs care. Loops counts subscribed contacts. If the 36,000 other users are stored as unsubscribed from marketing and only get system email, the count is 4,000 and the price is $49. If they’re imported as subscribed, 40,000 contacts fall under the $249 tier. The same company could pay five times as much because of one column in a spreadsheet, so check how people are marked before you import." },
      ],
    },
    {
      id: "building",
      title: "Building with each one",
      blocks: [
        { p: "In Resend, a developer usually writes the email. The template sits in the repository, a pull request shows what changed, and the API receives finished HTML or a React component. You can also store templates on Resend’s side. The result is precise and testable, and changing a sentence means a deploy if you keep it in code." },
        { p: "In Loops, the email is made in the editor and gets an ID. Your code sends that ID, an address and some values. The developer’s work is smaller and ends sooner. In exchange, nothing in your code shows what the email says, so agree on who may edit a template that customers rely on, such as a receipt." },
        {
          list: [
            "**Moving an existing app:** Resend is quicker. Change the SMTP settings or the API call, and send the HTML you already have.",
            "**Starting from nothing:** Loops may be quicker, because the design work is done for you.",
            "**Working with AI tools:** both have an MCP server. Resend’s can also read incoming mail and manage domains, so be careful which key you give it.",
            "**Languages:** Resend lists official libraries for nine or more. Loops has one for JavaScript, and its API works from any language.",
          ],
        },
      ],
    },
    {
      id: "lifecycle",
      title: "Onboarding, updates and other lifecycle email",
      blocks: [
        { p: "This is where Loops is ahead. Take a trial reminder that should go out on day 10, only to people who haven’t added a card, and stop the moment they do. In Loops that’s a workflow with an event, a timer and a branch, and there’s a goal to tell you how many people upgraded." },
        { p: "Resend’s automations can run series as well. They’re billed by run after the first 10,000, and at $0.0015 each, another 10,000 runs cost $15. For two or three simple series that’s fine. If lifecycle email is a weekly activity for someone at your company, Loops gives them a better workshop." },
        { p: "Neither lists SMS. If you’ll want texts or push in the same journey, look at the tools in our [Loops alternatives](/blog/loops-alternatives) before you settle." },
      ],
    },
    {
      id: "when-things-break",
      title: "Finding out what went wrong",
      blocks: [
        { p: "“I never got the email” is a message every software company receives. With Resend you have 30 days of data, signed webhook events for each step, and missed events you can replay. A developer can answer most questions in a minute or two." },
        { p: "Loops blocks hard bounces and complaints for you and has webhooks. How long its logs go back isn’t stated on the pages we read, so ask, or save webhook events in your own database from the start. That’s a good habit with either tool, since a customer’s question can easily be older than a month." },
        { p: "For support, Resend answers tickets on every plan, adds deliverability help on Pro and Slack on Scale. Loops doesn’t publish support hours for Free and Growth, and offers priority support on Enterprise." },
      ],
    },
    {
      id: "using-both",
      title: "Using Loops and Resend together",
      blocks: [
        { p: "Many teams end up here, and it’s a sound arrangement. Resend sends whatever the app needs at once: sign-in links, receipts, alerts. Loops sends what a person decided to say: onboarding, updates, win-back emails. For company C above, that would be $35 for Resend plus $49 for Loops, or $84 a month, with each team in the tool that suits it." },
        {
          list: [
            "**Give each its own subdomain**, such as `app.` for Resend and `hello.` for Loops. A campaign that draws complaints then does less harm to your sign-in links.",
            "**Decide where the welcome email lives.** It’s the one both teams will claim. If it contains a confirmation link, keep it in Resend.",
            "**Share the bad news.** When an address bounces in one tool, block it in the other through a webhook.",
          ],
        },
        { p: "If you’d like system email that non-developers can edit and don’t need workflows there, [AgentSendly](/signup) is another option for the first half. It has a visual editor for the whole team, though it costs more than Resend, at $59 for 100,000 emails against $35, and it’s a newer service." },
      ],
    },
    {
      id: "switching",
      title: "Switching from one to the other",
      blocks: [
        {
          steps: [
            "Verify your domain with the new service and leave the old DNS records in place. Both can send while you move.",
            "Export contacts with their subscription status and properties. Import people who opted out as opted out, and people who bounced as blocked.",
            "From Resend to Loops: rebuild each transactional email as a template, note its new ID and list the values it needs. From Loops to Resend: save each email’s HTML, or rewrite it as a component if you use React.",
            "Point one low-risk email at the new service, such as a weekly summary, and compare deliveries for several days.",
            "Move workflows next. Stop new entries in the old tool, let people inside finish, and start new users in the new one.",
            "Update your webhook handler, because the event names and signature checks are different.",
            "Move sign-in and password emails last, at a quiet hour, with someone ready to switch back.",
          ],
        },
      ],
    },
  ],
  faq: [
    ["Is Loops better than Resend?", "For lifecycle email run by a founder or marketer, usually yes. For transactional email run by developers, Resend is usually the better fit. They overlap in the middle, and many companies use both without any trouble."],
    ["Can Loops replace Resend for transactional email?", "Often it can. It sends transactional email on every plan, unlimited on Growth. The condition is that every email is made as a template in Loops. If your app builds its own HTML or needs to receive mail, Resend remains the easier choice."],
    ["Can Resend replace Loops for marketing?", "For newsletters and simple series, yes. It has broadcasts and automations, with contacts billed from $40 a month above the first 1,000. Teams that build many branching workflows will likely miss Loops’ editor and goals."],
    ["Which one has the better free plan?", "Loops allows more emails, 4,000 in 30 days against 3,000 a month, and has no daily cap listed. It stops at 1,000 contacts. Resend doesn’t limit how many people your system emails go to, and it does stop at 100 a day."],
    ["Does Loops use React Email?", "Loops emails are made in its own editor, with themes and components. If writing emails in React is important to you, Resend is the natural home for it. React Email is open source, and its HTML also works with most other email APIs."],
    ["Which is cheaper at 100,000 emails a month?", "If those are system emails, Resend at $35. If they’re marketing emails to 5,000 people, both allow unlimited marketing sends: Loops costs $49 with transactional email included, and Resend’s marketing plan costs $40 on its own."],
  ],
  close: [
    "Try this before you sign up for anything. List every email you want to send in the next three months and mark each one “the app decides” or “we decide”. If most say the first, start with Resend. If most say the second, start with Loops. If it’s an even split, begin with the free plan of each.",
    "Either way you’re choosing between two good tools, and a change later is a few days’ work. Your first users will remember a clear, kind email far longer than the service that carried it.",
  ],
};
