// Agencies. Shown as a small marketing studio.

import { about, act, bars, checks, close, factsBand, foot, framed, number, parts, photo, quote, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const AGENCY = define("agency", [
  {
    slug: "monthly-results", name: "Monthly results", useCase: "newsletters", sends: "you",
    subject: "April results: more leads, for less", alts: ["Your April numbers in one page", "What worked in April, and what didn't"],
    preheader: "Leads are up 31%, and one campaign needs a rethink.",
    blurb: "Share a month's results in a way clients enjoy reading.",
    when: "By the fifth of each month, before the client has to ask.",
    tip: "Include one thing that didn't work and what you'll do about it. It makes every good number easier to believe.",
    make: () => parts(
      top("April report"),
      title("More leads, for less money", undefined, { size: 42 }),
      factsBand(["+31%", "leads this month"], ["$38", "cost for each lead"], ["212", "new leads"]),
      bars("Where they came from", [["Search ads", 100, "118"], ["Email", 48, "57"], ["Social", 31, "37"]]),
      about("What didn't work", "The video ad cost twice as much per lead as anything else. We've paused it and moved the budget to search, where people are already looking for you."),
      about("What's next", "In May we'll test two new landing pages. You'll see drafts by the 12th."),
      act("Open the full report"),
      foot("You're getting this because we run your marketing."),
    ),
  },
  {
    slug: "case-study", name: "Case study", useCase: "newsletters", sends: "you",
    subject: "How a bike repair shop filled its spring", alts: ["From 9 bookings a week to 41", "One small change that filled a calendar"],
    preheader: "They changed one page, and it took 11 days.",
    blurb: "Tell a client's story so the next client sees themselves in it.",
    when: "When you have a result you can prove and a client who's happy to be named.",
    tip: "Tell it as their story, with you in a small role. Readers want to picture themselves as the hero.",
    make: () => parts(
      topMid(),
      number("41", "bookings a week, up from 9. That's what happened when a small repair shop changed a single page."),
      framed("talking-hands"),
      about("The problem", "People were finding the site and leaving. The booking form asked for 14 things, including the bike's serial number."),
      about("What we changed", "We cut the form to four questions and put it at the top of the page. Then we added the one fact everyone phones to ask, which is how long a repair takes."),
      quote("I hired a second mechanic in May. That still feels strange to say.", "Dermot, shop owner"),
      act("Read the whole story"),
      foot("You're getting this because you asked to see our work."),
    ),
  },
  {
    slug: "a-spot-opened", name: "A spot just opened", useCase: "offers", sends: "you",
    subject: "We have room for one more in June", alts: ["A June start just opened up", "First come, first served: one spot"],
    preheader: "One project slot, starting June 7.",
    blurb: "Offer an open project slot to people who've shown interest.",
    when: "As soon as a slot frees up, to the people you've turned away before.",
    tip: "Say why it opened. An honest reason makes it feel like good timing and keeps it from sounding like pressure.",
    make: () => parts(
      topMid(),
      title("One June spot, up for grabs", "A client moved their launch to the fall, so we have a team with nothing to do on June 7.", { mid: true, size: 42 }),
      photo("team-laughing", "wide"),
      checks("It's a good fit if", ["You've been putting off a new site or campaign.", "You can give us about two hours a week.", "You'd like it live before the end of July."]),
      close("Is it yours?", "Tell us in a sentence or two what you need. We'll answer the same day, and we'll be honest if we're not the right people.", "Ask about the June spot"),
      foot("You're getting this because you've asked about working with us."),
    ),
  },
]);
