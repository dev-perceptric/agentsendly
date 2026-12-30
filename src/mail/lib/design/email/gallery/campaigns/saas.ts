// SaaS and software. Shown as a shift planning app.

import { act, foot, grid, parts, steps, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const SAAS = define("saas", [
  {
    slug: "new-feature", name: "New feature", useCase: "launches", sends: "you",
    subject: "New: your team can swap shifts", alts: ["Swaps are here, and they need one tap", "No more shift-swap texts at 11 pm"],
    preheader: "They trade shifts, and you approve with one tap.",
    blurb: "Launch a feature with a picture of it at work.",
    when: "The day everyone has it. Early emails send people looking for something they can't find.",
    tip: "Show the feature in use, with real-looking names and times. People understand a picture long before a description.",
    make: () => parts(
      top(),
      title("Your team can now swap shifts without texting you", "They offer a shift, a teammate picks it up, and you tap approve.", { size: 36 }),
      grid([["Thu 14", ["Maya", "7 to 3"], ["Jo", "3 to 11"]], ["Fri 15", ["Sam", "7 to 3"], ["Lee", "3 to 11"]], ["Sat 16", ["Offered", "7 to 3", "open"], ["Maya", "3 to 11"]], ["Sun 17", ["Jo", "7 to 3"], ["Priya", "Swapped", "full"]]]),
      act("Turn on shift swaps", "It's included in every plan."),
      steps("How a swap works", [["Someone offers a shift", "Only people trained for that role see it, so you won't end up with a new starter closing alone."], ["A teammate takes it", "We check their hours and warn them if it would mean overtime."], ["You approve it", "One tap from your phone. You can also let swaps approve themselves."]]),
      foot("You're getting this because you manage a team."),
    ),
  },
]);
