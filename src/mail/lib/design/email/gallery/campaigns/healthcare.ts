// Healthcare. Shown as a family clinic. Kept general on purpose: an email can be seen by someone else, so none of these
// name a health problem, and none give medical advice.

import { act, foot, note, parts, photo, quote, rows, say, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const HEALTHCARE = define("healthcare", [
  {
    slug: "meet-our-new-provider", name: "Meet our new provider", useCase: "launches", sends: "you",
    subject: "Meet Dr. Adaeze Obi", alts: ["A new face at the clinic", "Our newest doctor starts June 1"],
    preheader: "She's seeing new patients from June 1.",
    blurb: "Introduce a new doctor, nurse or specialist as a person.",
    when: "Two weeks before their first day, once their calendar is open.",
    tip: "Share something human along with the training. People choose someone they think they can talk to.",
    make: () => parts(
      topMid(),
      photo("stethoscope", "photo"),
      title("Meet Dr. Adaeze Obi", "Family doctor, seeing patients from June 1.", { mid: true, size: 40 }),
      say("Dr. Obi joins us after nine years at a clinic in Milwaukee. She sees babies, great-grandparents and everyone in between."),
      quote("I'd rather run five minutes late than have someone leave with a question.", "Dr. Obi"),
      rows("A little more about her", [["Languages", "English, Igbo and good Spanish."], ["Days", "Monday to Thursday, with late visits on Wednesday."], ["Outside work", "She keeps bees, and she'll happily tell you about them."]]),
      act("Book with Dr. Obi", undefined, true),
      foot("Happy with your doctor? Nothing changes for you."),
    ),
  },
  {
    slug: "flu-shots-are-here", name: "Flu shots are here", useCase: "win-back", sends: "you",
    subject: "Flu shots are here", alts: ["Walk in for a flu shot this month", "Your flu shot, in about ten minutes"],
    preheader: "Walk in on weekdays, or book a Saturday.",
    blurb: "Let patients know that seasonal shots are ready.",
    when: "In September or early October, as soon as your supply arrives.",
    tip: "Make the practical part easy to find: when, how long and what it costs. That's usually what decides it.",
    make: () => parts(
      top(),
      title("Flu shots are here", "Walk in on any weekday. You'll be out in about ten minutes.", { size: 50 }),
      rows(null, [["Weekdays", "No booking needed. Mornings are the least busy.", "8 to 5"], ["Saturday, October 9", "A family morning, with stickers.", "9 to 1"], ["Saturday, October 23", "Please book for this one.", "9 to 1"]]),
      act("Book a Saturday"),
      note("What it costs", "Most insurance plans cover it in full, so bring your card. If you don't have insurance, ask us. We keep some shots aside at no cost."),
      say("Not sure if it's right for you? Ask your care team through the portal and they'll help you decide."),
      foot("You're getting this because you're a patient here."),
    ),
  },
]);
