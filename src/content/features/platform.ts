import type { Feature } from "./types.ts";

export const PLATFORM: Feature[] = [
  {
    slug: "email-api", name: "Developer API", menu: "One request to send", group: "Platform", icon: "code",
    title: "An email API you can learn over coffee.",
    lead: "One request sends an email. It works from any language that can make a web request, so there’s no package to install or keep up to date.",
    seo: { title: "Email API for developers: send with one request", description: "Send email from any language with one HTTPS request. Test keys, safe retries, batches of 100 and clear errors. No SDK to install." },
    demo: { id: "code", title: "Send your first email from here.", text: "Make a key, put it in place of $AGENTSENDLY_KEY and run this. Until you add a domain, you can send to your own address, which is a nice way to see it work." },
    points: {
      title: "Kind to the person on call.",
      items: [
        { title: "Errors that say what to fix", text: "A refused send tells you which field is wrong and why, so you’re not left guessing from a status code." },
        { title: "Keys with limits", text: "Give each service its own key with only the access it needs. A sending key can be tied to one domain, and any key to your server’s IP addresses." },
        { title: "Test keys", text: "Keys that start with as_test_ check everything and answer like real ones, so your tests can run without emailing customers." },
        { title: "Every request is kept for 30 days", text: "Look up what your app sent and what we answered. It turns “did it even call you?” into a quick search." },
      ],
    },
    more: { id: "retry", title: "Retry without worry.", text: "Add an idempotency key, a name of your own for each send. If your app asks again with the same one, we return the first answer and send nothing new." },
    steps: {
      title: "Up and running.",
      items: [
        { title: "Make a key", text: "It’s shown once, so save it with your other secrets." },
        { title: "Send yourself an email", text: "Use the example above with your own address. This confirms the basics before DNS enters the picture." },
        { title: "Add your domain", text: "Once its records check out, you can write to anyone." },
      ],
    },
    facts: {
      title: "What to plan for",
      text: "Each answer tells you how many requests you have left, so your code can slow down before it hits the limit.",
      rows: [["Requests a second", "1 on Free, up to 50 on the biggest plan"], ["In one batch", "100 emails"], ["Safe to repeat for", "24 hours"], ["Description for tools", "OpenAPI 3.1"], ["Keys", "Up to 20 at a time"], ["Replacing a key", "The old one can work 7 days more"]],
    },
    faq: [
      ["Is there an SDK?", "No. The API is small enough that a plain request does the job. If you like generated clients, the OpenAPI file works with the usual tools."],
      ["How are keys kept safe?", "You see a key once, and we keep only a hash of it. New keys can only send until you choose more, and owners get an email when one is made. Revoke one and it stops within seconds."],
      ["Which languages have examples?", "The docs have curl, Node, Python and PHP. Anything else that speaks HTTPS works the same way."],
      ["Does Free include the API?", "Yes, with the same routes as the paid plans. The difference is how many emails you can send and how quickly."],
    ],
    docs: "send",
    related: ["webhooks", "smtp", "mcp"],
  },
  {
    slug: "webhooks", name: "Webhooks", menu: "Hear what happened", group: "Platform", icon: "link",
    title: "Know the moment an email lands, or doesn’t.",
    lead: "A webhook is a message we send to your app when something happens. Your app can mark a receipt as delivered, or ask for a new address when one bounces.",
    seo: { title: "Email webhooks for deliveries, opens and bounces", description: "Get signed webhooks when an email is delivered, opened, clicked, bounced or answered. Failed deliveries are retried for you." },
    demo: { id: "webhook", title: "Pick an event, see the message.", text: "Each message says what happened and to which email. Your tags come along, so you can match it to an order without another lookup." },
    points: {
      title: "Built for servers that have bad days.",
      items: [
        { title: "We try again for you", text: "If your server doesn’t answer, we try 8 more times over about two hours, waiting longer each time." },
        { title: "Signed, so you can trust them", text: "Check the signature before you act on a message. The docs have a short example in Node and Python you can copy." },
        { title: "Send one again by hand", text: "Fixed a bug on your side? Open the delivery in Webhooks and send it again." },
        { title: "Test before you go live", text: "Send a sample event to your address and see how your server answers." },
      ],
    },
    steps: {
      title: "Set one up.",
      items: [
        { title: "Add your address", text: "It has to start with https, because these messages can hold your customers’ details." },
        { title: "Choose the events", text: "Bounces and complaints are a good place to start, since those usually need something done." },
        { title: "Answer quickly", text: "Reply with a 200 as soon as you have the message, then do the slow work afterward. We wait up to 15 seconds." },
      ],
    },
    facts: {
      title: "The details",
      text: "The same event can reach you twice after a retry. Each delivery has its own ID, so you can skip one you’ve already handled.",
      rows: [["Events", "11, from sent to unsubscribed"], ["Addresses", "Up to 10"], ["Tries", "9 in all, over about two hours"], ["Delivery history", "30 days"], ["Turned off after", "20 failures in a row, with an email to you"]],
    },
    faq: [
      ["Do I need webhooks to see what happened?", "No. Logs shows the same things on screen. Webhooks are for when your app should react by itself."],
      ["Why didn’t I get an “opened” event?", "Opens are only counted for emails designed in AgentSendly, and some mail apps block the picture that shows an open. A missing open doesn’t mean the email wasn’t read."],
      ["Can I get a new signing secret?", "Yes, at any time. The old one stops working right away, so it helps to have your app ready for the change."],
    ],
    docs: "webhooks",
    related: ["reply-tracking", "email-api", "analytics"],
  },
  {
    slug: "smtp", name: "SMTP relay", menu: "For tools that send email", group: "Platform", icon: "up",
    title: "Works with the tools you can’t change.",
    lead: "Plenty of tools only ask for an SMTP server, the classic way to send email. Paste in four settings and their emails go through your domain and show up in your log.",
    seo: { title: "SMTP relay for WordPress, Supabase Auth and more", description: "Send email from WordPress, Supabase Auth or any tool with SMTP settings. Paste four values and see each email in your log." },
    demo: { id: "smtp", title: "Four settings, and you’re done.", text: "Look for “SMTP” or “outgoing mail” in the tool’s settings. The username can be any short name, and it’s how you’ll find these emails in Logs." },
    points: {
      title: "More than a plain mail server.",
      items: [
        { title: "You can see what happened", text: "Emails from old tools often go out and are never heard of again. Here you can look up if each one was delivered or bounced." },
        { title: "Named by where they come from", text: "Use wordpress for one tool and sign-in for another, and filter the log by that name." },
        { title: "Your domain’s good name", text: "Messages are signed for your domain, which helps inboxes trust them more than mail from a shared web host." },
        { title: "Same limits, same protection", text: "Blocked addresses are skipped and plan limits apply, exactly as they do with the API." },
      ],
    },
    steps: {
      title: "Move a tool over.",
      items: [
        { title: "Add your domain", text: "The From address in the tool has to be on it, otherwise the email is refused." },
        { title: "Make a sending key", text: "This is the password. A key that can only send is the safest choice for a tool you don’t control." },
        { title: "Paste and test", text: "Most tools have a “send test email” button. Then look in Logs to see it arrive." },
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
    title: "Find out what happened to any email.",
    lead: "When someone says “I never got it,” search for their address and you’ll see when it was sent, if it arrived, or why it bounced. Campaigns and automations are in the same log, and have results of their own.",
    seo: { title: "Email analytics and logs for every send", description: "See if each email was delivered, opened, clicked or bounced, and how each campaign did. Search by address and get an answer in seconds." },
    demo: { id: "logs", title: "Try the log.", text: "These are made-up emails in the real layout. Filter by status, open one, and follow it step by step." },
    points: {
      title: "Answers for the whole team.",
      items: [
        { title: "Support can look it up", text: "Search by address or subject, see what was sent and when it arrived, and reply with facts." },
        { title: "Bounces explain themselves", text: "You see the reason beside the bounce, so you can tell a typo from a full mailbox." },
        { title: "See who did what", text: "In a campaign, filter people by opened, clicked, unsubscribed or didn’t get it." },
        { title: "Your API calls are kept too", text: "Ask the API or your agent for the requests of the last 30 days, with their errors, for when the problem is before the email." },
      ],
    },
    more: { id: "results", title: "How a campaign did, at a glance.", text: "Four numbers tell you most of it. Below them are the links people clicked, which is often the clearest sign of what they cared about." },
    steps: {
      title: "How to read the numbers.",
      items: [
        { title: "Start with delivered", text: "If this is low, look at your addresses and your domain first. Better words can’t help an email that didn’t arrive." },
        { title: "Then look at clicks", text: "A click is something a person chose to do, so it’s steadier than opens for comparing two emails." },
        { title: "Watch unsubscribes", text: "A few are normal and even healthy. A sudden jump can mean the email went to the wrong group." },
      ],
    },
    facts: {
      title: "How we count",
      text: "No email tool can see everything, so here’s what our numbers include.",
      rows: [["Opens", "Emails designed here, picture-loading apps left out"], ["Clicks", "Links that are the same for everyone"], ["Private links, like resets", "Never tracked"], ["Your own HTML", "Sent as is, with no tracking"], ["Data you send with an email", "Kept 30 days"]],
    },
    faq: [
      ["Why is my open rate lower than in my old tool?", "Some mail apps load pictures by themselves, and that can look like an open. We leave out the ones we can recognize, so our number is often lower and closer to the truth."],
      ["Can I see how much money an email made?", "Yes, when your app tells us about the sale. Send an event with the amount, name it as the goal of a campaign or an automation, and the results add up what people spent after the email."],
      ["Can my app get these events too?", "Yes. Webhooks send the same events to your app as they happen, and you can also ask for a send through the API."],
    ],
    docs: "statuses",
    related: ["webhooks", "campaigns", "deliverability"],
  },
  {
    slug: "deliverability", name: "Deliverability", menu: "Help reaching the inbox", group: "Platform", icon: "check",
    title: "Give your emails their best chance at the inbox.",
    lead: "Inboxes decide who to trust by looking at your domain and how people react to your emails. We help you set up the first part and protect the second.",
    seo: { title: "Email deliverability: domain setup and protection", description: "Set up DKIM, SPF and DMARC with checks that tell you what to fix. Bad addresses are blocked and new domains warm up at a safe pace." },
    demo: { id: "records", title: "DNS, with someone beside you.", text: "DNS records are small notes on your domain that prove an email is really yours. This part can feel fiddly, so we check each record and tell you what to correct." },
    points: {
      title: "Looking after your good name.",
      items: [
        { title: "We keep an eye on your records", text: "Records sometimes disappear when a site moves. We check verified domains daily and email you if one goes missing." },
        { title: "A gentle start", text: "New workspaces begin at 1,000 emails a day, and that doubles each week. Inboxes are wary of strangers who send a lot at once." },
        { title: "Trouble is caught early", text: "If too many emails bounce or get reported, sending pauses and you get an email. It’s annoying in the moment, and much easier than repairing a bad reputation." },
        { title: "Campaigns are kept apart", text: "A campaign that goes badly pauses campaigns only. Your receipts and sign-in codes keep going." },
      ],
    },
    more: { id: "blocked", title: "Bad addresses stop here.", text: "An address that doesn’t exist is blocked after the first try, and so is anyone who marks you as spam. Sending to them again would only hurt you. You can see the list and unblock someone if it was a mistake." },
    steps: {
      title: "Habits that help most.",
      items: [
        { title: "Set up your domain fully", text: "DKIM and SPF prove who sent the email. DMARC tells inboxes what to do with fakes, and you’ll need all of them in place before you send a campaign." },
        { title: "Write to people who asked", text: "This matters more than any wording trick. When people want your email, inboxes notice." },
        { title: "Make leaving easy", text: "An unsubscribe is far better for you than a spam report, so our campaigns always carry the link." },
      ],
    },
    facts: {
      title: "The rules we follow",
      text: "They’re strict on purpose, because they protect your domain and the people you share the service with.",
      rows: [["Sending domains", "Up to 20"], ["Verified domains", "Checked again daily"], ["First day for a new sender", "1,000 emails"], ["Daily limit ends", "After six weeks"], ["Sending pauses at", "4% hard bounces or 0.2% spam reports"]],
    },
    faq: [
      ["Can you promise the inbox?", "No, and it’s wise to be careful with anyone who does. Gmail, Outlook and the others make that choice for each email. What we can do is get the parts in your control right."],
      ["How long does DNS take?", "Usually a few minutes, and now and then up to a day or two. We keep checking, so you can close the page and get on with something else."],
      ["When exactly does sending pause?", "When 4% of at least 200 emails in a week bounce for good, or 0.2% of at least 500 are reported as spam. A very bad day can also do it sooner. The workspace owner can start again once the cause is fixed."],
      ["Do you offer dedicated IP addresses?", "Not today. Your domain’s own reputation is what you build here, and it stays with you."],
    ],
    related: ["smtp", "analytics", "contact-lists"],
  },
];
