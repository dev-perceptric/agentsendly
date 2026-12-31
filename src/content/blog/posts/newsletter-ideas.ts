import { guide } from "../types.ts";

export const post = guide({
  slug: "newsletter-ideas",
  keyword: "newsletter ideas",
  title: "Newsletter ideas: how to plan a full month",
  description: "Find newsletter ideas in the work you already do, choose four for the month with a simple score, and turn each one into an issue. Includes three samples.",
  intro: [
    "Most people who run out of newsletter ideas have plenty of material around them. It’s in customers’ questions, half-finished notes and the small decisions they make at work each day. What’s missing is a regular time to collect it and a way to choose.",
    "This guide gives you both. In about 90 minutes, you can gather a page of ideas, pick the best four and place them in a calendar for the month. You’ll also find 16 prompts to use when the page stays empty, and three finished issues that show how a small idea becomes a complete email.",
  ],
  sections: [
    {
      id: "collect",
      title: "Collect ideas from work you’ve already done",
      blocks: [
        { p: "Set a timer for 30 minutes and go through the places below. Write down everything that could be useful to a reader, without judging it yet. One line for each idea is enough, preferably in the words a customer used." },
        {
          steps: [
            "**Read your last 50 emails from customers.** Look for questions that came up twice. If two people wrote to ask, many others probably wondered and said nothing.",
            "**Ask whoever talks to customers most.** That may be a receptionist, a driver or a support colleague. A good question for them is “What do you find yourself explaining every week?”",
            "**Look at your calendar, past and coming.** Seasons, deadlines, fairs and deliveries all give you a reason to write now.",
            "**Open your older articles and posts.** A long guide often holds four or five separate tips, and readers who joined recently haven’t seen any of them.",
            "**Note what you changed your mind about.** Readers value hearing why an experienced person now does something differently.",
          ],
        },
        { p: "After half an hour, 15 to 20 lines is a good result. Keep them in one document that you add to all month, since the best ideas tend to arrive while you’re busy with something else." },
      ],
    },
    {
      id: "prompts",
      title: "Sixteen newsletter ideas to fill the gaps",
      blocks: [
        { p: "If a source gives you nothing, use these prompts. They’re sorted by what they do for the reader, which will help you keep a balance later. The examples come from different trades so that you can see how each one might sound." },
        {
          table: {
            head: ["Prompt", "What it does", "Example"],
            rows: [
              ["Answer one common question", "Teaches", "A vet explains how often a cat needs a check-up"],
              ["Correct a common mistake", "Teaches", "A baker on why bread collapses after an hour"],
              ["Share a checklist", "Teaches", "An accountant lists the papers to gather before tax season"],
              ["Explain a term people misuse", "Teaches", "A builder on the difference between damp and condensation"],
              ["Compare two choices", "Helps decide", "A bike shop on hub gears or derailleur gears for commuting"],
              ["Say who something isn’t for", "Helps decide", "A gym on who should skip its hardest class"],
              ["Show what a price includes", "Helps decide", "A photographer breaks down a wedding day by hours"],
              ["List five things you recommend", "Helps decide", "A bookshop picks novels for a long train ride"],
              ["Show how something is made", "Builds trust", "A potter follows one mug from clay to shelf"],
              ["Introduce a colleague", "Builds trust", "A clinic presents its new physiotherapist"],
              ["Tell what you learned from a setback", "Builds trust", "A farm on losing its early tomatoes"],
              ["Explain a decision", "Builds trust", "A café on why it stopped selling bottled water"],
              ["Announce something new", "Invites action", "A museum opens bookings for its night tour"],
              ["Give a reminder with a date", "Invites action", "A garage on changing to winter tires"],
              ["Ask readers a question", "Invites action", "A podcast asks which guest to invite next"],
              ["Share a customer’s story, with permission", "Invites action", "A music school on a student who began at 61"],
            ],
          },
        },
      ],
    },
    {
      id: "choose-four",
      title: "Choose the four that deserve a place",
      blocks: [
        { p: "Now take 15 minutes to choose. Give every idea a score from 1 to 3 for each of these questions and add them up:" },
        {
          list: [
            "How useful is this to a typical reader, even if they never buy from you?",
            "How well do you know the subject today, without further research?",
            "Is there a reason to send it this month in particular?",
          ],
        },
        { p: "Suppose a small heating company scores “How to bleed a radiator” with 3, 3 and 3 in November. “Our new office” gets 1, 3 and 2, while “The future of heat pumps” gets 2, 1 and 1. The radiator goes in with 9 points. The office earns 6 and could be a single line at the end of another issue, and the heat pump idea can wait until someone has time to research it." },
        { p: "When you have your four, check the balance. A month of announcements feels like advertising, and a month of pure advice may leave readers unaware that they can hire you. Two issues that teach or help people decide, one that builds trust and one that invites action is a sound mix for most small businesses." },
      ],
    },
    {
      id: "month-plan",
      title: "Put the month in a calendar",
      blocks: [
        { p: "Give each idea a date, one main point and one link. Here’s a full month for the heating company, which writes every Wednesday." },
        {
          table: {
            head: ["Week", "Idea", "The one point to make", "Link or request"],
            rows: [
              ["Week 1", "How to bleed a radiator", "Cold at the top usually means trapped air, and you can fix it yourself", "Guide with photos"],
              ["Week 2", "Repair or replace an old boiler", "Age, repair cost and spare parts decide it together", "Reply with your boiler’s age"],
              ["Week 3", "A day with Tomasz, our engineer", "What he checks during a service, and why it takes an hour", "None this week"],
              ["Week 4", "Service places before the holidays", "Appointments fill up in December, so it’s wise to book early", "Booking page"],
            ],
          },
        },
        { p: "Notice that the third issue asks for nothing. Including one like that now and then makes the request in week 4 easier to accept. If something urgent comes up, move an issue to the following month and keep the rest of the plan as it is." },
        { p: "If you write once a month, use the same method for a quarter. For help with choosing a pace, read about [finding the right email cadence](/blog/email-cadence)." },
      ],
    },
    {
      id: "three-samples",
      title: "Turn an idea into an issue",
      blocks: [
        { p: "A reliable outline has four parts: the situation the reader is in, the main point, the detail they need to act on it, and one next step. Write a sentence for each and you’ll have a skeleton in ten minutes. The first sample follows that outline closely and suits any practical question." },
        {
          email: {
            name: "An issue that teaches one thing",
            subject: "Radiator cold at the top? Here’s the fix",
            text: [
              "Hi {{first_name}},",
              "If one of your radiators is warm at the bottom and cold at the top, there’s probably air trapped inside. It’s common after the summer, and you can usually fix it in ten minutes.",
              "Turn the heating off and let the radiator cool. Hold a cloth under the small valve at the top corner, then open it slowly with a radiator key. You’ll hear a hiss. When water begins to appear, close the valve again.",
              "Check the pressure on your boiler afterward, because it can drop a little. Your boiler’s manual shows the right level and how to top it up.",
              "Photos of each step are here: {{guide_link}}",
              "If the radiator is still cold after that, reply and tell us what you see. It may need a professional look.",
              "Hana, Northgate Heating",
            ],
          },
        },
        { p: "The next one builds trust. It fits a quiet week, when there’s nothing to sell, and one honest detail does more for it than a list of achievements." },
        {
          email: {
            name: "An issue that explains a decision",
            subject: "Why we stopped selling bottled water",
            text: [
              "Hi {{first_name}},",
              "Since Monday, there’s been a gap in our fridge where the bottled water used to be. A few of you asked about it, so here’s the reason.",
              "We were carrying around 60 bottles a week up the cellar stairs, and most of the empties ended up in our own bins by evening. There’s now a tap with cold filtered water beside the counter, and it’s free for everyone.",
              "We’ll miss a little income from it. We think that’s fair, and the fridge now has room for Elif’s lemonade.",
              "Bring your own bottle next time and fill it up before you go.",
              "Ruben, Café Morgenrot",
            ],
          },
        },
        { p: "The last sample asks readers a question. Use it when you need fresh material, since the answers often supply the next two or three issues." },
        {
          email: {
            name: "An issue that asks for ideas",
            subject: "What should we explain next?",
            text: [
              "Hi {{first_name}},",
              "We’re planning the spring issues, and we’d like them to answer questions you really have.",
              "What’s one thing about keeping your bike in good shape that you’ve never been sure about? It can be as basic as how much air belongs in the tires.",
              "Press reply and write it in a sentence. We’ll answer the most common ones in March, without using your name.",
              "Thank you,\nIngrid and the team at Spoke & Chain",
            ],
          },
        },
      ],
    },
    {
      id: "reuse",
      title: "Get more from an idea that worked",
      blocks: [
        { p: "When an issue draws more clicks or replies than usual, treat it as a hint about what readers want. You can return to the subject from another side, answer a question someone sent in, or send an updated version after a year. People who joined since then will be seeing it for the first time." },
        { p: "Record the subject, the clicks and the replies for every issue in the same document as your ideas. After three months, sort it by replies. You may find that the plain, practical issues did best, which is good news because those are also the quickest to write." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Preparing the month in AgentSendly",
      blocks: [
        { p: "Once the texts are ready, you can design all four issues in one sitting and schedule each [campaign](/features/campaigns) up to 30 days ahead, which covers about a month. That needs a paid plan. Someone who joins the chosen segment before the date will receive the issue too." },
        { p: "If you’d like help with a first draft, the [AI design feature](/features/ai-email-design) can turn a short description into an email you can edit. Check its facts and rewrite parts in your own voice, because readers subscribe to hear from you. After sending, the campaign’s results show which links were clicked, and those are useful for your notes." },
      ],
    },
  ],
  faq: [
    ["What should I write about if nothing new has happened?", "Write about something that’s new to the reader, even if it’s routine for you. An answer to a common question or a look at how you do one part of your work is often more useful than news. Your customers don’t see most of what you do, so ordinary details can be interesting."],
    ["How far ahead should I plan my newsletter?", "One month suits most small teams, because it gives you time to prepare while leaving room for changes. Add large events and seasonal dates for the whole year in a separate list. Planning every issue six months ahead tends to produce subjects that feel dated when their turn comes."],
    ["Can I reuse blog posts in my newsletter?", "Yes, and many readers will have missed the original. Choose one point from the post, write it as a complete short tip, and link to the full article for those who want more. Sending only a title and a link gives people less reason to open the next issue."],
    ["Can AI come up with newsletter ideas?", "It can suggest angles and headlines quickly, especially if you give it real customer questions to work from. Without that, the suggestions are often general and could belong to any company. Use it to extend your list, and rely on your own experience to choose from it."],
  ],
  close: [
    "To get started, open a new document today and write down the last three questions a customer asked you. One of them is likely to be your next issue.",
    "Add a line whenever you hear another, and by the end of the month you’ll have a list to choose from in place of an empty page.",
  ],
  related: ["how-to-create-a-newsletter", "email-cadence", "product-update-email-software"],
});
