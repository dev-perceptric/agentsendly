import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "resend-vs-sendgrid",
  keyword: "resend vs sendgrid",
  title: "Resend vs SendGrid: which one should you pick in 2027?",
  description: "Resend vs SendGrid for real projects: where your templates live, how long logs last, what 50,000 emails cost, and how to move from one to the other.",
  category: "Comparisons",
  intro: [
    "Ask a group of developers how to send email from a new app and you’ll usually hear two answers. The ones who’ve been around a while say SendGrid. The ones who started a project last month say Resend.",
    "Both answers are reasonable, and for once the price doesn’t help much: 50,000 emails cost $20 on Resend and $19.95 on SendGrid. That nickel won’t decide anything, so what matters is how you want to work.",
    "Mostly it comes down to where your emails should live. Resend treats them as part of your code. SendGrid keeps them in its own dashboard, where people who don’t code can reach them. The rest of this comparison follows from that choice.",
  ],
  before: [
    {
      id: "who-each-suits",
      title: "Who each one suits",
      blocks: [
        {
          list: [
            "**Resend suits a small product team that writes React or TypeScript.** You keep emails next to the pages they belong to, review them in pull requests, and see 30 days of history on any plan.",
            "**SendGrid suits a company with scale or structure to think about.** It has separate senders inside one account, room for 1,000 teammates on Pro, a published 99.95% uptime agreement and a phone callback when something’s wrong.",
            "**For a brand-new side project, Resend is the easier start.** Its free plan has no end date and covers 3,000 emails a month. SendGrid’s free option closes after 60 days.",
          ],
        },
        { p: "There’s a fair amount of overlap in the middle. A ten-person startup sending 60,000 emails a month would be fine on either, and the sections below should help you find the tie-breaker." },
      ],
    },
    {
      id: "key-differences",
      title: "The key differences in one table",
      blocks: [
        {
          table: {
            head: ["Point", "Resend", "SendGrid"],
            rows: [
              ["Where templates live", "In your code, as React components, or in the dashboard", "In the dashboard, as dynamic templates"],
              ["Data you can look back on", "30 days on every self-serve plan", "3 days on Essentials, 7 on Pro"],
              ["Scheduling through the API", "Up to 30 days ahead", "Up to 72 hours ahead"],
              ["Emails in one request", "100", "1,000 personalized versions"],
              ["At your monthly limit", "Stops, unless an admin turns on paid extras", "Keeps sending and bills the extra"],
              ["AI agents", "Hosted MCP server that can send and read mail", "Hosted MCP server that searches documentation"],
              ["EU data storage", "No, all account data is in the US", "Yes, from Pro"],
              ["Marketing email", "Priced by contacts, separately", "Marketing Campaigns, priced separately"],
            ],
          },
        },
        { p: "An MCP server is a doorway that lets an AI app such as Claude or Cursor use a service for you. If you’d like an assistant to check why a message bounced, the row about AI agents matters more than it might first appear." },
      ],
    },
  ],
  listTitle: "A closer look at both",
  listIntro: "Each review covers what you’d work with day to day, using plans and limits checked in December 2026.",
  items: [
    {
      tool: "resend",
      best: "Product teams that want email to feel like the rest of their codebase",
      like: "You can write an email as a React component and send it in the same file",
      body: [
        "Resend is an email API from San Francisco, best known for its link with React Email, a free library of components for building emails. If your front end is already React, a receipt becomes one more component with props, types and a preview.",
        "That changes the daily routine more than any single feature. A wording change goes through the same review as other code, and rolling back a broken template means reverting a commit. On SendGrid you’d edit the template online and keep track of its version there, separate from the release that needed it.",
        "The service around it is modern as well. There’s no account review, so once your domain is verified you can write to real customers the same afternoon. Idempotency keys (labels that stop the same email going out twice) last 24 hours, and missed webhooks can be replayed by hand.",
        "The limits are mostly about flexibility. The API allows 10 requests a second for your whole team, whatever you pay. Data goes back 30 days and no further on self-serve plans, and it’s stored in the United States even if you send from Ireland. Above 100,000 emails you’re on Scale, which starts at $90.",
      ],
      features: [
        ["React Email templates and official SDKs", "Free"],
        ["Receiving email, with 3 inboxes", "Free"],
        ["Hosted MCP server for AI agents", "Free"],
        ["Automations, with 10,000 runs included", "Free"],
        ["No daily limit and 10 domains", "Pro, $20 a month"],
        ["Slack support and 1,000 domains", "Scale, $90 a month"],
        ["Dedicated IP", "Scale, $30 a month extra"],
      ],
      good: ["Emails can be versioned and reviewed with your code", "A month of history from the first day, even without paying", "No waiting for approval before you go live", "Extra emails are off until you allow them, and you set the cap"],
      improve: ["The free plan’s cap of 100 emails a day is easy to pass when you launch", "Account data can’t be kept in the EU", "Single sign-on adds $150 a month, and only on Scale"],
      pick: "you have developers who’ll own the emails, you like the idea of templates in Git, and your volume sits below 100,000 a month.",
      skip: "you need many separate senders, EU storage or a phone callback in a crisis. SendGrid’s Pro plan has all three.",
      wrap: "Resend makes email feel like normal product work, which is why so many new projects begin there.",
    },
    {
      tool: "sendgrid",
      best: "Established companies with several teams or brands sending email",
      like: "One account can hold many separate senders",
      body: [
        "SendGrid has the wider reach of the two. It’s part of Twilio, sits beside SMS and voice products, and handles the kind of volume where a service either has its processes worked out or doesn’t last.",
        "Its template editor is where it answers Resend most directly. You design in the browser, leave placeholders for the name or the total, and your code sends a template ID with the data. A marketer can correct a sentence without waiting for a release, which counts for a lot once the people writing emails outnumber the people shipping code.",
        "The strongest reasons to choose it start on Pro, at $89.95 a month. Subusers let you give each brand or client its own sender with its own reputation. You also get single sign-on, a dedicated IP, address validation and an EU option. On Resend a dedicated IP and single sign-on are paid extras on Scale, and every account’s data stays in the US.",
        "On Essentials it feels thinner. Three days of activity is short when you’re debugging, one extra teammate is few, and new accounts are sometimes held for review for 24 to 72 hours. It’s wise to sign up a week before you need it.",
      ],
      features: [
        ["REST API, SMTP and code examples in 7 languages", "Free trial"],
        ["Browser editor for dynamic templates", "Free trial"],
        ["50,000 emails, chat support and 2 event webhooks", "Essentials, $19.95 a month"],
        ["100,000 emails without a dedicated IP", "Essentials, $34.95 a month"],
        ["Subusers, single sign-on and a dedicated IP", "Pro, $89.95 a month"],
        ["Callback phone support", "Pro, $89.95 a month"],
      ],
      good: ["Non-developers can edit templates in the browser", "Large batches need fewer API calls", "Plans are published up to 2.5 million emails a month", "Live chat from the first paid plan"],
      improve: ["No free plan once the trial ends", "The activity search covers 3 days unless you pay for more", "Many of its best features wait on the $89.95 plan"],
      pick: "you manage email for more than one brand, you expect to pass several hundred thousand emails a month, or your writers don’t use Git.",
      skip: "you’re building something small and want to see last week’s emails. Resend’s free plan keeps 30 days.",
      wrap: "SendGrid rewards organisations that use its structure, and can feel like a lot of building for one small app.",
    },
  ],
  afterList: [
    {
      id: "templates-in-code-or-dashboard",
      title: "Templates in code or in a dashboard?",
      blocks: [
        { p: "This is the choice you’ll feel every week, so it’s worth picturing a real change. Say your refund policy moves from 14 days to 30 and the sentence appears in four emails." },
        { p: "With React templates, a developer searches the project, edits a shared footer component once, and ships. Every email that uses it is right at the same moment, and the change has a name and a date in Git. With SendGrid’s dynamic templates, anyone with access edits the four templates in the browser and the change is live without a release." },
        { p: "Ask who made the last five wording changes in your product. If they were all developers, code is a comfortable home. If most came from support or marketing, the dashboard will save everybody a queue. Resend does have templates in its dashboard too, so choosing it doesn’t lock you into React." },
      ],
    },
    {
      id: "bill-as-you-grow",
      title: "How the bill changes as you grow",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Resend", "SendGrid"],
            rows: [
              ["3,000", "Free, if no day passes 100", "$19.95 after the trial"],
              ["50,000", "$20", "$19.95"],
              ["100,000", "$35 (Pro) or $90 (Scale)", "$34.95 (Essentials) or $89.95 (Pro)"],
              ["500,000", "$350 (Scale)", "$499 (Pro, for up to 700,000)"],
            ],
          },
        },
        { p: "It’s almost funny how closely these match at 50,000 and 100,000. The gaps are at the ends. Below 3,000 emails Resend can cost nothing. At half a million it’s $149 a month less, though SendGrid’s tier leaves you 200,000 emails of spare room." },
        { p: "Check the add-ons before you compare the larger plans. SendGrid’s Pro price includes a dedicated IP and single sign-on. Adding both to Resend’s $90 Scale plan brings it to $270, and the dedicated IP is only offered to teams sending more than 3,000 emails a day." },
      ],
    },
    {
      id: "when-something-goes-wrong",
      title: "When something goes wrong",
      blocks: [
        { p: "Picture a Monday morning message: “I signed up last Tuesday and never got the confirmation.” On Resend you search the address and the record is still there. On SendGrid Essentials it dropped out of the activity feed on Friday." },
        { p: "Your own webhook records can close that gap, and SendGrid makes them dependable, with signatures and retries for up to 24 hours. Resend’s retries stretch over a similar period and you can replay an event yourself, which is handy after a bad deploy." },
        { p: "Human help is where SendGrid pulls ahead. Paid plans have live chat and Pro adds a phone callback. Resend answers by ticket on every plan, with deliverability advice from Pro and a shared Slack channel on Scale." },
      ],
    },
    {
      id: "moving",
      title: "Moving from SendGrid to Resend, or back",
      blocks: [
        { p: "Most people asking this question are leaving SendGrid, so the steps start there. The same order works in reverse." },
        {
          steps: [
            "**List every place that sends.** Search your code for the SendGrid key, then check the tools around it. Your store, your form plugin and your sign-in provider may each hold a copy.",
            "**Verify a domain or subdomain with Resend.** Something like `mail.yourapp.com` keeps the new records tidy and leaves SendGrid’s DNS entries alone.",
            "**Bring your templates across.** You can keep the HTML as it is and send it through the API on day one, then rebuild in React Email later. Replace the `{{placeholders}}` with real values first.",
            "**Copy your suppression lists.** Export bounces, spam reports and unsubscribes so you don’t start by writing to addresses that failed before.",
            "**Put a switch in your code.** One setting that chooses the provider lets you send welcome emails through Resend while receipts stay on SendGrid, and go back within seconds.",
            "**Watch your bounce rate as you increase.** Resend asks you to stay under 4% bounces and 0.08% spam reports, so old lists are worth cleaning beforehand.",
          ],
        },
        { p: "Going the other way, remember to turn compiled React Email output into SendGrid templates, and allow time for a possible account review." },
      ],
    },
  ],
  faq: [
    ["Is Resend cheaper than SendGrid?", "At 50,000 and 100,000 emails they cost nearly the same. Resend is cheaper for very small apps, thanks to its lasting free plan, and at 500,000 emails, where it’s $350 against $499."],
    ["Can I use React Email with SendGrid?", "Yes. React Email turns your components into ordinary HTML, and you can pass that to any email service. You’d lose only the convenience of handing the component straight to the Resend library."],
    ["Is Resend reliable enough for production?", "Many apps run on it, and it offers a 99.99% uptime agreement on Enterprise. SendGrid’s standard agreement is 99.95%, and it rises to 99.99% if you also buy one of its email expert packages."],
    ["Does Resend work without React?", "It does. You can send plain HTML or text through the API, use SMTP, and pick from official SDKs for languages such as Python, PHP, Ruby and Go."],
    ["Can both send newsletters?", "Yes, and both charge for it separately. Resend prices marketing by contacts, starting free for 1,000 and then $40 a month for 5,000. SendGrid sells Marketing Campaigns as its own product."],
    ["Which one is easier to set up?", "Resend, in most cases. There’s no review step, so a verified domain is all you need. SendGrid also asks for two-factor login, and may hold a new account for one to three days."],
  ],
  close: [
    "One small exercise can help: take your most-edited email and rebuild it both ways, as a React component and as a SendGrid template. The one your team would rather open next month is probably your answer.",
    "For a wider field, there are guides to [Resend alternatives](/blog/resend-alternatives) and [SendGrid alternatives](/blog/sendgrid-alternatives), and a plain look at [what SendGrid costs](/blog/sendgrid-pricing). Good luck with it, and enjoy that first “delivered” in the log.",
  ],
};
