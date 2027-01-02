import type { Feature } from "./types.ts";

export const AUDIENCE: Feature[] = [
  {
    slug: "segments", name: "Smart segments", menu: "Groups that update themselves", group: "Audience", icon: "list",
    title: "Segments that stay up to date.",
    lead: "A segment is a rule, like “on the Pro plan and opened an email this month.” Contacts join and leave automatically as their data changes.",
    seo: { title: "Email segments that keep themselves up to date", description: "Group contacts by what they opened, clicked or told you. Segments update by themselves, so each campaign reaches the right people." },
    demo: { id: "segment", title: "Build a rule and see who matches.", text: "Turn the conditions on and off. In the app you see the same thing with your own contacts, so you can check the size of the group before you send." },
    points: {
      title: "Target by activity and contact data.",
      items: [
        { title: "Activity", text: "Find who opened, clicked or was sent something in the last few days. You can also find who didn’t, for example to send a reminder." },
        { title: "Contact details", text: "Use names, companies and any field of your own, like a plan or a city." },
        { title: "Source and lists", text: "Filter by how people joined, such as sign-up or event, or by the lists they’re on." },
        { title: "Match all or any", text: "Require every condition or at least one. Each segment is summarized in a plain sentence." },
      ],
    },
    steps: {
      title: "Create a segment.",
      items: [
        { title: "Choose a condition", text: "Pick a subject such as “Opened an email” or one of your fields." },
        { title: "Refine it", text: "Add more conditions to narrow or widen the group." },
        { title: "Use it in a campaign", text: "Send to the segment, or leave it out. Who’s in it is worked out when the campaign starts." },
      ],
    },
    facts: {
      title: "Limits",
      text: "If you need more than this, contact us.",
      rows: [["Segments", "Up to 100"], ["Conditions in one", "Up to 20"], ["Your own fields", "Up to 50 for each contact"], ["Updates", "Each time you open or use it"], ["Plan", "Every plan"]],
    },
    faq: [
      ["What’s the difference between a list and a segment?", "You put people on a list yourself. A segment fills itself from a rule. A good rule is to use lists for things people chose, like a newsletter, and segments for things that change."],
      ["Do opens tell the whole story?", "Not completely, because some mail apps hide them. Opens we can tell were made by a mail app loading pictures are left out. Clicks are a more reliable sign of interest."],
      ["Can I segment by what someone bought?", "If you save it as a field, yes. Your app can keep a field such as last_product up to date through the API."],
    ],
    related: ["contact-lists", "campaigns", "analytics"],
  },
  {
    slug: "contact-lists", name: "Contacts and lists", menu: "Everyone in one place", group: "Audience", icon: "mail",
    title: "Manage your contacts and lists.",
    lead: "Add contacts from a CSV file, by hand or through the API. Each address is one contact, and unsubscribes stay in place after every import.",
    seo: { title: "Contact and email list management", description: "Import contacts from CSV or by API, keep one record per address, and organize people in lists. Unsubscribes always stay in place." },
    demo: { id: "import", title: "Import from a spreadsheet.", text: "We match the columns we recognize and you choose the rest. New columns can become fields, ready to use in an email as {{plan}}." },
    points: {
      title: "Accurate contact data.",
      items: [
        { title: "No duplicate contacts", text: "Importing an existing contact updates it. Empty cells don’t overwrite saved data." },
        { title: "Import your unsubscribes", text: "Include the people who unsubscribed in your previous tool, and they’re blocked from the start." },
        { title: "Contact history", text: "See their details, their lists and the last 50 emails you sent them. Open any of those to follow what happened to it." },
        { title: "Sync from your app", text: "Add or update up to 1,000 contacts with one API request." },
      ],
    },
    steps: {
      title: "Import your contacts.",
      items: [
        { title: "Export from your current tool", text: "A CSV file is all you need. Include the unsubscribed column if it has one, so those people stay unsubscribed." },
        { title: "Match the columns", text: "Check our guesses and pick a list for the new people." },
        { title: "Confirm the source", text: "Tell us how these people joined, such as customers or sign-ups. You can use this in segments later." },
      ],
    },
    facts: {
      title: "Limits",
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
