import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "agentsendly-vs-postmark",
  keyword: "agentsendly vs postmark",
  title: "AgentSendly vs Postmark: which one should you pick in 2027?",
  description: "AgentSendly or Postmark for your receipts and codes? Compare message history, editing, approval, AI agents and price, with honest limits for both.",
  category: "Comparisons",
  intro: [
    "Both of these services give you 100 free emails a month, and both charge $15 for 10,000. For once, you can set the price aside for a moment and ask a better question: how much proof do you want that an email is in safe hands?",
    "Postmark has been answering that since 2010. It checks each new customer, keeps urgent mail in its own stream and stores every message for 45 days. AgentSendly is much newer. It spends its effort on the step before sending, with an editor anyone can use, checks for missing data and close control over what an AI agent may do.",
    "One protects the journey, the other protects the contents. You’d ideally want both, so let’s look at which matters more for the emails you send.",
  ],
  before: [
    {
      id: "which-protects-you",
      title: "Which kind of protection do you need?",
      blocks: [
        { p: "**Postmark is the stronger choice when delivery itself is your biggest worry.** If a sign-in code that takes two minutes loses you a customer, its record, its vetted senders and its separate streams are worth a great deal. A newer service can’t match sixteen years of practice, and it would be unfair to suggest it could." },
        { p: "**AgentSendly is the stronger choice when mistakes in the emails are your biggest worry.** That means wrong wording, forgotten names, or an assistant sending something it shouldn’t. It’s also cheaper as you grow, at $39 against $55 for 50,000 emails." },
        { p: "If you can’t decide, ask your support team which complaint they hear more: “it never came” or “it said the wrong thing”." },
      ],
    },
    {
      id: "compared",
      title: "AgentSendly and Postmark compared",
      blocks: [
        {
          table: {
            head: ["Compare", "AgentSendly", "Postmark"],
            rows: [
              ["Free plan", "100 emails a month, everything except contacts and campaigns", "100 emails a month, 10 domains, 6 users"],
              ["Looking back", "Search by address for the status of each email", "Full message content for 45 days"],
              ["Editing", "Visual canvas, or your own HTML", "Template editor with layouts"],
              ["Missing data", "The send is refused", "Check your template settings and test"],
              ["Bulk email", "Campaigns, sent after transactional email", "Its own message stream"],
              ["Webhooks", "Signed", "Not signed, protected by password and IP list"],
              ["Starting out", "1,000 emails a day, doubling weekly", "No daily limit, once a person approves you"],
              ["MCP server", "Hosted, with scopes you choose", "Runs on your computer, 24 tools"],
              ["Human help", "No phone support", "Email and weekday live chat"],
            ],
          },
        },
      ],
    },
  ],
  listTitle: "Full reviews of AgentSendly and Postmark",
  listIntro: "They overlap a good deal, so each review dwells on what the other one can’t do.",
  items: [
    {
      tool: "agentsendly",
      best: "Teams that change their emails often or let an AI agent send them",
      like: "It would rather refuse an email than send one with a hole in it",
      body: [
        "AgentSendly is an email service for apps and agents where most of the thought has gone into the message before it leaves. Templates live on a visual canvas, with `{{variables}}` for the parts that change. If your app forgets one, the send is refused and you get an error to fix, so a customer never opens a receipt with a gap where the total should be.",
        "Agents get the same caution. You create a key with only the scopes it needs, perhaps sending from templates and nothing else. A test key lets you rehearse without a single real email going out. Postmark has a very capable MCP server of its own, with 24 tools, though it runs on your computer and needs setting up there.",
        "Growing costs less here. 50,000 emails are $39 and 100,000 are $59, where Postmark asks $55 and then $115 for its 125,000 tier. Every plan has unlimited teammates and domains, so a small agency can put all its clients in one place without counting.",
        "On proof and patience, though, Postmark leads. AgentSendly has no published uptime promise, no long public record and no phone line. It also starts new workspaces at 1,000 emails a day. If you’re moving a busy app over, you’ll need a few weeks to reach full speed.",
      ],
      features: [
        ["Canvas editor with required variables", "Free"],
        ["Hosted MCP server and scoped keys", "Free"],
        ["Signed webhooks, including replies", "Free"],
        ["Idempotency keys that last 24 hours", "Free"],
        ["Scheduling up to 7 days ahead", "Free"],
        ["Contacts, lists and campaigns", "10k plan, $15 a month"],
      ],
      good: ["Emails with missing details never reach a customer", "Webhooks are signed, so your app can trust them", "$56 a month less than Postmark at 100,000 emails", "Permission settings made with AI agents in mind"],
      improve: ["A short history as a company, with nothing like Postmark’s record", "Daily limits in the first weeks slow a large move", "No official libraries, so your code calls the API itself"],
      pick: "you have several people editing emails, an agent will send some of them, or your volume makes Postmark’s price hard to carry.",
      skip: "you need to see exactly what a customer received last month, or can’t risk critical mail on a newer name. Postmark is made for that.",
      wrap: "AgentSendly guards against sending the wrong thing, and asks you to accept that it’s still earning its reputation.",
    },
    {
      tool: "postmark",
      best: "Critical email where history and reputation come first",
      like: "Sixteen years of doing one job, with the records to show for it",
      body: [
        "Postmark is about as proven as a transactional email service gets. It has sent app email since 2010, belongs to ActiveCampaign, and has kept its focus while others spread into marketing. If your boss asks “who else uses it?”, you won’t struggle to answer.",
        "The strongest thing it has over AgentSendly is what remains after sending. For 45 days you can open the actual message, see the content and read the server’s reply. AgentSendly tells you whether an email was delivered, opened or bounced, which covers most questions. For disputes about what an email said, Postmark’s copy is better evidence.",
        "It also handles mixed traffic with more structure. Transactional and broadcast messages have their own streams, each with its own sending path. With people reviewing every account, the neighbours on shared IPs tend to be well behaved. You pay for that care, and at 50,000 emails it comes to $16 a month more.",
        "A few things feel dated beside a newer service. Webhooks can’t be signed. The Basic plan leaves out inbound email and stops at four users. And approval takes about a day on weekdays, so it isn’t the one to choose an hour before a demo.",
      ],
      features: [
        ["Full content of each message for 45 days", "Free"],
        ["Streams that keep bulk mail separate", "Free"],
        ["SMTP, REST API and official SDKs", "Free"],
        ["Bulk Email API", "Basic, $15 a month"],
        ["Inbound email and longer history", "Pro, $16.50 a month"],
        ["Dedicated IP for 300,000 emails or more", "Pro, from $50 a month extra"],
      ],
      good: ["A long record of reliable transactional delivery", "You can read back the exact email a customer received", "Weekday live chat on every plan", "Approved accounts have no daily limit"],
      improve: ["Costs more at 50,000 emails and almost double at 100,000", "User and domain limits below the Platform plan", "You protect webhooks yourself, without a signature to check"],
      pick: "your emails carry codes, payments or legal notices, and a careful, well-known sender helps you sleep.",
      skip: "you want colleagues to redesign emails freely, or you’d like an agent with tight permissions in the cloud. AgentSendly leans that way.",
      wrap: "Postmark is the safer pair of hands for critical mail, and its price reflects it.",
    },
  ],
  afterList: [
    {
      id: "price-as-volume-rises",
      title: "The price as your volume rises",
      blocks: [
        {
          table: {
            head: ["Emails a month", "AgentSendly", "Postmark Basic", "Postmark Platform"],
            rows: [
              ["10,000", "$15", "$15", "$18"],
              ["50,000", "$39", "$55", "$66"],
              ["100,000", "$59", "$115 (125,000 tier)", "$138 (125,000 tier)"],
            ],
          },
        },
        { p: "Platform is the fairer match if you have a large team, because it’s the Postmark plan with unlimited users and domains. Against that, AgentSendly saves $27 a month at 50,000 emails." },
        { p: "Their manners differ when you go over. Postmark carries on and adds the extra to your next bill, at $1.80 per 1,000 on Basic. AgentSendly stops new sends until you upgrade or the month ends. For sign-in codes, a stop is worse than a bill, so set yourself a reminder at 80% of your plan or choose the next size up." },
      ],
    },
    {
      id: "catching-mistakes",
      title: "Catching mistakes before and after sending",
      blocks: [
        { p: "Think of an email’s life in two halves. Before it goes, you want to know that it’s right. Afterwards, you want to know what became of it." },
        { p: "AgentSendly does more in the first half. Required variables stop incomplete emails, a colleague can check the design on the canvas, and a repeated request with the same idempotency key won’t reach the customer twice." },
        { p: "Postmark does more in the second. Full content, server replies and 45 days to look through mean that very little stays a mystery. You can stretch that to a year with an add-on from $5 a month on Pro." },
        { p: "You can borrow from each side. On Postmark, add a check in your code that every template value is present. On AgentSendly, save the values you sent along with the order, so you can show later what the email contained." },
      ],
    },
    {
      id: "going-live",
      title: "Going live: days or weeks?",
      blocks: [
        { p: "Postmark has one gate at the start. Once a person has approved you, usually within a working day, there’s no daily limit. A company moving 5,000 emails a day can do it as fast as it feels comfortable." },
        { p: "AgentSendly has no such interview, but it opens gradually: 1,000 emails a day in the first week, 2,000 in the second, 4,000 in the third. For a new product you’d never notice. For the company above, it means about three weeks of running two services together before everything fits." },
        { p: "Either way, a slow start is kind to your domain. Mailbox providers are wary of sudden volume from a sender they haven’t met, and a few patient weeks can spare you a long repair later." },
      ],
    },
    {
      id: "who-uses-it",
      title: "Who opens it, and why",
      blocks: [
        { p: "The two dashboards tend to attract different colleagues. In AgentSendly, the busiest screen is likely to be the editor. A designer adjusts spacing, a founder softens a payment reminder, and the developer who wired it up isn’t involved. Because seats are unlimited, there’s no reason to ration logins." },
        { p: "In Postmark, it’s more often the activity page. A support agent opens it with a customer on the line, finds the message and reads it back. On Basic there’s room for four users and on Pro for six, so a larger support team would want Platform at $18 for 10,000 emails." },
        { p: "It helps to name those people before you choose. Two colleagues who edit weekly and never investigate anything will get more from the first. A support desk that never edits but investigates daily will get more from the second." },
      ],
    },
    {
      id: "changing-services",
      title: "Changing services safely",
      blocks: [
        {
          steps: [
            "**Save your history.** Leaving Postmark, export anything you may need as evidence. Leaving AgentSendly, record the statuses you care about.",
            "**Verify the domain** on the new side and keep the old DNS records until the end.",
            "**Rebuild templates one at a time.** Postmark’s layouts wrap several emails at once, so you’ll need that shared header and footer in each AgentSendly template.",
            "**Match names exactly.** With AgentSendly, a variable your code doesn’t send will block the email. Test every template with real-looking data.",
            "**Update webhook checks.** Add signature checking on the way in, or a password and IP list on the way to Postmark.",
            "**Leave sign-in codes for last**, after two calm weeks with everything else.",
          ],
        },
      ],
    },
  ],
  faq: [
    ["Is AgentSendly cheaper than Postmark?", "At 10,000 emails both charge $15. From there AgentSendly is cheaper: $39 against $55 at 50,000, and $59 against $115 for Postmark’s nearest tier at 100,000."],
    ["Is AgentSendly as reliable as Postmark?", "It sends through Amazon SES, which is well established, but AgentSendly itself is new and doesn’t publish an uptime promise. Postmark has a much longer public record. For your most critical mail, that experience counts."],
    ["Can AI agents send with Postmark?", "Yes. Postmark has an official open-source MCP server that you run on your own computer, with tools for sending, templates and diagnosis. AgentSendly’s is hosted, and lets you choose the scopes for each connected app."],
    ["Which is better for password resets?", "Postmark, if you can meet its price. Separate streams and vetted senders suit messages people are waiting for. AgentSendly sends transactional email ahead of campaigns, which helps too, but its record is shorter."],
    ["Do both have a free plan?", "They do, and both give you 100 emails a month with no end date. That’s enough to build and test. You’ll want a paid plan on either once customers start signing up."],
    ["Can I receive replies with each service?", "Yes. AgentSendly can pass replies to your app as webhooks on every plan. Postmark handles inbound email on Free, Pro and Platform, while its Basic plan doesn’t include it."],
  ],
  close: [
    "Since both are free to try, a fair test costs nothing. Build the same receipt in each, leave out one value on purpose, then ask a colleague to find the email afterwards. You’ll see where each service helps you and where it leaves you alone.",
    "If you’d like more to compare, the [Postmark alternatives](/blog/postmark-alternatives) and [password reset email](/blog/password-reset-email-service) guides are good next stops, and [AgentSendly’s plans](/#pricing) are on one page. Your customers are lucky to have someone thinking this hard about their receipts.",
  ],
};
