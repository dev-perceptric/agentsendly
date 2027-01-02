import type { Feature } from "./types.ts";

export const PLATFORM: Feature[] = [
  {
    slug: "email-api", name: "Developer API", menu: "One request to send", group: "Platform", icon: "code",
    title: "Email API for developers.",
    lead: "Send transactional email with a single HTTPS request, from any language. There is no SDK to install or maintain.",
    seo: { title: "Email API for developers: send with one request", description: "Send email from any language with one HTTPS request. Test keys, idempotent retries, batches of 100 and clear errors. No SDK to install." },
    demo: { id: "code", title: "Send your first email.", text: "Create an API key, replace $AGENTSENDLY_KEY with it and run the request. Until you verify a domain, you can send to your own address." },
    points: {
      title: "Built for production.",
      items: [
        { title: "Clear error messages", text: "Each error has a type, a code and a message. Validation errors also name the field that needs to change." },
        { title: "Scoped API keys", text: "Give each service its own key with only the access it needs. Limit a key to your server’s IP addresses, or a sending key to one domain." },
        { title: "Test keys", text: "Keys that start with as_test_ validate each request and return a normal response, without emailing anyone outside your workspace." },
        { title: "30 days of request logs", text: "Logs lists each request your API keys made, with its status and any error. Find one by its request ID." },
      ],
    },
    more: { id: "retry", title: "Safe retries.", text: "Add an idempotency key to each send. If your app repeats a request with the same key within 24 hours, the API returns the original response and doesn’t send a second email." },
    steps: {
      title: "Get started.",
      items: [
        { title: "Create an API key", text: "The key is shown once. Store it in an environment variable or a secrets manager." },
        { title: "Send a test email", text: "Run the example above with your own address as the recipient." },
        { title: "Verify your domain", text: "Add the DNS records we list. Once they’re verified, you can send to any recipient." },
      ],
    },
    facts: {
      title: "Limits",
      text: "Each response includes your remaining request allowance, so your app can slow down before it reaches the limit.",
      rows: [["Requests a second", "1 on Free, up to 50 on the biggest plan"], ["Batch size", "100 emails"], ["Idempotency keys", "Valid for 24 hours"], ["API description", "OpenAPI 3.1"], ["Keys", "Up to 20 at a time"], ["Key replacement", "The old key can work for up to 7 more days"]],
    },
    faq: [
      ["Is there an SDK?", "No. The API works with any HTTP client. If you prefer a generated client, use the OpenAPI file with your usual tools."],
      ["How are API keys protected?", "Each key is shown once, and we store only a hash of it. New keys can only send email unless you give them more access. Workspace owners get an email when a live key is created, and a revoked key stops working within seconds."],
      ["Which languages have examples?", "The docs include curl, Node, Python and PHP. Any language that can make an HTTPS request will work."],
      ["Is the API included in the Free plan?", "Yes. All plans use the same API. They differ in how many emails you can send and how many requests you can make each second."],
    ],
    docs: "send",
    related: ["webhooks", "smtp", "mcp"],
  },
  {
    slug: "webhooks", name: "Webhooks", menu: "Hear what happened", group: "Platform", icon: "link",
    title: "Real-time webhooks for email events.",
    lead: "AgentSendly notifies your app when an email is delivered, opened, clicked, bounced or answered, so your app can respond automatically.",
    seo: { title: "Email webhooks for deliveries, opens and bounces", description: "Get signed webhooks when an email is delivered, opened, clicked, bounced or answered. Failed deliveries are retried for you." },
    demo: { id: "webhook", title: "Preview each event.", text: "Each payload identifies the event and the email. It includes your tags, so you can match it to an order without another lookup." },
    points: {
      title: "Reliable delivery.",
      items: [
        { title: "Automatic retries", text: "If your server doesn’t answer, we try 8 more times over about two hours, waiting longer each time." },
        { title: "Signed requests", text: "Verify the signature before you act on an event. The docs include examples in Node and Python." },
        { title: "Manual resend", text: "Open any past delivery in Webhooks and send it again." },
        { title: "Test events", text: "Send a sample event to your endpoint and check how your server responds." },
      ],
    },
    steps: {
      title: "Set up a webhook.",
      items: [
        { title: "Add your address", text: "Use an https address, because events can contain customer details." },
        { title: "Choose the events", text: "Start with bounces and complaints, which usually need a response." },
        { title: "Respond quickly", text: "Return a 200 as soon as you receive the event, then process it afterward. We wait up to 15 seconds." },
      ],
    },
    facts: {
      title: "Limits",
      text: "The same event can reach you twice after a retry. Each delivery has its own ID, so you can ignore duplicates.",
      rows: [["Events", "11, from sent to unsubscribed"], ["Addresses", "Up to 10"], ["Tries", "9 in all, over about two hours"], ["Delivery history", "30 days"], ["Turned off after", "20 failures in a row, with an email to you"]],
    },
    faq: [
      ["Do I need webhooks to see what happened?", "No. Logs shows the same events in the app. Use webhooks when your app needs to respond automatically."],
      ["Why didn’t I get an “opened” event?", "Opens are only counted for emails designed in AgentSendly, and some mail apps block the picture that shows an open. A missing open doesn’t mean the email wasn’t read."],
      ["Can I get a new signing secret?", "Yes, at any time. The old one stops working right away, so prepare your app for the change first."],
    ],
    docs: "webhooks",
    related: ["reply-tracking", "email-api", "analytics"],
  },
  {
    slug: "smtp", name: "SMTP relay", menu: "For tools that send email", group: "Platform", icon: "up",
    title: "SMTP relay for your existing tools.",
    lead: "Connect WordPress, Supabase Auth or any other tool that supports SMTP. Its emails are sent from your domain and recorded in your logs.",
    seo: { title: "SMTP relay for WordPress, Supabase Auth and more", description: "Send email from WordPress, Supabase Auth or any tool with SMTP settings. Paste four values and see each email in your log." },
    demo: { id: "smtp", title: "Four settings to connect.", text: "Look for “SMTP” or “outgoing mail” in the tool’s settings. The username can be any short name. Use it to find these emails in Logs." },
    points: {
      title: "Visibility and control.",
      items: [
        { title: "Delivery status", text: "See whether each email was delivered or bounced, even when the tool that sent it has no reporting." },
        { title: "Filter by source", text: "Use wordpress for one tool and sign-in for another, and filter the log by that name." },
        { title: "Authenticated sending", text: "Messages are signed for your domain with DKIM, which helps mailbox providers verify them." },
        { title: "The same protection as the API", text: "Blocked addresses are skipped and plan limits apply to every message." },
      ],
    },
    steps: {
      title: "Connect a tool.",
      items: [
        { title: "Add your domain", text: "The From address in the tool must use this domain, or the email is refused." },
        { title: "Make a sending key", text: "This is the password. Use a key that can only send." },
        { title: "Send a test", text: "Copy the settings from API keys into your tool, send a test email and check its status in Logs." },
      ],
    },
    facts: {
      title: "Settings and limits",
      text: "If a tool asks about encryption, choose SSL or TLS. STARTTLS on port 587 isn’t available.",
      rows: [["Port", "465, encrypted from the start"], ["Password", "An API key"], ["People on one message", "Up to 50, each with their own copy"], ["Attachments", "Yes, 10 MB together"], ["Pictures", "Linked, since embedded ones are refused"]],
    },
    faq: [
      ["Should I use SMTP or the API?", "If you can change the code, the API gives you more, like designs from the editor and scheduling. SMTP is the right choice when a tool only offers that."],
      ["Does each person on a message count?", "Yes. Over SMTP each recipient gets their own email, so three people count as three."],
      ["Can I send campaigns over SMTP?", "It’s meant for emails to one person at a time, like password resets. For news to many people, Campaigns adds the unsubscribe link and skips people who left."],
    ],
    docs: "smtp",
    related: ["deliverability", "email-api", "transactional-email"],
  },
  {
    slug: "analytics", name: "Analytics and logs", menu: "What happened to each email", group: "Platform", icon: "eye",
    title: "Analytics and logs for every email.",
    lead: "Search by address to see when an email was sent, whether it was delivered and why it bounced. Campaigns, automations and API emails share one log.",
    seo: { title: "Email analytics and logs for every send", description: "See if each email was delivered, opened, clicked or bounced, and how each campaign did. Search by address and get an answer in seconds." },
    demo: { id: "logs", title: "Explore the log.", text: "This example uses sample data. Filter by status, then open an email to see its history." },
    points: {
      title: "Useful for the whole team.",
      items: [
        { title: "Customer support", text: "Search by address or subject to see what was sent and when it was delivered." },
        { title: "Bounce reasons", text: "Each bounce shows its reason, so you can tell a mistyped address from a full mailbox." },
        { title: "Recipient activity", text: "In a campaign, filter people by opened, clicked, unsubscribed or didn’t get it." },
        { title: "API request history", text: "Review the last 30 days of API requests and errors in Logs, or retrieve them through the API." },
      ],
    },
    more: { id: "results", title: "Campaign results at a glance.", text: "See the main results in four numbers, followed by the links people clicked." },
    steps: {
      title: "How to read the results.",
      items: [
        { title: "Start with delivered", text: "If delivery is low, check your contact list and your domain setup first." },
        { title: "Then look at clicks", text: "Clicks are more reliable than opens for comparing two emails." },
        { title: "Watch unsubscribes", text: "A few are normal. A sudden increase can mean the email reached the wrong audience." },
      ],
    },
    facts: {
      title: "How we count",
      text: "No email platform can measure everything. This is what our numbers include.",
      rows: [["Opens", "Emails designed here, picture-loading apps left out"], ["Clicks", "Links that are the same for everyone"], ["Private links, like resets", "Never tracked"], ["Your own HTML", "Sent as is, with no tracking"], ["Data you send with an email", "Kept 30 days"]],
    },
    faq: [
      ["Why is my open rate lower than in my old tool?", "Some mail apps load pictures by themselves, and that can look like an open. We leave out the ones we can recognize, so our number is often lower and more accurate."],
      ["Can I see how much money an email made?", "Yes, when your app tells us about the sale. Send an event with the amount, name it as the goal of a campaign or an automation, and the results add up what people spent after the email."],
      ["Can my app get these events too?", "Yes. Webhooks send the same events to your app as they happen, and you can also ask for a send through the API."],
    ],
    docs: "statuses",
    related: ["webhooks", "campaigns", "deliverability"],
  },
  {
    slug: "deliverability", name: "Deliverability", menu: "Help reaching the inbox", group: "Platform", icon: "check",
    title: "Improve your email deliverability.",
    lead: "Mailbox providers judge your domain setup and how recipients respond to your emails. AgentSendly helps you configure the first and protect the second.",
    seo: { title: "Email deliverability: domain setup and protection", description: "Set up DKIM, SPF and DMARC with checks that tell you what to fix. Bad addresses are blocked and new domains warm up at a safe pace." },
    demo: { id: "records", title: "Guided DNS setup.", text: "DNS records prove that an email comes from your domain. We check each record and tell you what to correct." },
    points: {
      title: "Protect your sender reputation.",
      items: [
        { title: "Daily record checks", text: "We check verified domains daily and email you if one goes missing." },
        { title: "Gradual warm-up", text: "New workspaces begin at 1,000 emails a day, and that doubles each week. Mailbox providers often distrust new senders with high volume." },
        { title: "Automatic pauses", text: "If too many emails bounce or get reported, sending pauses and you get an email. This protects your domain while you fix the cause." },
        { title: "Separate campaign limits", text: "A campaign with poor results pauses campaigns only. Your receipts and sign-in codes keep sending." },
      ],
    },
    more: { id: "blocked", title: "Automatic address blocking.", text: "An address that doesn’t exist is blocked after the first try, and so is anyone who marks you as spam. You can review the list and unblock an address if it was added by mistake." },
    steps: {
      title: "Recommended practices.",
      items: [
        { title: "Set up your domain fully", text: "DKIM and SPF prove who sent the email. DMARC tells inboxes what to do with fakes, and you’ll need all of them in place before you send a campaign." },
        { title: "Email people who opted in", text: "Recipients who expect your emails are less likely to report them as spam." },
        { title: "Make it easy to unsubscribe", text: "An unsubscribe does less harm than a spam report, so every campaign includes the link." },
      ],
    },
    facts: {
      title: "Sending limits",
      text: "These limits protect your domain and everyone who sends through the service.",
      rows: [["Sending domains", "Up to 20"], ["Verified domains", "Checked again daily"], ["First day for a new sender", "1,000 emails"], ["Daily limit ends", "After six weeks"], ["Sending pauses at", "4% hard bounces or 0.2% spam reports"]],
    },
    faq: [
      ["Do you guarantee inbox placement?", "No. Gmail, Outlook and other providers decide where each email goes. We help you set up and protect the parts you control."],
      ["How long does DNS take?", "Usually a few minutes, and sometimes up to two days. We keep checking, so you can close the page."],
      ["When exactly does sending pause?", "When 4% of at least 200 emails in a week bounce for good, or 0.2% of at least 500 are reported as spam. A very bad day can also do it sooner. The workspace owner can start again once the cause is fixed."],
      ["Do you offer dedicated IP addresses?", "Not today. The reputation you build belongs to your domain."],
    ],
    related: ["smtp", "analytics", "contact-lists"],
  },
];
