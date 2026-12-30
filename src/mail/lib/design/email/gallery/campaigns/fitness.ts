// Fitness. Shown as a neighborhood gym. Nothing about weight or looks: it's about feeling able.

import { about, act, band, checks, foot, grid, parts, photo, quote, say, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const FITNESS = define("fitness", [
  {
    slug: "new-class-schedule", name: "New class schedule", useCase: "launches", sends: "you",
    subject: "The new schedule starts Monday", alts: ["You asked for earlier classes", "Your new week at the gym"],
    preheader: "Earlier mornings, and strength on Saturdays.",
    blurb: "Share a new schedule people can read at a glance.",
    when: "The Thursday before it starts, so people can plan their week.",
    tip: "Point out what's changed. Regulars know the old schedule by heart and won't spot the difference themselves.",
    make: () => parts(
      top("From March 1"),
      title("You asked for earlier. Here's 6 am.", undefined, { size: 42 }),
      grid([["Mon", ["Strength", "6 am", "open"], ["Boxing", "6 pm"]], ["Wed", ["Strength", "6 am", "open"], ["Stretch", "7 pm"]], ["Fri", ["Circuits", "7 am"], ["Boxing", "5 pm"]], ["Sat", ["Strength", "9 am", "open"], ["Family", "11 am"]]]),
      say("The outlined classes are new. Everything else stays where it was, including Boxing on Friday, because we valued our lives."),
      act("Book my week"),
      about("Waiting lists are gentler now", "If a spot opens, you'll get a text and have an hour to take it. Before, it was ten minutes, and several of you told us about that."),
      foot("You're getting this because you're a member."),
    ),
  },
  {
    slug: "challenge-sign-up", name: "Challenge sign-up", useCase: "events", sends: "you",
    subject: "12 classes in 30 days. Are you in?", alts: ["The April challenge is open", "Three a week, for one month"],
    preheader: "Starts April 1. Sign up on your own or with a friend.",
    blurb: "Fill a challenge with a clear goal and a friendly push.",
    when: "Ten days before it begins, while there's time to find a partner.",
    tip: "Reward turning up. When the prize goes to the fittest person, everyone else stops trying in week one.",
    make: () => parts(
      band("12 in 30", { huge: true, lead: "Twelve classes in thirty days. That's three a week, and a spare day here and there.", button: "Count me in", note: "Free for members. Starts Thursday, April 1." }),
      photo("gym-bright", "wide"),
      checks("How it works", ["Any class counts, including Stretch.", "We mark the wall each time you come.", "Finish all 12 and you get the shirt. There's no way to buy one."]),
      quote("I did 11 and I'm still annoyed about it. See you in April.", "Grant, member since 2022"),
      foot("You're getting this because you're a member."),
    ),
  },
]);
