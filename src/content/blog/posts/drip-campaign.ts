import { guide } from "../types.ts";

export const post = guide({
  slug: "drip-campaign",
  keyword: "drip campaign",
  title: "How to build a drip campaign that helps people decide",
  description: "Build a drip campaign from one goal and the questions your readers have. Includes a six-email plan, spacing advice, sample emails and worked numbers.",
  intro: [
    "A drip campaign is a set of emails written in advance and sent one at a time, on a schedule that begins when a person joins. Somebody who joins on Monday and somebody who joins in three weeks both start with the first email and get the rest in the same order. This makes it a good fit for decisions that take a while, because you can answer one question at a time.",
    "In this guide, you’ll plan a complete drip campaign for people who are interested but haven’t decided yet. You’ll choose a goal, turn common questions into emails, set the spacing and read the results. A kitchen company serves as the example throughout, and the method works equally well for courses, software and professional services.",
  ],
  sections: [
    {
      id: "when-it-fits",
      title: "Check that a drip campaign is the right format",
      blocks: [
        { p: "Several kinds of email are sent automatically, and the names are often mixed up. What sets a drip apart is that time moves it forward. Each reader follows the same path at the same pace, whatever they do in between, apart from leaving when they buy or unsubscribe." },
        {
          table: {
            head: ["Your situation", "A good format", "Why"],
            rows: [
              ["People need several weeks to decide", "Drip campaign", "The order of the information matters more than the exact moment"],
              ["Something happened and needs an answer now", "[Triggered email](/blog/triggered-emails)", "The value depends on arriving right after the event"],
              ["Someone joined your newsletter", "[Welcome series](/blog/welcome-email-series)", "The aim is to introduce yourself and set expectations"],
              ["You have news for everybody this week", "One campaign", "The content belongs to a date on the calendar"],
            ],
          },
        },
        { p: "A drip works best when the reader has already asked for something related, such as a price guide, a checklist or a course outline. That request tells you what’s on their mind. Say on the form that a few emails will follow, so that the second message doesn’t come as a surprise." },
      ],
    },
    {
      id: "choose-goal",
      title: "Pick one goal and one kind of reader",
      blocks: [
        { p: "Before you write anything, finish this sentence: “By the end of this campaign, a person who ____ will be ready to ____.” For our made-up company, Brightwater Kitchens, it reads: “A homeowner who downloaded our planning guide will be ready to book a free design visit.” Every email can now be checked against that sentence, and anything that doesn’t help can go." },
        { p: "It’s easy to try to serve everybody with one campaign, especially when the list is small. The trouble is that a homeowner and an interior designer have very different questions, so a shared email ends up vague for both. If you have two clear groups, write for the larger one first and leave the other out until you have time to do it well." },
        { p: "The goal also has to be a step that people can take after reading a few emails. Booking a visit is realistic for a kitchen, while signing a $20,000 contract by email isn’t. When the purchase is large, aim for the conversation that comes before it." },
      ],
    },
    {
      id: "map-questions",
      title: "Turn your readers’ questions into emails",
      blocks: [
        { p: "The best source for a drip campaign is the list of questions people ask before they buy. Look through your inbox, talk to whoever answers the phone, and write down the ones that keep returning. Then put them in the order in which a person would naturally wonder about them. Brightwater’s plan looks like this:" },
        {
          table: {
            head: ["Email", "Day", "The reader’s question", "What the email gives them"],
            rows: [
              ["1", "0", "Where’s the guide I asked for?", "The guide, and the page to read first"],
              ["2", "3", "Where do I begin?", "How to measure a room, with a drawing to fill in"],
              ["3", "8", "What will this cost?", "Three example budgets and what changes them"],
              ["4", "15", "How long will I be without a kitchen?", "A week-by-week timeline of a typical project"],
              ["5", "23", "What could go wrong?", "Common problems and how to prevent them"],
              ["6", "32", "What happens if I contact you?", "What a design visit involves, and how to book one"],
            ],
          },
        },
        { p: "Notice that the invitation gets an email of its own only at the end. The earlier ones can carry a small link to book a visit, because some people are ready sooner, but their main job is to answer the question. A reader who learns something from emails two and three is more likely to open the fourth." },
        { p: "Don’t avoid the awkward topics. Cost and delays are what people worry about most, and an honest explanation builds more trust than a page of compliments from other customers." },
      ],
    },
    {
      id: "set-spacing",
      title: "Set the spacing between emails",
      blocks: [
        { p: "There’s no single correct gap, so let the length of the decision guide you. Think about how long your customers usually take between first contact and purchase, and spread the campaign over most of that period. Start with shorter gaps while the topic is fresh, and widen them as you go." },
        {
          list: [
            "**A decision of about a week,** such as a small software tool: four emails with one or two days between them.",
            "**A decision of about a month,** such as a course or a contractor: five or six emails, three to nine days apart.",
            "**A decision of several months,** such as business equipment: six to eight emails, starting weekly and moving to every two or three weeks.",
          ],
        },
        { p: "Keep the rest of your mail in mind too. If the same person also gets a weekly newsletter, two messages from you could land on one morning. Some teams hold back the newsletter until the drip has finished, which is a kind choice for new contacts. The guide to [choosing your email cadence](/blog/email-cadence) goes further into how much is too much." },
      ],
    },
    {
      id: "write-emails",
      title: "Write the emails as a connected set",
      blocks: [
        { p: "Write all of them before you switch anything on. Working on the set as a whole lets you spot repetition, and it prevents the gap that appears when somebody reaches the end of the third email and the fourth doesn’t exist yet. Here are three from Brightwater’s campaign." },
        { p: "The first email delivers what was promised right away. It also tells the reader what’s coming and how to stop it, so the later messages feel expected." },
        {
          email: {
            name: "Email 1: deliver the guide",
            subject: "Your kitchen planning guide",
            text: [
              "Hello {{first_name}},",
              "Here’s the planning guide you asked for:",
              "[Open the guide (PDF, 14 pages)]",
              "If you only have ten minutes, start with page 6. It has a list of decisions in the order you’ll need to make them, which saves a lot of going back and forth later.",
              "Over the next month, I’ll send five more emails on measuring, budgets, timing and the problems worth knowing about. Each one takes a few minutes to read, and you can stop them at any time with the link below.",
              "Do you have a question about your own kitchen? Reply here and it’ll reach me.",
              "Ines Calder, Brightwater Kitchens",
            ],
          },
        },
        { p: "The third email deals with cost. Giving real ranges may put off a few readers, but they’d have found out at the visit, and the ones who continue arrive with realistic expectations." },
        {
          email: {
            name: "Email 3: answer the question about cost",
            subject: "What a new kitchen costs, with three examples",
            text: [
              "Hello {{first_name}},",
              "Most people ask us about price first, so here are three recent budgets for rooms of about 12 square meters.",
              "New doors and worktops on the existing cabinets: around $6,500. A full replacement with the same layout: around $17,000. A full replacement with the sink and stove moved: around $26,000.",
              "The largest difference comes from moving water, gas and power. If your current layout works for you, keeping it is the best way to free up money for the things you’ll touch every day.",
              "It’s also wise to set aside about 10% for surprises, since older walls and floors sometimes need repair once the cabinets come out.",
              "[See what’s included in each budget]",
              "Next week, I’ll show you how long each stage takes.",
              "Ines",
            ],
          },
        },
        { p: "The last email makes the invitation. By describing what will happen at the visit, it removes the uncertainty that keeps people from booking, and it says goodbye in a friendly way to those who aren’t ready." },
        {
          email: {
            name: "Email 6: invite the reader to take the next step",
            subject: "What happens at a design visit",
            text: [
              "Hello {{first_name}},",
              "This is the last email in the planning series. If you’d like to talk about your own kitchen, a design visit is the usual next step, so here’s what to expect.",
              "One of our designers comes to your home for about an hour. They measure the room, ask how you cook and what bothers you about the current kitchen, and tell you which budget looks realistic. You’ll get a drawing and a written estimate within a week, and both are yours to keep.",
              "[Choose a time for a visit]",
              "If you’re still a few months away, that’s fine. Keep the guide, and write to me whenever a question comes up.",
              "Ines Calder, Brightwater Kitchens",
            ],
          },
        },
      ],
    },
    {
      id: "exits-and-tests",
      title: "Decide how people leave, then test it",
      blocks: [
        { p: "A drip campaign runs without supervision, so the rules for leaving it need as much care as the emails. Without them, a person who booked a visit on day 5 will still be asked to book one on day 32." },
        {
          steps: [
            "**Remove people who reach the goal.** Connect your booking form or shop to the campaign, so that a booking ends it for that person.",
            "**Honor every unsubscribe.** Each email needs a working link, and leaving should take effect across all your marketing mail unless you offer a choice of topics.",
            "**Say what comes afterward.** Decide if people who finish will join your newsletter or hear from you only when they write. Tell them which one it is.",
            "**Go through it yourself.** Join with a test address and shorten the waits to a few minutes. Check the order, the links and what you see when the first name is missing.",
          ],
        },
        { p: "Set a reminder to reread the whole series every six months. Prices, links and staff change, and an automated email keeps repeating old information until someone corrects it." },
      ],
    },
    {
      id: "read-results",
      title: "Read the results email by email",
      blocks: [
        { p: "Judge the campaign by its goal first. If 400 people started and 28 booked a visit, that’s 7%. Write this number down along with the date, because it’s your starting point for every later comparison." },
        { p: "Then look for the place where interest falls. Say that 60 people clicked in the second email, 55 in the third and 14 in the fourth. The fourth email probably answers a question that few readers have, or its link offers little beyond what the email already said. Rewrite that message and leave the others alone, so you can tell whether the change helped." },
        { p: "A rise in unsubscribes at one point is useful as well. When it happens in the second email, people often didn’t expect a series, so go back and make the sign-up form clearer." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Building a drip campaign with AgentSendly",
      blocks: [
        { p: "In AgentSendly, a drip campaign is an [automation](/features/automations) that starts when someone joins a list or when your app sends an event. You add the emails with a wait between each pair, up to 50 steps in all, and pick the event that takes a person out early, such as a booking. Building and testing is free, and a paid plan is needed to go live." },
        { p: "People who were on the list before you went live aren’t added, so your older contacts won’t get the first email out of nowhere. If you edit the series later, readers who are partway through finish the version they started. You can see the opens and clicks for each email, which is what you need for the review described above." },
      ],
    },
  ],
  faq: [
    ["How many emails should a drip campaign have?", "Let the number of real questions decide. For many businesses that comes to between four and seven emails. If you find yourself writing one only to fill a gap in the schedule, leave it out."],
    ["What’s the difference between a drip campaign and a newsletter?", "A newsletter goes to everyone on the same day and usually covers what’s new. A drip campaign starts on a different day for each person and always begins with the first email. Many companies use both, with the drip for new contacts and the newsletter afterward."],
    ["Do I need permission to send a drip campaign?", "In many countries you do, because it counts as marketing. The safest approach is to say clearly on your form what people will receive, and to keep a record of when they agreed. Rules differ from place to place, and this isn’t legal advice."],
    ["Should a drip campaign change with what people click?", "It can, but it’s better to begin with a single path that works. Once you have results from a few hundred readers, a split may be worthwhile where two groups clearly want different things. Each branch is more to write and to keep up to date."],
  ],
  close: [
    "To get started, ask the person who talks to your customers most for the five questions they hear every week. Those questions, put in a sensible order, are the outline of your campaign.",
    "You can write one email a day from there, and by next week you’ll have a series that helps new readers for a long time.",
  ],
  related: ["how-to-send-automated-emails", "welcome-email-series", "email-cadence"],
});
