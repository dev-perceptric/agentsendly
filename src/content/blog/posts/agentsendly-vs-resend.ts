import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "agentsendly-vs-resend",
  keyword: "agentsendly vs resend",
  title: "AgentSendly vs Resend: which one should you pick in 2027?",
  description: "AgentSendly keeps emails on a visual canvas, Resend keeps them in React. Compare the two on price, free plans, AI agents, logs, limits and campaigns.",
  category: "Comparisons",
  intro: [
    "Who writes the emails in your company? If the honest answer is “whichever developer is free”, this will be a short decision. If it’s a designer, a founder or a support lead who has to ask a developer every time, it gets more interesting.",
    "AgentSendly and Resend are both young services with a clean API, SMTP and good support for AI agents. They part ways on the email itself. Resend is happiest when it’s a React component in your repository. AgentSendly keeps it on a visual canvas that anyone on the team can open, and your code sends only the data.",
    "Resend is also cheaper at most volumes and has a longer list of features, and this comparison won’t hide that. What you’ll find below is where each one makes sense, and for whom.",
  ],
  before: [
    {
      id: "choose-by-team",
      title: "Choose by who owns the email",
      blocks: [
        { p: "**Resend is the better choice for most teams made up of developers.** It costs $20 for 50,000 emails where AgentSendly costs $39. Its free plan covers 3,000 emails a month against 100, and it has official libraries and inboxes an AI agent can work in, which AgentSendly doesn’t offer." },
        { p: "**AgentSendly is worth its higher price when non-developers look after the words.** A changed sentence doesn’t need a release, and a send is refused if a value like the customer’s name is missing, so nobody receives “Hi {{first_name}}”. Every plan has unlimited teammates and up to 20 domains, which helps small agencies and studios." },
        { p: "Price and people are the two levers here. If yours point in different directions, the sections on editing and cost should help you weigh them." },
      ],
    },
    {
      id: "at-a-glance",
      title: "AgentSendly and Resend at a glance",
      blocks: [
        {
          table: {
            head: ["Area", "AgentSendly", "Resend"],
            rows: [
              ["How you design", "Visual canvas, templates or your own HTML", "React Email, dashboard templates or your own HTML"],
              ["Free plan", "100 emails a month", "3,000 a month, up to 100 a day"],
              ["Connecting", "REST API, SMTP, MCP server", "REST API, SMTP, MCP server, SDKs in 9 languages"],
              ["Domains", "20 on every plan", "3 on Free, 10 on Pro, 1,000 on Scale"],
              ["Scheduling", "Up to 7 days ahead", "Up to 30 days ahead"],
              ["Batch size", "100 emails", "100 emails"],
              ["Automations", "Included, from the $15 plan", "Included, with 10,000 runs on Free"],
              ["Dedicated IP", "None", "Scale, $30 a month extra"],
              ["At your limit", "Sending stops until you upgrade or the month ends", "Sending stops unless you allow paid extras"],
            ],
          },
        },
        { p: "Several rows are the same or close to it, and that’s useful to know too. Either service will let an AI assistant send for you, keep a retry from causing a double send for 24 hours, and pass replies to your app." },
      ],
    },
  ],
  listTitle: "The two services, reviewed",
  listIntro: "The same questions were put to both: who it’s for, how the work feels, and what would make you regret it.",
  items: [
    {
      tool: "agentsendly",
      best: "Products where designers, founders or support staff change the emails",
      like: "The words live outside your code, so fixing one doesn’t need a release",
      body: [
        "AgentSendly is an email service for apps and AI agents, built around a visual editor. You lay out a receipt on a canvas and mark the parts that change, such as `{{name}}` or `{{total}}`. Your app then calls the API with the template and those values. When somebody rewrites the closing line, the next receipt has it.",
        "The missing-value check is a small thing that prevents an embarrassing one. If your code forgets to send the order number, the email is refused and you see an error, where many tools would deliver the gap to your customer. For teams whose templates change often, that’s a real safety net.",
        "AI agents get similar care. Keys and connected apps have scopes that you choose, so an assistant in Claude, ChatGPT or Cursor can be allowed to look up emails and nothing more. A test key accepts requests and leaves customers alone, which is handy while you’re still writing prompts.",
        "Next to Resend, it’s the smaller product. There’s no SDK, so you call the API directly. Sign-up forms and dedicated IPs are missing, and automations need a paid plan. New workspaces begin at 1,000 emails a day, doubling each week. And it’s a newer name with a shorter track record, which is a fair reason to be careful with critical mail.",
      ],
      features: [
        ["Visual editor and templates", "Free"],
        ["REST API, SMTP and MCP server", "Free"],
        ["Unlimited teammates, up to 20 domains", "Free"],
        ["Signed webhooks and replies sent to your app", "Free"],
        ["Keys with scopes, plus a test key", "Free"],
        ["Audience and campaigns", "10k plan, $15 a month"],
      ],
      good: ["Anyone can edit an email without touching the repository", "Incomplete emails are stopped before they leave", "All plans have the same tools, so upgrading only adds volume", "There’s never a charge for going over"],
      improve: ["Costs almost twice as much as Resend at 50,000 emails", "100 free emails a month disappear quickly", "No code libraries, and automations only on paid plans"],
      pick: "you want the people who write your emails to edit them directly, and you’d like tight control over what an AI agent may do.",
      skip: "you’re all developers, you count every dollar, or you want to try automations before you pay. Resend is stronger on each.",
      wrap: "AgentSendly earns its place when the email belongs to the whole team, and is harder to justify when it belongs to developers alone.",
    },
    {
      tool: "resend",
      best: "Developer-led teams that want range and a low price",
      like: "It keeps adding features without losing its simple core",
      body: [
        "Resend gives developers the workflow they already know. Emails are React components, changes go through pull requests, and official libraries cover Node.js, Python, Go and six more languages. If your team prefers everything in Git, this will feel right within minutes.",
        "It has the broader feature set of the two by some distance. Automations can run a welcome series. Hosted inboxes keep conversations in threads. Scheduling reaches 30 days ahead. On Scale you can add a dedicated IP or single sign-on. If you expect to need several of those, starting here saves a move later.",
        "The numbers are friendly too. 3,000 free emails a month will carry many side projects for a long time, and 100,000 emails cost $35 against AgentSendly’s $59. Marketing contacts are billed apart, starting free for the first 1,000, so check that part if you plan to run campaigns.",
        "Its weak side is the one AgentSendly aims at. Dashboard templates exist, but the product’s heart is code, and a non-developer may still end up asking someone to change a React file. The free plan’s 100-a-day cap can also surprise you on a busy morning.",
      ],
      features: [
        ["React Email and dashboard templates", "Free"],
        ["Official SDKs in 9 languages", "Free"],
        ["Automations, 10,000 runs included", "Free"],
        ["Hosted MCP server and 3 inboxes", "Free"],
        ["10 domains, no daily limit", "Pro, $20 a month"],
        ["Dedicated IP and single sign-on as add-ons", "Scale, $90 a month"],
      ],
      good: ["The better price at nearly every volume", "A free plan you could run a small product on", "Libraries, guides and examples for most stacks", "SOC 2 Type II and an established user base"],
      improve: ["Code-first emails leave non-developers waiting", "Domains are limited to 10 until you pay $90", "Campaigns to contacts are charged on top"],
      pick: "you have developers in charge of email, you want official SDKs, or you need a proper free plan while you grow.",
      skip: "you’re tired of shipping a release to fix a typo and want your colleagues to do it. AgentSendly is designed around that problem.",
      wrap: "Resend is the safer default for developers, with a lower price and more room to grow into.",
    },
  ],
  afterList: [
    {
      id: "changing-a-sentence",
      title: "Changing one sentence, both ways",
      blocks: [
        { p: "Your support lead notices that the shipping email says “within 3 days” when it should say “within 5”. It’s 4pm on a Friday." },
        { p: "With React emails on Resend, she tells a developer, who edits a file, opens a pull request, waits for checks and deploys. It might take twenty minutes of work and two hours of waiting. The upside is that the change is reviewed and recorded along with the rest of your code." },
        { p: "With AgentSendly, she opens the template, changes the number and saves. The next email is right. The risk moves with the convenience, since a careless edit goes out just as quickly, so it’s wise to agree on who may change what and to send yourself a copy first." },
        { p: "Think about how often this happens to you. Once a quarter, it’s hardly worth paying for. Every week, it adds up to real hours on both sides." },
      ],
    },
    {
      id: "cost-compared",
      title: "Cost compared at three volumes",
      blocks: [
        {
          table: {
            head: ["Emails a month", "AgentSendly", "Resend", "Lower price"],
            rows: [
              ["10,000", "$15", "$20", "AgentSendly, by $5"],
              ["50,000", "$39", "$20", "Resend, by $19"],
              ["100,000", "$59", "$35", "Resend, by $24"],
            ],
          },
        },
        { p: "AgentSendly is cheaper only in one stretch: above Resend’s free allowance and up to 10,000 emails a month. If you also send campaigns to a contact list, include that in the sum. Both kinds of email share AgentSendly’s monthly volume, while Resend charges by contact, at $40 a month for 5,000." },
        { p: "Take a shop with 5,000 subscribers that sends 30,000 emails a month in total. On AgentSendly that’s the $39 plan. On Resend it’s $20 for the app emails plus $40 for marketing, or $60. Without the campaigns, Resend would win comfortably." },
      ],
    },
    {
      id: "ai-agents",
      title: "Letting an AI agent send",
      blocks: [
        { p: "Both have an MCP server, so an assistant can send an email or check on one without custom code. The difference is in what surrounds the agent." },
        { p: "Resend gives it more to do. An agent can work from its own hosted inbox, read a conversation and answer, or manage domains and broadcasts. If you’re building a support agent that handles whole threads, that’s a strong reason to choose it." },
        { p: "AgentSendly is more about limits. You pick the scopes for each key or app, templates hold the wording, and a send with missing data is refused. For an agent that should send approved receipts and reminders and never improvise, that’s a comfortable set of rails. Replies reach your app as webhooks, and your team can read and answer them in a shared Inbox. An agent can’t work in that Inbox by itself yet." },
      ],
    },
    {
      id: "moving-between",
      title: "Moving from Resend to AgentSendly, or the other way",
      blocks: [
        {
          steps: [
            "**Collect your emails.** Render each React component to HTML with sample data. In the other direction, copy out the HTML of each template.",
            "**Bring them into the new home.** Paste the HTML and mark the changing parts with `{{variables}}`, or rebuild the layout on the canvas so that others can edit it.",
            "**Verify your domain** with the new service, leaving the old DNS records where they are.",
            "**Replace the send call.** From Resend you’d swap an SDK call for a plain HTTP request. Keep using idempotency keys, since both services support them.",
            "**Mind the first-week limits.** AgentSendly starts at 1,000 emails a day and doubles weekly, so a larger sender should move over in stages.",
            "**Copy blocked addresses and unsubscribes**, then retire the old key after a quiet week.",
          ],
        },
        { p: "If you’re unsure, move one low-risk email first and leave it there for a month. It’s a cheap way to find out whether your team really does edit it more often. A weekly summary or a welcome note is a good candidate, since people tend to have opinions about the wording and nobody is locked out if it’s late." },
      ],
    },
  ],
  faq: [
    ["Is AgentSendly cheaper than Resend?", "Only around 10,000 emails a month, at $15 against $20. Resend is free up to 3,000 emails and costs less at 50,000 and 100,000. Campaigns can change the sum, because Resend bills marketing contacts separately."],
    ["Can I use React Email with AgentSendly?", "You can turn a React Email component into HTML and send that, or save it as a template with variables. The closer link between the two, where you pass a component to a library, is something only Resend offers."],
    ["Does AgentSendly have an SDK?", "No. You call the REST API directly, use SMTP or connect through its MCP server. For most languages the API call is a few lines, but if you want an official library, Resend has nine."],
    ["Which one is better for non-developers?", "AgentSendly, since its emails are built on a visual canvas and teammates are unlimited on every plan. Resend has templates in its dashboard too, though its workflow is made for people who write code."],
    ["Do both services keep email logs?", "Yes. Resend keeps 30 days of data on its self-serve plans. AgentSendly lets you search by address to see whether an email was sent, delivered, opened, clicked or bounced, and keeps API request logs for 30 days."],
    ["Do AgentSendly and Resend send through Amazon SES?", "AgentSendly does. Resend’s DNS records also point to Amazon’s mail servers. In both cases you’re choosing the tools on top, so compare the editing, logs and price."],
  ],
  close: [
    "To decide, look at the last ten changes made to your emails and note who asked for each one. If the names are mostly outside engineering, try [AgentSendly’s free plan](/signup) with one template and see whether they take to it. If they’re all developers, Resend is the natural pick.",
    "You can read more about the wider field in the [Resend alternatives](/blog/resend-alternatives) guide, or about [email tools for Claude](/blog/email-tools-for-claude) if agents are your main interest. Here’s to emails that say exactly what you meant, whoever typed them.",
  ],
};
