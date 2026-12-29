// Ecommerce and retail. Shown as a home goods shop.

import { foot, parts, sign, split, steps, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const ECOMMERCE = define("ecommerce", [
  {
    slug: "how-to-look-after-it", name: "How to look after it", useCase: "welcome", sends: "auto",
    subject: "Make your linen last 20 years", alts: ["How to wash it (it's easy)", "Three habits for softer linen"],
    preheader: "Wash it cool, dry it flat and skip the softener.",
    blurb: "Help a customer enjoy what they bought for longer.",
    when: "The day after it's delivered, when they're about to use it for the first time.",
    tip: "Teach something with no selling in it. People who know how to care for a thing keep it, and they come back to the shop that taught them.",
    make: () => parts(
      top("Care guide"),
      title("Your linen can last 20 years", "It takes a little care, most of it in the first few washes."),
      steps(null, [["Wash it cool", "Warm water shrinks it by about 3%, which is enough to notice on a tablecloth."], ["Skip the softener", "It coats the fibers and stops them getting soft by themselves."], ["Take it out damp", "Smooth it by hand and dry it flat. You may never need the iron."]]),
      split("flower-table", "For red wine", "Blot it, then pour cold water through from the back. Then wash it as usual, the sooner the better.", "More stain tips"),
      sign("If anything looks off with yours, send us a photo.", "Delphine", "Buyer"),
      foot("You're getting this because you bought linen from us."),
    ),
  },
]);
