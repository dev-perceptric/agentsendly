// Consulting. Shown as a small firm that helps companies run better.

import { checks, facts, foot, framed, parts, say, sign, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const CONSULTING = define("consulting", [
  {
    slug: "project-wrap-up", name: "Project wrap-up", useCase: "thanks", sends: "you",
    subject: "It's yours now", alts: ["That's a wrap, and thank you", "What changed, and what to watch"],
    preheader: "What changed, what to watch and how to reach us.",
    blurb: "Close a project well, with results and a clean handover.",
    when: "On the last day, once the final files are shared.",
    tip: "Name the people on their side who did the work. They'll remember it, and they're often the ones who call you next time.",
    make: () => parts(
      top("Handover"),
      title("It's yours now", "Six months ago an order took nine days. Last week it took four.", { size: 48 }),
      facts(["9 to 4", "days for an order"], ["$210k", "less stock on shelves"], ["2", "people cross-trained"]),
      framed("handshake", "wide"),
      say("The credit belongs to Renata and Joel, who kept going through a rather messy October. We mostly asked questions and held the whiteboard pen."),
      checks("Keep an eye on", ["The Monday count. It's dull, and everything else depends on it.", "New starters. Show them the board on day one.", "The March rush, which will be the first real test."]),
      sign("We'll call at the end of March to see how it went. There's no charge for that.", "Philippa and the team"),
      foot("You're getting this because our project has finished."),
    ),
  },
]);
