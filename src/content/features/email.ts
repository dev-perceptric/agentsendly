import type { Feature } from "./types.ts";

export const EMAIL: Feature[] = [
  {
    slug: "campaigns", name: "Campaigns", menu: "One email to many people", group: "Email", icon: "rss",
    title: "Email campaigns for your subscribers.",
    lead: "Send newsletters and product updates to your lists and segments, now or on a schedule. Each campaign is checked before it can be sent.",
    seo: { title: "Email campaigns with a checklist before you send", description: "Send newsletters and product news to your lists and segments. AgentSendly checks each campaign first and skips anyone who unsubscribed." },
    demo: { id: "campaign", title: "A checklist before every send.", text: "Sending is disabled until each part is ready. If your email uses a field that your contacts are missing, such as {{city}}, the checklist tells you." },
    points: {
      title: "Built-in safeguards.",
      items: [
        { title: "No duplicate emails", text: "Each address gets one copy, even when a person is on three of your lists or someone presses Send again." },
        { title: "Unsubscribes are respected", text: "Anyone who unsubscribed, bounced or marked you as spam is skipped. We check again as each email is sent." },
        { title: "Pause or stop at any time", text: "Pause a campaign while it’s sending, then resume or stop it. Unsent emails are returned to your plan." },
        { title: "App emails go first", text: "Campaigns go after the emails your app sends, so a big newsletter won’t hold up someone’s sign-in code." },
      ],
    },
    steps: {
      title: "Create a campaign.",
      items: [
        { title: "Pick who gets it", text: "Choose everyone, or some lists and segments. You can also exclude lists and segments." },
        { title: "Design the email", text: "Start from one of 49 campaign templates or an empty page, then send a test to up to five teammates." },
        { title: "Send or schedule", text: "Choose a time up to 30 days ahead. If someone joins the segment before then, they get it as well." },
      ],
    },
    facts: {
      title: "Requirements and limits",
      text: "Campaigns need more setup than transactional email, because of anti-spam laws and mailbox provider rules.",
      rows: [["Plan", "Any paid plan"], ["What you need", "A verified domain and a postal address"], ["Unsubscribe link", "In every campaign"], ["Schedule ahead", "Up to 30 days"], ["What it uses", "1 email for each person"], ["A goal counts for", "1 to 90 days after the email"], ["A new sender’s first day", "1,000, then double each week"]],
    },
    faq: [
      ["Can I try campaigns on the Free plan?", "You can build one, and once your domain is verified you can send tests to people in your workspace. Sending to your contacts needs a paid plan."],
      ["Why do I have to add a postal address?", "Laws in many countries, including CAN-SPAM in the United States, ask for one in marketing email. You add it once and it goes in each campaign."],
      ["Can I send to a list I bought?", "No. People on a bought list never asked to hear from you, so many of them report the email as spam, and that hurts how well your other emails arrive. Importing one is refused."],
      ["Can I run an A/B test?", "Yes. Write two subjects or two designs and send both to 5 to 50% of your people. After the time you pick, the one with more opens, more clicks or more people reaching your goal goes to everyone else. You can also split it half and half. Nobody gets both."],
      ["Can I see who bought something after it?", "Yes, when your app sends an event for it. Name that event as the campaign’s goal, and the results show how many people reached it and what their orders add up to."],
      ["Can people choose what they get?", "Yes. Make topics in Audience, like Product news or Offers, and pick one for a campaign or an automation. The unsubscribe page lists them, so someone can turn one off and keep the rest."],
      ["What if someone unsubscribes by mistake?", "The page they land on has an Undo button, and the link in the email lets them come back later. It has to be them: no import, API call or teammate can sign them up again."],
    ],
    related: ["segments", "email-editor", "analytics"],
  },
  {
    slug: "automations", name: "Automations", menu: "Emails that send themselves", group: "Email", icon: "loop",
    title: "Email automation for the customer lifecycle.",
    lead: "Send a series of emails when someone signs up, a trial is ending or a payment fails. Set it up once, and each person moves through it automatically.",
    seo: { title: "Email automations for apps and shops", description: "Send a welcome series, trial reminders or a nudge about a failed payment. Start it from a list, an event or a click, and see how each email did." },
    demo: { id: "flow", title: "Build each step visually.", text: "An automation is a list of steps, from top to bottom. This one waits to see if someone clicks, then sends the matching email. Select a path to follow it." },
    points: {
      title: "Designed to run reliably.",
      items: [
        { title: "Ready-made automations", text: "There are 8 to pick from, including a welcome series, a trial that’s ending and a failed payment. The emails are already written, so you only add your links and details." },
        { title: "Each step runs once", text: "Every step is saved together with the email it sends. After an interruption, people continue from the same step without a duplicate email." },
        { title: "Exit conditions", text: "Choose an event that ends the automation early, such as a payment. Anyone who unsubscribes is removed as well." },
        { title: "Edit while it’s live", text: "Edit the steps whenever you like. People already inside finish the version they started, and everyone after them gets the new one." },
      ],
    },
    more: { id: "event", title: "Start automations from your app.", text: "Send an event with one API request, such as “trial started.” Its data, such as the plan name, can appear in the emails or decide which path someone takes. The Events page lists each event and what it started." },
    steps: {
      title: "Create an automation.",
      items: [
        { title: "Pick what starts it", text: "Someone joins a list, your app sends an event, or a person clicks a link in one of your emails." },
        { title: "Add your steps", text: "Send an email, wait a few days, or split people into two paths. Each step shows what is still missing." },
        { title: "Go live and review results", text: "See who’s inside, which step they’re on, and how many people opened and clicked each email." },
      ],
    },
    facts: {
      title: "Requirements and limits",
      text: "Automations follow the same consent and unsubscribe rules as campaigns.",
      rows: [["Plan", "Any paid plan. Building and testing is free"], ["Automations", "100"], ["Steps in one", "50"], ["Longest wait", "365 days"], ["What it uses", "1 email for each one sent"], ["Unsubscribe link", "In every email"], ["Events", "Up to 1,200 a minute for each key"]],
    },
    faq: [
      ["What happens to people already on my list?", "They stay as they are. An automation starts for people who join after it goes live, so an old list won’t suddenly get a welcome email."],
      ["Can someone get the same series twice?", "Only if you allow it. By default, a person goes through once. For things that can happen again, like a failed payment, you can let them back in after a number of days."],
      ["Can I test two versions?", "Yes. An A/B split sends part of your people one way and the rest the other. Add a goal, like a paid order, and each path shows how many people reached it."],
      ["Does it send texts or push messages?", "No, it’s for email. A webhook step can tell your own app when someone reaches a point, and your app can take it from there."],
    ],
    docs: "events",
    related: ["segments", "campaigns", "email-api"],
  },
  {
    slug: "transactional-email", name: "Transactional email", menu: "Receipts, codes and alerts", group: "Email", icon: "send",
    title: "Transactional email your customers can rely on.",
    lead: "Send receipts, sign-in codes and alerts with one request, and follow the delivery status of each one.",
    seo: { title: "Transactional email for receipts, codes and alerts", description: "Send receipts, sign-in codes and alerts with one API call. Design them visually, schedule them, retry safely and see what happened to each one." },
    demo: { id: "moments", title: "From app event to email.", text: "Your app sends the details. We fill in the design, check the address and send the email. Select an example to see the result." },
    points: {
      title: "Built for important emails.",
      items: [
        { title: "Content separate from code", text: "Your app sends the data and the design stays in AgentSendly, so a teammate can fix a typo without a release." },
        { title: "Missing data is caught", text: "If a required field is missing, the send is refused with an error that names the field." },
        { title: "Scheduled sending", text: "Set a time up to 7 days ahead for things like a booking reminder, and cancel it if the booking changes." },
        { title: "Attachments and copies", text: "Attach up to 5 files, add cc and bcc, and tag each send so you can find it again." },
      ],
    },
    more: { id: "retry", title: "Retries without duplicates.", text: "Give each email an idempotency key, such as the order number. A repeated request returns the original response, and your customer gets one receipt." },
    steps: {
      title: "Get started in three steps.",
      items: [
        { title: "Add your domain", text: "We list the DNS records to copy and check them for you. Until they’re ready, you can send to yourself." },
        { title: "Design the email", text: "Pick from 47 templates, or start fresh. Put {{name}} or {{total}} where your data goes." },
        { title: "Call it from your app", text: "Send the address and the data. You can use the API, SMTP or your AI agent, and they all show in the same log." },
      ],
    },
    facts: {
      title: "Limits",
      text: "Going over your plan never costs extra. New sends are refused with a clear error until the next month or a bigger plan.",
      rows: [["Plan", "Every plan, Free included"], ["Attachments", "5 files, 10 MB together"], ["Schedule ahead", "Up to 7 days"], ["In one request", "Up to 100 emails"], ["A repeat with the same key", "Safe for 24 hours"], ["Designed emails", "Up to 200"]],
    },
    faq: [
      ["What makes an email transactional?", "It goes to one person because of something they did or need to know, like a payment or a password reset. News and offers to many people are campaigns, and those need an unsubscribe link."],
      ["Can I send HTML I already have?", "Yes. Pass your finished HTML and a subject with the request. It goes out as you wrote it, and it shows in the same log."],
      ["What happens if my app asks for too much at once?", "You get an error that says how long to wait. Each plan has its own number of requests a second, starting at 1 on Free."],
    ],
    docs: "send",
    related: ["email-api", "smtp", "webhooks"],
  },
  {
    slug: "email-editor", name: "Email editor", menu: "Design without code", group: "Email", icon: "pen",
    title: "A visual email editor for your team.",
    lead: "Design emails from drag-and-drop blocks and preview them on desktop and phone. Your team can work together, with no HTML needed.",
    seo: { title: "Visual email editor for teams, no HTML needed", description: "Design emails with blocks, see them on desktop and phone, leave comments and go back to older versions. Start from more than 90 templates." },
    demo: { id: "editor", title: "Try the editor.", text: "This is a small version of the editor. Select a block to see its settings, or switch to the phone view." },
    points: {
      title: "Made for teamwork.",
      items: [
        { title: "Brand kit", text: "Save your logo, colors and fonts in a brand kit once, and new emails use them from the start." },
        { title: "Comments on the design", text: "Pin a note to the exact button you mean, reply in a thread, and resolve it when it’s done." },
        { title: "Version history", text: "Review earlier versions of an email and restore one at any time." },
        { title: "Reusable snippets", text: "Save a footer or a greeting as a snippet and drop it into your other emails." },
      ],
    },
    steps: {
      title: "Create an email.",
      items: [
        { title: "Choose a start", text: "There are 96 templates, sorted by what they’re for and the kind of business. An empty page works too." },
        { title: "Customize it", text: "Change the words, pictures and colors. Add your own data as {{first_name}}, with a fallback for when it’s missing." },
        { title: "Check it, then use it", text: "Look at it on desktop, on a phone and in dark mode, and send yourself a test. Then use it from your app or in a campaign." },
      ],
    },
    facts: {
      title: "What you can put in an email",
      text: "Combine these blocks in any order.",
      rows: [["Basics", "Headings, text, pictures, buttons, lists"], ["Layout", "Columns, dividers, spacers"], ["Richer blocks", "Video, products, events, quotes"], ["Smart blocks", "Countdowns, parts only some people see"], ["Your own code", "An HTML block"], ["Templates", "96"]],
    },
    faq: [
      ["Do I need to know HTML?", "No. If you do know it, there’s an HTML block for the parts you want to write by hand."],
      ["Will my app break when someone edits an email?", "The send uses the newest saved design, so new words go out right away. If someone adds a field your app doesn’t send, that send is refused with the field’s name. Giving new fields a fallback avoids that."],
      ["Can I bring a design from another tool?", "You can send finished HTML from any tool through the API. Turning that HTML into editable blocks isn’t something the editor does today."],
    ],
    related: ["ai-email-design", "campaigns", "transactional-email"],
  },
  {
    slug: "inbox", name: "Inbox", menu: "Answers your team can share", group: "Email", icon: "mail",
    title: "A shared inbox for email replies.",
    lead: "Replies to your emails arrive in one place for your whole team, with the original email, the contact’s details and the full conversation.",
    seo: { title: "Shared inbox for replies to your emails", description: "Read and answer replies to your campaigns, automations and app emails as a team. Share the work, leave private notes and see who is waiting." },
    demo: { id: "inbox", title: "The full conversation in one place.", text: "In this example, a customer replied about a damaged order. Write a private note for your team or send a reply." },
    points: {
      title: "Work on replies as a team.",
      items: [
        { title: "The original email", text: "The email you sent sits above the conversation, along with the lists that person is on." },
        { title: "Assign conversations", text: "Assign a conversation to a teammate or to yourself. The list shows who has it, which helps avoid duplicate replies." },
        { title: "Private notes", text: "Discuss a conversation with your team in notes. They have their own color, so they’re easy to tell apart from replies." },
        { title: "Sender verification", text: "When we can’t verify where an email came from, the conversation shows a warning." },
      ],
    },
    steps: {
      title: "Set up the Inbox.",
      items: [
        { title: "Turn it on", text: "One button covers new emails from your campaigns and automations. If you’d like some answers to go to a mailbox you already have, pick that address on the email." },
        { title: "Include app emails", text: "For emails your app sends, add replies: true to the request. Your webhooks keep getting those answers too." },
        { title: "Reply and mark it done", text: "Your answer comes from the address they wrote to and stays in the same thread. If they write again, the conversation opens again." },
      ],
    },
    facts: {
      title: "What it does today",
      text: "The Inbox is for answers to emails you send with AgentSendly. New emails that people write to your own address still go to the mailbox you have now.",
      rows: [["Plan", "Every plan"], ["What it uses", "1 email for each answer you send"], ["Files they send", "Yes, up to 40 MB an email"], ["Files you send", "Not yet, so share a link"], ["Replies in one conversation", "Up to 500"], ["Out-of-office notes", "Never open a conversation"], ["Email when someone answers", "Yes, grouped and at most every 15 minutes"], ["Live chat", "No, it’s for email"]],
    },
    faq: [
      ["Do people see that we use a shared inbox?", "They see an answer from the address your first email came from. The reply address is on our domain, which is how replies reach your Inbox, and recipients can see it if they look."],
      ["What happens if I turn it off?", "Your conversations stay. New campaigns and automations send answers to your reply address again, and answers to emails that already went out still come in."],
      ["How do I know someone wrote back?", "We email whoever looks after the conversation, or the workspace’s owners when nobody does yet. Each person picks which ones they want in the Inbox menu."],
      ["Can I connect Gmail or Outlook?", "Not today. To use an existing mailbox, set it as the reply address and replies will go there."],
      ["Does it write answers for me?", "No. Your team writes each reply."],
    ],
    docs: "inbox",
    related: ["reply-tracking", "campaigns", "contact-lists"],
  },
  {
    slug: "reply-tracking", name: "Reply tracking", menu: "Answers reach your app", group: "Email", icon: "reply",
    title: "Receive email replies in your app.",
    lead: "Reply tracking sends each customer reply to your app as a webhook, linked to the email it answers.",
    seo: { title: "Email reply tracking by webhook", description: "Get each reply to your app’s emails as a signed webhook, with the text, the sender and the email it answers. Turn it on per send." },
    demo: { id: "reply", title: "Each reply with its context.", text: "The webhook carries the reply and the email it answers, with your tags, such as an order number." },
    points: {
      title: "The details your app needs.",
      items: [
        { title: "Linked to the original email", text: "Each reply comes with the send it answers and the tags you gave it, like an order number or a ticket." },
        { title: "Out-of-office notes are marked", text: "Automatic answers have their own flag, so your app can ignore them." },
        { title: "Sender verification", text: "A field shows whether the sender’s address was verified. Check it before your app acts on a reply." },
        { title: "Signed webhooks", text: "Each request has a signature your app can check, so you can tell it came from us." },
      ],
    },
    steps: {
      title: "Set up reply tracking.",
      items: [
        { title: "Add a webhook", text: "Give us an https address and choose the “Replied” event." },
        { title: "Ask for replies", text: "Send your email with replies set to true. You choose this for each send, so only the emails you want are open for answers." },
        { title: "Use the answer", text: "Open a ticket, post it in your team’s chat, or pass it to an AI agent that drafts a response." },
      ],
    },
    facts: {
      title: "What it does today",
      text: "Reply tracking is a tool for your app. If people should read and answer the replies too, turn on the Inbox and they’ll show up in both places.",
      rows: [["Where replies arrive", "Your webhook address, and the Inbox when it’s on"], ["What you get", "Sender, subject, text and HTML"], ["Attachments", "Listed by name. The files are in the Inbox"], ["Works with", "Emails sent by API or your agent"], ["Turned on", "For each send"]],
    },
    faq: [
      ["Can I read replies inside AgentSendly?", "Yes. Turn on the Inbox and your team can read and answer them there, while your webhook still gets each one. If you’d rather have replies land in a mailbox you already use, set a reply-to address on the email."],
      ["Can I use reply tracking and a reply-to address together?", "One send uses one or the other, because both decide where the answer goes."],
      ["What if my server is down when a reply comes in?", "We try again 8 more times over about two hours. After that, you can send it again by hand from Webhooks."],
    ],
    docs: "replies",
    related: ["inbox", "webhooks", "transactional-email"],
  },
];
