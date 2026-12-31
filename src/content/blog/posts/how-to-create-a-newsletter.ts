import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-create-a-newsletter",
  keyword: "how to create a newsletter",
  title: "How to create a newsletter, step by step",
  description: "Learn how to create a newsletter from the first idea to the first issue, with a simple format, three emails to copy and a checklist for sending day.",
  intro: [
    "A newsletter gives you a regular way to reach people who chose to hear from you. It can bring customers back to a shop, keep members informed or build an audience for your work. The part many people find hard is keeping it going after the third issue, so it’s worth planning for that from the beginning.",
    "By the end of this guide, you’ll have a clear purpose for your newsletter, a format you can reuse, and a first issue that’s ready to send. The examples follow a small plant shop called Fern Street, and you can replace its details with your own.",
  ],
  sections: [
    {
      id: "decide-the-purpose",
      title: "Decide who it’s for and what it promises",
      blocks: [
        { p: "Readers stay subscribed when they know what they’ll get and keep getting it. Before you open any software, write one sentence that names the reader, the benefit and how often it arrives. A pattern that works well is: “A [how often] email that helps [who] to [do what].”" },
        { p: "For Fern Street, a first attempt might be “News and updates from our shop.” That describes what the shop wants to say, and a stranger would have little reason to sign up. A better version is “A short email every other Thursday that helps people in small apartments keep their plants alive.” It names the reader, and it tells the owner what belongs in each issue." },
        { p: "Choose one goal for the business as well, because it decides what you’ll measure. Fern Street wants more visits to its shop, so it’ll count clicks on opening hours and workshop bookings. A consultant might count replies instead." },
      ],
    },
    {
      id: "choose-a-format",
      title: "Choose a format you can repeat",
      blocks: [
        { p: "A fixed format saves time, since you fill in parts you already know instead of starting from an empty page. It helps readers too, because they learn where to find what they like. Pick the format that suits the time you have available." },
        {
          table: {
            head: ["Format", "What’s in it", "A good fit when", "Rough effort"],
            rows: [
              ["One useful article", "A single tip or story of 300 to 500 words", "You have knowledge to share", "Two to three hours"],
              ["A short digest", "Four or five links, each with a sentence on why it matters", "You read widely in your field", "One to two hours"],
              ["Shop or product news", "One main item, a tip and dates to remember", "You have regular stock, events or releases", "One to two hours"],
              ["A personal letter", "Plain text from one person about what they’re working on", "Readers follow you as a person", "One hour or more"],
            ],
          },
        },
        { p: "The effort figures are estimates to help you plan, and your own first issues will probably take longer. If you’re unsure, start with one main item and one small extra. You can add sections later, whereas removing one that readers have grown fond of is harder." },
      ],
    },
    {
      id: "set-up-the-basics",
      title: "Set up the tool, the address and the list",
      blocks: [
        {
          steps: [
            "**Choose an email service.** Look for an editor you’re comfortable with, a price that still suits you at five times your present list, and an easy way to export your subscribers. If paid subscriptions or a public archive matter to you, a publishing tool such as beehiiv or Substack may suit you better than a general email service.",
            "**Send from your own domain.** An address such as hello@fernstreet.example looks more trustworthy than a free mailbox, and most services need a domain you own. They’ll give you a few DNS records to add, which prove that the email comes from you.",
            "**Make a sign-up form.** Ask for an email address and, at most, a first name. Put your one-sentence promise directly above the button so people know what they’re agreeing to.",
            "**Add your postal address and an unsubscribe link to the footer.** Marketing laws in many countries ask for both, and readers feel safer when the way out is easy to see. Rules vary, so check what applies to you, since this guide isn’t legal advice.",
          ],
        },
        { p: "You may already have customers’ addresses from orders. It’s tempting to add them all, but buying a plant and asking for a newsletter are different things. A single invitation is the more respectful route where your local law allows it, and there’s an example further down. For more ways to find readers, see [how to build an email list](/blog/how-to-build-an-email-list)." },
      ],
    },
    {
      id: "write-the-first-issue",
      title: "Write your first issue",
      blocks: [
        { p: "Begin with the main item and write it as you’d explain it to one customer at the counter. Add the greeting, subject line and extras afterward. This order helps because the subject line is much easier to write once you know what the email says." },
        {
          email: {
            name: "A complete first issue",
            subject: "Why your fern’s tips are turning brown",
            text: [
              "Hi {{first_name}},",
              "Welcome to the first Fern Street letter. Every other Thursday, I’ll send you one practical tip for keeping plants healthy in a small home.",
              "Brown, crisp tips on a fern usually mean that the air is too dry. This is common in winter, when the heating is on for most of the day.",
              "Try moving the pot away from the radiator and grouping it with two or three other plants, which raises the humidity around them. A bathroom with a window is even better. The brown tips won’t turn green again, but new growth should come in healthy within a few weeks.",
              "Also this month: our repotting workshop is on Saturday 13 February at 11:00. It costs $15, and soil is included. Book a place: {{workshop_link}}",
              "Do you have a plant that’s struggling? Reply with a photo, and I may answer it in the next issue.",
              "Priya, Fern Street",
            ],
          },
        },
        { p: "The issue keeps its promise at once by solving one problem in full. The workshop comes second, so the reader has received something useful before being asked for anything. The invitation to reply gives Priya questions for later issues, which makes the next one easier to write." },
      ],
    },
    {
      id: "emails-around-it",
      title: "Prepare the two emails around it",
      blocks: [
        { p: "New subscribers may join a day after you’ve sent an issue, and they’d otherwise wait two weeks to hear from you. A short welcome email closes that gap and sets expectations while their interest is fresh." },
        {
          email: {
            name: "A welcome for new subscribers",
            subject: "You’re on the Fern Street list",
            text: [
              "Hi {{first_name}},",
              "Thank you for signing up. You’ll get one plant care tip from me every other Thursday, and the next one arrives on {{next_issue_date}}.",
              "While you wait, here’s the question I hear most often in the shop: how much should I water? Push a finger two centimeters into the soil. If it feels dry, water until a little runs out at the bottom, and if it’s damp, check again in three days.",
              "What’s the hardest plant in your home right now? Reply and tell me, because your answers shape what I write about.",
              "Priya",
            ],
          },
        },
        { p: "The next sample invites existing customers. Send it once, where you’re allowed to contact them, and leave out anyone who doesn’t respond." },
        {
          email: {
            name: "An invitation to past customers",
            subject: "Would you like plant tips from Fern Street?",
            text: [
              "Hi {{first_name}},",
              "You bought a plant from us last year, and I hope it’s doing well. I’m starting a free letter with one care tip every other Thursday, written for people with small homes.",
              "If you’d like to receive it, you can join here: {{signup_link}}",
              "If you’d rather not, there’s nothing you need to do. I won’t add you to the list unless you sign up.",
              "Priya, Fern Street",
            ],
          },
        },
        { p: "Fewer people will join this way than if you had added everyone. Those who do will recognize the first issue when it arrives, and that keeps complaints low." },
      ],
    },
    {
      id: "check-and-send",
      title: "Check it, send it and learn from it",
      blocks: [
        { p: "A short routine on sending day catches most mistakes. Ask a second person to read the issue if you can, since it’s hard to see errors in your own text." },
        {
          list: [
            "Send a test to yourself and read it on your phone, where many of your readers will see it.",
            "Click every link, including the one for unsubscribing.",
            "Check dates against a calendar, and make sure that each weekday matches its date.",
            "Look at the greeting for a contact who has no first name.",
            "Read the subject line together with the preview text, because they appear side by side in the inbox.",
          ],
        },
        { p: "Two days later, write down how many people clicked, replied and unsubscribed. With 120 subscribers, 9 clicks on the workshop link would be 7.5%. One issue tells you little, but after five or six you’ll see which subjects draw a response. Opens are a rough guide at best, because some mail apps load pictures whether or not anyone reads the message." },
      ],
    },
    {
      id: "keep-it-going",
      title: "Make it easy to keep going",
      blocks: [
        { p: "Before you announce the newsletter, draft three issues. If the third one feels like a struggle, choose a slower schedule or a smaller format now, while nobody is waiting. A monthly issue that always arrives builds more trust than a weekly one that stops in spring." },
        { p: "Keep a running note of questions customers ask, and block the same two hours in your calendar for each issue. When you need more material, the guide to [planning a month of newsletter ideas](/blog/newsletter-ideas) shows how to fill a calendar in one sitting." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Creating a newsletter with AgentSendly",
      blocks: [
        { p: "You can design an issue in the [email editor](/features/email-editor), starting from a template or an empty page, and save your footer as a snippet to use every time. The issue then goes out as a [campaign](/features/campaigns) to the list you choose, now or up to 30 days ahead. Sending campaigns needs a paid plan, while designing and testing with your own workspace is free." },
        { p: "AgentSendly doesn’t have sign-up forms, so you’d keep the form on your site and let your app add new people through the API, or import them from a CSV file. An automation can send the welcome email when someone joins the list." },
      ],
    },
  ],
  faq: [
    ["How much does it cost to create a newsletter?", "You can begin at little or no cost, because several email services have a free plan for small lists. You’ll usually pay for a domain name each year, and for the service once your list or sending grows. Check the price at the size you hope to reach, since plans differ most there."],
    ["How long should a newsletter be?", "Long enough to keep its promise and short enough to finish in one sitting. For many small businesses, 200 to 500 words is a comfortable range. If you have more to say, include a summary and link to the full text on your site."],
    ["How many subscribers do I need before I start?", "You can start with ten people who said yes. A small list is a good place to practice, and early readers often reply with useful comments. Waiting for a larger number mainly delays what you’d learn from the first issues."],
    ["Do I need a designed template?", "No, a plain layout with your logo, readable text and one button is enough. Simple emails are also less likely to break in older mail programs. Add more design when it helps readers find something, such as photos of products they can order."],
  ],
  close: [
    "For a first step, write your one-sentence promise and show it to two people who fit the description. Ask what they’d expect to find in the first issue, and their answers will tell you whether the sentence is clear.",
    "The rest can be built one small piece at a time, and your early readers will be glad to see it grow.",
  ],
  related: ["newsletter-ideas", "how-to-build-an-email-list", "email-cadence"],
});
