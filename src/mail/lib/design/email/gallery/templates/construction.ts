// Construction and home services. Shown as a family building firm.

import { act, answers, checks, foot, parts, rows, sign, split, steps, ticket, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const CONSTRUCTION = define("construction", [
  {
    slug: "your-job-is-booked", name: "Your job is booked", useCase: "bookings", sends: "you",
    subject: "We start on April 19", alts: ["You're on the calendar", "Who's coming, and what to move first"],
    preheader: "Who's coming, when, and what to clear away.",
    blurb: "Confirm a job and help people get their home ready.",
    when: "As soon as the date is set, with a reminder two days before.",
    tip: "Warn people about the noisy and messy days. They can plan around almost anything they know about.",
    make: () => parts(
      top(),
      ticket("Apr", "19", "Your kitchen", "Monday, April 19, from 7:30 am", "Ray and Marisol, in the white van"),
      steps("How it'll go", [["Days 1 and 2: the noisy part", "The old kitchen comes out. You may want to be elsewhere."], ["Days 3 to 8: the slow part", "Pipes, wires and plaster. It'll look like nothing's happening."], ["Days 9 to 11: the good part", "Cabinets, counters and faucets."]]),
      checks("Before we arrive", ["Empty the cupboards and clear the floor.", "Set up a kettle and a microwave in another room.", "Leave us a parking spot near the door, if you can."]),
      act("Ask us something"),
      foot("You're getting this because you have a job booked with us."),
    ),
  },
  {
    slug: "job-finished", name: "Job finished, how did we do?", useCase: "thanks", sends: "auto",
    subject: "All done. How did we do?", alts: ["Your kitchen's finished", "Before we close the job"],
    preheader: "One question, and the papers to keep.",
    blurb: "Close a job, collect feedback and leave people cared for.",
    when: "Two or three days after you finish, once they've lived with it a little.",
    tip: "Ask about problems first. Fixing a sticky drawer this week is what earns you the good review next week.",
    make: () => parts(
      top(),
      title("Is everything working?", "You've had a few days with it now.", { size: 42 }),
      answers("Tell us", ["All good", "One small thing", "Please call me"]),
      rows("Keep these somewhere safe", [["Your two-year warranty", "If our work fails, we fix it for free."], ["Paint and tile names", "For the day someone drops a pan."], ["Where the shut-off is", "Under the sink, on the left. Righty tighty."]]),
      split("kitchen-island", "If you're happy with it", "A short review helps more than you'd think. Most of our work comes from someone's neighbor reading one.", "Write a review", true),
      sign("Thank you for having us in your home.", "Ray and Marisol"),
      foot("You're getting this because we finished a job for you."),
    ),
  },
]);
