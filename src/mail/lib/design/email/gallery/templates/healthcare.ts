// Healthcare. Shown as a family clinic. Kept general on purpose: an email can be seen by someone else, so none of these
// name a health problem, and none give medical advice.

import { about, act, answers, checks, facts, foot, framed, parts, rows, say, sign, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const HEALTHCARE = define("healthcare", [
  {
    slug: "welcome-new-patient", name: "Welcome, new patient", useCase: "welcome", sends: "auto",
    subject: "Welcome to the clinic", alts: ["We're glad you're here", "How things work at our clinic"],
    preheader: "How to reach us, and what to do first.",
    blurb: "Show a new patient how your clinic works.",
    when: "The day they register, before their first visit.",
    tip: "Tell people the best way to reach you for each kind of question. It saves them worry and saves your front desk calls.",
    make: () => parts(
      top(),
      title("We're glad you're here", "Here's how to reach us and what to do first."),
      framed("holding-hands", "wide"),
      rows("When you need us", [["A question for the care team", "Write to us in the patient portal. We answer within one working day."], ["To book or move a visit", "Do it online at any hour, or call (608) 555-0137."], ["It can't wait", "Call us between 8 am and 6 pm. In an emergency, call 911."]]),
      checks("Before your first visit", ["Set up your portal login. It takes about three minutes.", "Fill in the new patient form there, at your own pace.", "Ask your last clinic to send your records, or let us ask for you."]),
      act("Set up my login"),
      foot("Please don't send health details by email. The portal keeps them private."),
    ),
  },
  {
    slug: "what-to-bring", name: "What to bring", useCase: "bookings", sends: "you",
    subject: "What to bring to your visit", alts: ["A short list for your visit", "Before you come in"],
    preheader: "Four things, and where to park.",
    blurb: "A short list that makes the visit go smoothly.",
    when: "Two days before the visit.",
    tip: "Leave the reason for the visit out of the email. Other people may see the screen, and the list is just as useful without it.",
    make: () => parts(
      topMid(),
      title("A short list for your visit", undefined, { mid: true, size: 38 }),
      checks("Please bring", ["A photo ID and your insurance card.", "A list of anything you take each day, vitamins included.", "Your questions, written down. It's easy to forget them in the room.", "Someone to keep you company, if you'd like."]),
      about("Finding us", "We're at 410 River Road, next to the library. Parking is free in the back, and there's a ramp and an elevator by that door."),
      facts(["10 min", "early is ideal"], ["2nd", "floor, on the right"]),
      act("Change my visit", "Please tell us a day ahead if you can."),
      foot("You're getting this because you have a visit coming up."),
    ),
  },
  {
    slug: "how-was-your-visit", name: "How was your visit?", useCase: "thanks", sends: "auto",
    subject: "How did we do?", alts: ["Two questions about your visit", "Tell us how it went"],
    preheader: "One tap, and your doctor won't see your name.",
    blurb: "Ask how a visit went, with privacy in mind.",
    when: "The day after the visit.",
    tip: "Say who reads the answers. People are more open when they know it won't land on their own doctor's desk.",
    make: () => parts(
      topMid(),
      title("How did we do?", undefined, { mid: true, size: 46 }),
      answers("Did you feel listened to?", ["Yes, fully", "Mostly", "Not really"]),
      say("Your answer goes to Marguerite, who runs the clinic. Your doctor sees the totals each month, without any names."),
      sign("If something went wrong, I'd like to hear it from you directly. My number is (608) 555-0170.", "Marguerite Dahl", "Clinic manager"),
      foot("Please keep health questions for the portal, where they're private."),
    ),
  },
]);
