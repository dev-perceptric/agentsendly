// Nonprofits. Shown as a food charity. Thanks come before asks, the people helped are never pitied, and receipts are left
// to the giving platform.

import { about, act, band, bars, checks, facts, factsBand, foot, parts, photo, rows, say, sign, split, ticket, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const NONPROFIT = define("nonprofit", [
  {
    slug: "year-end-appeal", name: "Year-end appeal", useCase: "win-back", sends: "you",
    subject: "412 families are on January's list", alts: ["Before the year ends", "One more truck before New Year"],
    preheader: "$45 fills a table for a week.",
    blurb: "Ask for a year-end gift with one clear goal.",
    when: "In early December, and again between the 28th and the 31st.",
    tip: "Tie each amount to something real. It's easier to give $45 when you can picture the table it fills.",
    make: () => parts(
      band("One more truck before New Year", { lead: "January is our busiest month, and 412 families are already on the list.", button: "Fill a table" }),
      rows("What your gift does", [["Breakfast for a week", "Oats, milk and fruit for one family.", "$15"], ["A full table", "Seven dinners for four people.", "$45"], ["Fuel for the truck", "One day, eleven stops.", "$120"]]),
      bars("How close we are", [["Raised so far", 68, "$34,000"], ["Our goal", 100, "$50,000"]]),
      say("If this year has been tight for you too, please don't stretch. Sharing this with one friend helps us just as much, and so does an hour on a Saturday."),
      sign("Thank you for thinking of your neighbors.", "Theo Barnes", "Director"),
      foot("You're getting this because you've supported us before."),
    ),
  },
  {
    slug: "what-your-gift-did", name: "What your gift did", useCase: "newsletters", sends: "you",
    subject: "What you did this spring", alts: ["Your spring, in 18,200 meals", "News from the kitchen"],
    preheader: "18,200 meals, a new fridge and a retired teacher.",
    blurb: "Report back to donors with a story and the numbers.",
    when: "Every three months. People who hear back tend to give again.",
    tip: "Tell one person's story, with their permission. One name is easier to care about than ten thousand.",
    make: () => parts(
      top("Spring report"),
      title("18,200 meals later", undefined, { size: 54 }),
      split("volunteer-shirt", "Ruth runs Thursdays now", "She taught math for 34 years, then came to us for groceries after a hard winter. Now she runs the whole Thursday line, and nobody jumps it.", "Read Ruth's story"),
      factsBand(["18,200", "meals shared"], ["96", "new volunteers"], ["1", "walk-in fridge"]),
      about("Where the money went", "Out of every dollar, 88 cents bought and moved food. The rest paid for rent, the lights and Denise, who drives the truck."),
      act("See every number"),
      foot("You're getting this because you support our work."),
    ),
  },
  {
    slug: "volunteers-needed", name: "Volunteers needed", useCase: "launches", sends: "you",
    subject: "Can you give us a Saturday?", alts: ["We need 20 pairs of hands", "Two hours, good company, free coffee"],
    preheader: "Two hours, and no experience needed.",
    blurb: "Ask for help with a clear job, day and time.",
    when: "Three weeks ahead, when weekends are still open.",
    tip: "Break the day into short shifts. Many people can give two hours, and very few can give a whole Saturday.",
    make: () => parts(
      top(),
      title("We need 20 pairs of hands", "The harvest share is on Saturday, September 25.", { size: 42 }),
      rows("Pick a shift", [["Unload the trucks", "The heavy one. You'll earn your lunch.", "8 to 10"], ["Pack the boxes", "Sitting down is fine for this job.", "10 to 12"], ["Hand them out", "Best for people who like a chat.", "12 to 2"]]),
      act("Take a shift"),
      photo("food-boxes", "wide"),
      checks("Good to know", ["Children over 10 are welcome with an adult.", "Wear shoes that cover your toes.", "Coffee's on from 7:30, and someone always brings cake."]),
      foot("You're getting this because you asked about volunteering."),
    ),
  },
  {
    slug: "fundraiser-invite", name: "Fundraiser invite", useCase: "events", sends: "you",
    subject: "Dinner for 100, cooked by neighbors", alts: ["Save your seat for November 6", "One night, one long table"],
    preheader: "Saturday, November 6, at the old boathouse.",
    blurb: "Invite supporters to an evening they'll enjoy.",
    when: "Six weeks before, with a personal note to the people who came last year.",
    tip: "Tell guests what the ticket pays for. It turns the price of dinner into part of the reason to come.",
    make: () => parts(
      topMid(),
      title("Dinner for a hundred", "Five neighbors are each cooking the dish they grew up on.", { mid: true }),
      photo("group-dinner", "photo"),
      ticket("Nov", "6", "The Harbor Supper", "Saturday, November 6, 6:30 pm", "The old boathouse, end of Pier Avenue"),
      say("There'll be Mrs. Okafor's jollof, a very serious lasagna, and music from people who mostly know what they're doing."),
      facts(["$60", "a ticket"], ["$42", "buys food for others"], ["100", "seats"]),
      act("Save my seat", "Need a free ticket? Reply, and there'll be one at the door.", true),
      foot("You're getting this because you're a friend of our work."),
    ),
  },
]);
