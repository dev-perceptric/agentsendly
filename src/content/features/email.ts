import type { Feature } from "./types.ts";

export const EMAIL: Feature[] = [
  {
    slug: "campaigns", name: "Campaigns", menu: "One email to many people", group: "Email", icon: "rss",
    title: "Send your news to everyone who asked for it.",
    lead: "Write one email, pick who gets it, and send it now or at a time that suits them. A checklist looks it over first, so you can press Send without that sinking feeling.",
    seo: { title: "Email campaigns with a checklist before you send", description: "Send newsletters and product news to your lists and segments. AgentSendly checks each campaign first and skips anyone who unsubscribed." },
    demo: { id: "campaign", title: "A checklist that has your back.", text: "Send stays off until each part is ready. If your contacts have no {{city}} and your email uses it, you hear about it before anyone reads “Hello from .”" },
    points: {
      title: "The careful parts are done for you.",
      items: [
        { title: "Nobody gets it twice", text: "Each address gets one copy, even when a person is on three of your lists or someone presses Send again." },
        { title: "People who left stay left", text: "Anyone who unsubscribed, bounced or marked you as spam is skipped. We check once more as each email goes out, because people can leave while it’s sending." },
        { title: "You can still change your mind", text: "Pause a campaign while it’s going out, then resume it or stop it for good. Emails that never went are given back to your plan." },
        { title: "Receipts don’t wait in line", text: "Campaigns go after the emails your app sends, so a big newsletter won’t hold up someone’s sign-in code." },
      ],
    },
    steps: {
      title: "From a blank page to sent.",
      items: [
        { title: "Pick who gets it", text: "Choose everyone, or some lists and segments. You can leave groups out too, which helps when a few people already heard the news." },
        { title: "Design the email", text: "Start from one of 49 campaign templates or an empty page, then send a test to up to five teammates." },
        { title: "Send or schedule", text: "Choose a time up to 30 days ahead. If someone joins the segment before then, they get it as well." },
      ],
    },
    facts: {
      title: "Good to know before you start",
      text: "Campaigns need a little more setup than a receipt, mostly because the law and the big inboxes ask for it.",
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
    title: "The right email, at the moment it helps.",
    lead: "Someone signs up, a trial is about to end, or a card is declined. Set up the emails once, and each person gets them at their own pace while you get on with your day.",
    seo: { title: "Email automations for apps and shops", description: "Send a welcome series, trial reminders or a nudge about a failed payment. Start it from a list, an event or a click, and see how each email did." },
    demo: { id: "flow", title: "See where each person goes.", text: "An automation is a list of steps, from top to bottom. This one waits to see if someone clicks, then sends the email that fits. Pick a path to follow it." },
    points: {
      title: "Set it up without worrying.",
      items: [
        { title: "Start from a ready-made one", text: "There are 8 to pick from, including a welcome series, a trial that’s ending and a failed payment. The emails are written, so you add your links and the details only you know." },
        { title: "Each step happens once", text: "Every step is saved together with the email it sends. If something restarts halfway, people carry on from where they were, without a second copy." },
        { title: "People leave when it’s right", text: "Someone pays, so the reminders stop. Pick the event that ends an automation early, and anyone who unsubscribes is taken out as well." },
        { title: "Change it while it runs", text: "Edit the steps whenever you like. People already inside finish the version they started, and everyone after them gets the new one." },
      ],
    },
    more: { id: "event", title: "Your app says what happened.", text: "An event is a short message from your app, like “this trial has started.” One request is enough. What you send along, like the plan’s name, can go in the emails or decide which path someone takes." },
    steps: {
      title: "From an idea to live.",
      items: [
        { title: "Pick what starts it", text: "Someone joins a list, your app sends an event, or a person clicks a link in one of your emails." },
        { title: "Add your steps", text: "Send an email, wait a few days, or split people into two paths. Each step tells you what it still needs, so nothing gets missed." },
        { title: "Go live and watch", text: "See who’s inside, which step they’re on, and how many people opened and clicked each email." },
      ],
    },
    facts: {
      title: "Good to know before you start",
      text: "Automations follow the same rules as campaigns, because they reach people over time and those people need a way out.",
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
    title: "The emails your customers are waiting for.",
    lead: "Receipts, sign-in codes and alerts go to one person because something happened. Send them with one request, and see what became of each one.",
    seo: { title: "Transactional email for receipts, codes and alerts", description: "Send receipts, sign-in codes and alerts with one API call. Design them visually, schedule them, retry safely and see what happened to each one." },
    demo: { id: "moments", title: "Something happens, and an email follows.", text: "Your app says what happened and passes the details. We fill in the design, check the address and send it. Pick a moment to see the email it makes." },
    points: {
      title: "Made for emails that have to be right.",
      items: [
        { title: "The words live outside your code", text: "Your app sends the data and the design stays in AgentSendly, so a teammate can fix a typo without a release." },
        { title: "Gaps stop the send", text: "If an email needs a total and your app forgot it, you get an error that names the field. Nobody receives “Your total is .”" },
        { title: "Schedule it for later", text: "Set a time up to 7 days ahead for things like a booking reminder, and cancel it if the booking changes." },
        { title: "Files and copies come along", text: "Attach up to 5 files, add cc and bcc, and tag each send so you can find it again." },
      ],
    },
    more: { id: "retry", title: "A retry won’t send it twice.", text: "Networks drop answers now and then. Give each email a key, like the order number, and a repeated request gets the first answer back. Your customer still gets one receipt." },
    steps: {
      title: "Your first one takes three steps.",
      items: [
        { title: "Add your domain", text: "We list the DNS records to copy and check them for you. Until they’re ready, you can send to yourself." },
        { title: "Design the email", text: "Pick from 47 templates, or start fresh. Put {{name}} or {{total}} where your data goes." },
        { title: "Call it from your app", text: "Send the address and the data. You can use the API, SMTP or your AI agent, and they all show in the same log." },
      ],
    },
    facts: {
      title: "The limits, in one place",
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
    title: "Design emails the way you’d arrange a page.",
    lead: "Drag in text, pictures and buttons, and see how it looks on a phone as you go. Your team can work on it together, and no one has to touch HTML.",
    seo: { title: "Visual email editor for teams, no HTML needed", description: "Design emails with blocks, see them on desktop and phone, leave comments and go back to older versions. Start from more than 90 templates." },
    demo: { id: "editor", title: "Click a part and change it.", text: "This is a small version of the editor. Pick a block to see what you can set, or switch to the phone view to check how it folds." },
    points: {
      title: "Room for the whole team.",
      items: [
        { title: "Your brand is already there", text: "Save your logo, colors and fonts in a brand kit once, so a new email starts out looking like yours." },
        { title: "Comments sit on the design", text: "Pin a note to the exact button you mean, reply in a thread, and resolve it when it’s done." },
        { title: "Older versions are kept", text: "Look back at how an email was before a change and restore it. It makes trying things feel a lot safer." },
        { title: "Reuse what works", text: "Save a footer or a greeting as a snippet and drop it into your other emails." },
      ],
    },
    steps: {
      title: "How an email comes together.",
      items: [
        { title: "Choose a start", text: "There are 96 templates, sorted by what they’re for and the kind of business. An empty page works too." },
        { title: "Make it yours", text: "Change the words, pictures and colors. Add your own data as {{first_name}}, with a fallback for when it’s missing." },
        { title: "Check it, then use it", text: "Look at it on desktop, on a phone and in dark mode, and send yourself a test. Then use it from your app or in a campaign." },
      ],
    },
    facts: {
      title: "What you can put in an email",
      text: "Most emails only need three or four of these. The rest are there for the day you want them.",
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
    title: "People write back. Your team answers together.",
    lead: "When someone answers one of your emails, it lands in one shared place with the whole story beside it. You’ll see what they answered, who they are and what your team already said, so writing back is easy.",
    seo: { title: "Shared inbox for replies to your emails", description: "Read and answer replies to your campaigns, automations and app emails as a team. Share the work, leave private notes and see who is waiting." },
    demo: { id: "inbox", title: "One conversation, one place.", text: "Ana wrote back about a cracked mug. Write a note for your team or send her an answer, and watch how each one looks. A note stays with your team." },
    points: {
      title: "Made for sharing the work.",
      items: [
        { title: "You see what they answered", text: "The email you sent sits above the conversation, along with the lists that person is on. That saves you from asking what an answer is about." },
        { title: "One person looks after it", text: "Give a conversation to a teammate, or take it yourself. It shows in the list, so two people are less likely to answer the same customer." },
        { title: "Notes stay private", text: "Leave a note when you need a second opinion. It has its own color, which makes it hard to mix up with an answer." },
        { title: "Unchecked senders are marked", text: "It’s easy to fake the name on an email. When we can’t check where one came from, you’ll see a warning before you share anything private." },
      ],
    },
    steps: {
      title: "Ready in a few minutes.",
      items: [
        { title: "Turn it on", text: "One button covers new emails from your campaigns and automations. If you’d like some answers to go to a mailbox you already have, pick that address on the email." },
        { title: "Let your app join in", text: "For emails your app sends, add replies: true to the request. Your webhooks keep getting those answers too." },
        { title: "Answer and mark it done", text: "Your answer comes from the address they wrote to and stays in the same thread. If they write again, the conversation opens again." },
      ],
    },
    facts: {
      title: "What it does today",
      text: "The Inbox is for answers to emails you send with AgentSendly. New emails that people write to your own address still go to the mailbox you have now.",
      rows: [["Plan", "Every plan"], ["What it uses", "1 email for each answer you send"], ["Files they send", "Yes, up to 40 MB an email"], ["Files you send", "Not yet, so share a link"], ["Replies in one conversation", "Up to 500"], ["Out-of-office notes", "Never open a conversation"], ["Email when someone answers", "Yes, grouped and at most every 15 minutes"], ["Live chat", "No, it’s for email"]],
    },
    faq: [
      ["Do people see that we use a shared inbox?", "They see an answer from the address your first email came from. If they look closely at where their reply goes, they’ll find an address on our domain, which is how it gets back to you."],
      ["What happens if I turn it off?", "Your conversations stay. New campaigns and automations send answers to your reply address again, and answers to emails that already went out still come in."],
      ["How do I know someone wrote back?", "We email whoever looks after the conversation, or the workspace’s owners when nobody does yet. Each person picks which ones they want in the Inbox menu."],
      ["Can I connect Gmail or Outlook?", "Not today. If your team is happy in a mailbox you already have, set it as the reply address and answers will go straight there."],
      ["Does it write answers for me?", "No, the words are yours. That can feel slower on a busy day, and it helps people feel that someone read what they wrote."],
    ],
    docs: "inbox",
    related: ["reply-tracking", "campaigns", "contact-lists"],
  },
  {
    slug: "reply-tracking", name: "Reply tracking", menu: "Answers reach your app", group: "Email", icon: "reply",
    title: "When a customer writes back, your app knows.",
    lead: "People answer receipts and reminders all the time. Reply tracking hands each answer to your app, tied to the email it’s about, so it doesn’t vanish into a no-reply address.",
    seo: { title: "Email reply tracking by webhook", description: "Get each reply to your app’s emails as a signed webhook, with the text, the sender and the email it answers. Turn it on per send." },
    demo: { id: "reply", title: "One reply, all the context.", text: "The webhook carries the reply and the email it answers, with your tags. That way your app knows Mia means order 1042 without asking her." },
    points: {
      title: "Enough detail to act on.",
      items: [
        { title: "You know which email it’s about", text: "Each reply comes with the send it answers and the tags you gave it, like an order number or a ticket." },
        { title: "Out-of-office notes are marked", text: "Automatic answers have their own flag, so you can skip them and keep your team’s attention for real people." },
        { title: "Senders are checked", text: "A field tells you if the sender’s address checked out. It’s worth a look before your app acts on what a reply asks for." },
        { title: "Signed like other webhooks", text: "Each request has a signature your app can check, so you can tell it came from us." },
      ],
    },
    steps: {
      title: "Turn it on in three steps.",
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
