// Any business: events, thanks and feedback, and win-back and seasons.

import { about, answers, foot, parts, rows, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const CARE = define("general", [
  {
    slug: "event-reminder", name: "Event reminder", useCase: "bookings", sends: "you",
    subject: "See you tomorrow at 6", alts: ["Tomorrow's the day", "A few details for tomorrow"],
    preheader: "Where to park, what to bring and who to call.",
    blurb: "Everything someone needs the day before.",
    when: "The day before, around midday.",
    tip: "Ask people to tell you if they can't come. Make it one tap, and you'll be able to offer the seat to someone else.",
    make: () => parts(
      top(),
      title("See you tomorrow", undefined, { size: 54 }),
      rows(null, [["Doors open", "Come early if you'd like to see the greenhouse.", "5:30 pm"], ["We sit down to eat", "Dinner takes about two hours.", "6 pm"], ["Last lanterns out", "Stay as long as you like before that.", "10 pm"]]),
      about("Getting in", "The garden gate is on Mill Street, beside the red mailbox. If it's shut, ring the bell. Lost? Call Wes on (541) 555-0190."),
      answers("Are you still coming?", ["Yes, see you there", "Sorry, I can't"]),
      foot("You're getting this because you have a seat tomorrow."),
    ),
  },
]);
