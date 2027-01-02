import type { Feature } from "./types.ts";

export const AUDIENCE: Feature[] = [
  {
    slug: "segments", name: "Smart segments", menu: "Groups that update themselves", group: "Audience", icon: "list",
    title: "Reach the right people without sorting a spreadsheet.",
    lead: "A segment is a rule, like “on the Pro plan and opened an email this month.” People move in and out by themselves as things change, so the group is up to date whenever you use it.",
    seo: { title: "Email segments that keep themselves up to date", description: "Group contacts by what they opened, clicked or told you. Segments update by themselves, so each campaign reaches the right people." },
    demo: { id: "segment", title: "Build a rule and see who fits.", text: "Turn the conditions on and off. In the app you see the same thing with your own contacts, so you can tell if a rule is too tight before you send." },
    points: {
      title: "Rules made from things you know.",
      items: [
        { title: "What people did", text: "Find who opened, clicked or was sent something in the last few days. You can also find who didn’t, which is handy for a gentle nudge." },
        { title: "What you know about them", text: "Use names, companies and any field of your own, like a plan or a city." },
        { title: "Where they came from", text: "Tell people who signed up apart from those you met at an event, or go by the lists they’re on." },
        { title: "All of it, or any of it", text: "Ask for every condition to match, or for at least one. A segment reads back to you as a plain sentence." },
      ],
    },
    steps: {
      title: "A segment in a minute or two.",
      items: [
        { title: "Choose what to ask", text: "Pick a subject such as “Opened an email” or one of your fields." },
        { title: "Add conditions", text: "Start with one, since each condition you add makes the group smaller. It’s easy to go too narrow at first." },
        { title: "Use it in a campaign", text: "Send to the segment, or leave it out. Who’s in it is worked out when the campaign starts." },
      ],
    },
    facts: {
      title: "How far segments go",
      text: "These limits are roomy for most teams. If you run into one, tell us what you’re building.",
      rows: [["Segments", "Up to 100"], ["Conditions in one", "Up to 20"], ["Your own fields", "Up to 50 for each contact"], ["Updates", "Each time you open or use it"], ["Plan", "Every plan"]],
    },
    faq: [
      ["What’s the difference between a list and a segment?", "You put people on a list yourself. A segment fills itself from a rule. A good rule is to use lists for things people chose, like a newsletter, and segments for things that change."],
      ["Do opens tell the whole story?", "They’re a helpful hint more than a fact, because some mail apps hide them. Opens we can tell were made by a mail app loading pictures are left out. Clicks are the safer sign of interest."],
      ["Can I segment by what someone bought?", "If you save it as a field, yes. Your app can keep a field such as last_product up to date through the API."],
    ],
    related: ["contact-lists", "campaigns", "analytics"],
  },
  {
    slug: "contact-lists", name: "Contacts and lists", menu: "Everyone in one place", group: "Audience", icon: "mail",
    title: "Keep your contacts tidy from the first import.",
    lead: "Bring people in from a CSV file, by hand or from your app. Each address is one contact, and someone who unsubscribed stays that way whatever you import later.",
    seo: { title: "Contact and email list management", description: "Import contacts from CSV or by API, keep one record per address, and organize people in lists. Unsubscribes always stay in place." },
    demo: { id: "import", title: "Your spreadsheet, understood.", text: "We match the columns we recognize and you choose the rest. New columns can become fields, ready to use in an email as {{plan}}." },
    points: {
      title: "Small things that prevent big mix-ups.",
      items: [
        { title: "One address, one person", text: "Importing someone twice updates them. An empty cell doesn’t wipe what you already know." },
        { title: "Unsubscribes travel with you", text: "Tell us which people left in your old tool, and they’re blocked here from the start." },
        { title: "A page for each person", text: "See their details, their lists and the last 50 emails you sent them. Open any of those to follow what happened to it." },
        { title: "Your app can keep it fresh", text: "Add or update up to 1,000 contacts with one API request, so a new customer shows up without an export." },
      ],
    },
    steps: {
      title: "Moving in is quick.",
      items: [
        { title: "Export from your current tool", text: "A CSV file is all you need. Include the unsubscribed column if it has one, so those people are respected here too." },
        { title: "Match the columns", text: "Check our guesses and pick a list for the new people." },
        { title: "Tell us where they came from", text: "Customers, sign-ups, an event? We ask because permission matters, and you can use the answer in segments later." },
      ],
    },
    facts: {
      title: "The numbers",
      text: "Contacts don’t change your price. You pay for the emails you send.",
      rows: [["Contacts", "Up to 1,000,000"], ["Lists", "Up to 200"], ["Topics people can turn off", "Up to 20"], ["Your own fields", "Up to 50 for each contact"], ["By API", "1,000 contacts a request"], ["Bought or rented lists", "Refused"]],
    },
    faq: [
      ["Do I pay for contacts I don’t email?", "No. Plans are based on emails sent, so you can keep people you only write to once a year."],
      ["Do I need contacts to send receipts?", "No. Your app can send to any address directly. Contacts are for campaigns."],
      ["What happens when I delete someone who unsubscribed?", "Their details go, and the block stays. If they’re imported again by accident, they still won’t get your campaigns."],
      ["Do you have sign-up forms?", "Not today. You can keep the form you have and let your app add each new person through the API."],
    ],
    related: ["segments", "campaigns", "email-api"],
  },
];
