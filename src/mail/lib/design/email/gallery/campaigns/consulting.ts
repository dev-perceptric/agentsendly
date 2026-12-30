// Consulting. Shown as a small firm that helps companies run better.

import { about, act, band, bars, foot, number, parts, rows, say, ticket, top } from "../kit.ts";
import { define } from "../types.ts";

export const CONSULTING = define("consulting", [
  {
    slug: "workshop-invite", name: "Workshop invite", useCase: "events", sends: "you",
    subject: "A working morning on pricing", alts: ["12 seats, one morning, your own numbers", "Bring your price list on March 18"],
    preheader: "Thursday, March 18. Bring your own numbers.",
    blurb: "Fill a small, hands-on workshop with the right people.",
    when: "Four weeks before, to a short list. Follow up by hand with anyone you'd really like there.",
    tip: "Say who it isn't for. The right people feel sure it's meant for them, and the room is better for it.",
    make: () => parts(
      band("Fix your pricing in one morning", { left: true, lead: "A small workshop for owners who suspect they're charging too little." }),
      ticket("Mar", "18", "Pricing workshop", "Thursday, March 18, 8:30 am to noon", "88 Wacker Drive, 14th floor"),
      rows("How the morning runs", [["Your real costs", "Most people find one they've been missing.", "8:30"], ["Three ways to set a price", "And how to tell which suits you.", "9:45"], ["Telling your customers", "We'll write the email together.", "11:00"]]),
      act("Request a seat", "12 seats, $250 each. Lunch is on us."),
      about("Who it's for", "Owners with 5 to 50 staff who set the prices themselves. If you sell through a marketplace that sets prices for you, this one won't help much."),
      foot("You're getting this because you follow our work."),
    ),
  },
  {
    slug: "new-research", name: "New research", useCase: "newsletters", sends: "you",
    subject: "We asked 312 owners how they decide", alts: ["Most decisions wait on one person", "New research: why good plans stall"],
    preheader: "Most slow decisions are waiting on one person.",
    blurb: "Share research with the finding up front.",
    when: "The day it's published. Send it on a weekday morning, when people have time to read.",
    tip: "Give away the main finding in the email. If it's interesting, people will click to see how you got there.",
    make: () => parts(
      top("Research note 9"),
      number("7 in 10", "slow decisions were waiting on the same person. In most of the companies we asked, it was the owner."),
      bars("What holds a decision up", [["Waiting for one person", 100, "71%"], ["Missing numbers", 60, "43%"], ["Nobody sure whose call it is", 41, "29%"]]),
      about("What helps", "The quickest companies did something plain. They wrote down which decisions didn't need the owner, and then they stuck to it. The list was usually under a page."),
      act("Read the findings", "18 pages, and there's no form to fill in."),
      say("We asked 312 owners of companies with 10 to 200 people between September and November. People could pick more than one answer, so the numbers add up to more than 100."),
      foot("You're getting this because you asked for our research."),
    ),
  },
]);
