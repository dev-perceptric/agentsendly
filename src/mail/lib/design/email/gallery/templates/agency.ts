// Agencies. Shown as a small marketing studio.

import { act, band, checks, facts, foot, framed, parts, receipt, rows, say, sign, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const AGENCY = define("agency", [
  {
    slug: "client-kickoff", name: "Client kickoff", useCase: "welcome", sends: "you",
    subject: "We start Monday. Here's the plan", alts: ["Everything you need before kickoff", "Welcome aboard, and what comes first"],
    preheader: "Who's on your team, and the three things we need.",
    blurb: "Start a new client project with everyone clear on the plan.",
    when: "The Thursday before the project begins, so there's time to gather things.",
    tip: "Ask for access and files now. Waiting for logins is the most common reason a first week slips.",
    make: () => parts(
      top("Kickoff"),
      title("We start on Monday", "Here's who you'll work with and how the first month runs."),
      framed("sticky-notes", "wide"),
      rows("Your team", [["Imani", "Leads your project. She's your first call for anything."], ["Kofi", "Design. He'll share early sketches, so expect rough edges."], ["Saoirse", "Ads and reporting. She writes the Monday note."]]),
      checks("Before Monday, please send", ["Access to your analytics and ad accounts.", "Your logo files and fonts.", "Two examples of work you love, and one you can't stand."]),
      act("Upload your files"),
      foot("You're getting this because we're starting work together."),
    ),
  },
  {
    slug: "audit-ready", name: "Your audit is ready", useCase: "follow-up", sends: "you",
    subject: "Your website audit: 3 quick wins", alts: ["We've finished your audit", "Your audit is here, and it's good news"],
    preheader: "Two of them take less than an hour to fix.",
    blurb: "Deliver a free audit and start a real conversation.",
    when: "Within two working days of their request, while it's fresh.",
    tip: "Give away the fixes. People who could do it themselves will thank you, and the rest will see you know your subject.",
    make: () => parts(
      band("Your audit is ready", { left: true, lead: "Your site is in better shape than most we see. Three small things are holding it back.", button: "Open the full audit" }),
      rows("The quick wins", [["Your phone number is a picture", "So nobody can tap it to call. This is a five-minute fix.", "5 min"], ["The contact form is slow", "It takes seven seconds to load. One large photo is the cause.", "1 hour"], ["Google shows an old address", "Update your business profile and it'll correct itself in days.", "10 min"]]),
      say("You're welcome to hand this list to anyone. If you'd like us to do it, all three would take us a morning."),
      sign("Shall we go through it together? I have time on Wednesday.", "Imani Clarke", "Strategy lead"),
      foot("You're getting this because you asked for an audit."),
    ),
  },
  {
    slug: "proposal-sent", name: "Proposal sent", useCase: "follow-up", sends: "you",
    subject: "Your proposal, on one page", alts: ["The plan and the price", "Here's how we'd do it"],
    preheader: "The plan, the price and the date we could begin.",
    blurb: "Send a proposal with the main points in the email itself.",
    when: "Within two days of the call, while they still remember the details.",
    tip: "Put the price in the email. People look for it first, and hiding it in a file only adds worry.",
    make: () => parts(
      top("Proposal"),
      say("Hi {{first_name|there}},", "Thank you for being so open on Tuesday. You said the real goal is fewer no-shows and a phone that rings a bit less, so that's what this plan is built around."),
      receipt("The plan", [["New booking page", "$3,200"], ["Text reminders, set up", "$900"], ["Three months of care", "$1,500"]], ["All together", "$5,600"]),
      facts(["5 weeks", "from start to live"], ["2 hours", "of your time a week"], ["June 7", "our next start date"]),
      act("Read the full proposal"),
      sign("If any part of this misses the mark, tell me which. It's much easier to change now than in week three.", "Imani Clarke"),
      foot("You're getting this because we talked about a project."),
    ),
  },
]);
