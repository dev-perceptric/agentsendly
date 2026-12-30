// Legal. Shown as a small law firm. No promises about results, and nothing private in an email.

import { act, checks, foot, parts, photo, rows, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const LEGAL = define("legal", [
  {
    slug: "a-law-change-explained", name: "A law change, explained", useCase: "newsletters", sends: "you",
    subject: "New deposit rules start July 1", alts: ["Landlords: what changes on July 1", "The new deposit rule in plain English"],
    preheader: "What's changing, who it affects and what to do.",
    blurb: "Explain a new rule so people know if it affects them.",
    when: "About a month before it takes effect, so there's time to act.",
    tip: "Start with who it affects. Everyone else can stop reading there, and they'll thank you for it.",
    make: () => parts(
      top("Law update"),
      title("New rules for rental deposits", "They start on July 1. If you rent out a home, this one's for you.", { size: 38 }),
      photo("law-library", "wide"),
      rows("What changes", [["Returning the deposit", "The time you have gets shorter.", "14 days", "30 days"], ["Reasons for keeping any", "A list with photos is now needed."], ["Where it's held", "It must sit in its own account."]]),
      checks("What to do before July", ["Move any deposits you hold into a separate account.", "Update the lease you give new tenants.", "Take dated photos at the start of each rental."]),
      act("Read the full note"),
      foot("General information only. For advice on your situation, please talk to a lawyer."),
    ),
  },
]);
