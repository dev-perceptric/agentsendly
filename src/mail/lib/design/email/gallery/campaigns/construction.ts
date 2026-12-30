// Construction and home services. Shown as a family building firm.

import { about, act, facts, foot, parts, photo, quote, rows, say, title, top, topMid, versus } from "../kit.ts";
import { define } from "../types.ts";

export const CONSTRUCTION = define("construction", [
  {
    slug: "before-and-after", name: "Before and after", useCase: "newsletters", sends: "you",
    subject: "The same kitchen, 11 days apart", alts: ["Before and after: a kitchen in Clintonville", "They moved one door and changed the rest"],
    preheader: "What it cost, and what we'd do again.",
    blurb: "Show off a finished job with the details people want.",
    when: "Once a month, with the best job you've finished lately.",
    tip: "Share the cost and how long it took. Other builders leave it out, and it's the first thing readers wonder.",
    make: () => parts(
      topMid(),
      title("One kitchen, 11 days apart", undefined, { mid: true, size: 40 }),
      versus(["kitchen-before", "Before", "Dark tiles, one socket and a door that hit the fridge."], ["kitchen-lemons", "After", "The door has moved, and two people can cook at once."]),
      facts(["$18,400", "all in"], ["11 days", "start to finish"], ["1", "surprise pipe"]),
      about("What made the difference", "Moving the door by two feet. It cost $600 and gave them a whole extra counter. If your kitchen feels small, look at the doors before you look at the walls."),
      quote("We cooked on a camping stove for a week and a half. I'd do it again tomorrow.", "Priscilla, Clintonville"),
      act("Show us your kitchen", "Send two photos and we'll give you a rough price.", true),
      foot("Shared with the owners' permission."),
    ),
  },
  {
    slug: "offer-for-your-neighborhood", name: "Offer for your neighborhood", useCase: "offers", sends: "you",
    subject: "We're painting on your street in May", alts: ["Your neighbors are getting $150 off", "While our ladders are nearby"],
    preheader: "$150 off if we can do yours the same week.",
    blurb: "Fill a week by offering nearby homes a fair discount.",
    when: "Two to three weeks before you're working in the area.",
    tip: "Give the honest reason for the price. Less driving saves you money, and people like a deal that makes sense.",
    make: () => parts(
      photo("paint-roller", "wide"),
      top(),
      title("We'll be on your street in May", "If we can do yours the same week, we'll take $150 off.", { size: 42 }),
      say("It's simple math. We save a morning of driving and setting up ladders, so we'd like to pass that on to you."),
      rows("What people usually ask for", [["Front door and trim", "One day, two coats.", "$340", "$490"], ["One room", "Walls and ceiling, furniture moved for you.", "$430", "$580"], ["Porch and railings", "Sanded first, so it lasts.", "$610", "$760"]]),
      act("Get a price for mine", "We're there May 10 to 14."),
      foot("You're getting this because you've asked us for a quote before."),
    ),
  },
]);
