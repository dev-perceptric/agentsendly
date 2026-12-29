// Fitness. Shown as a neighborhood gym. Nothing about weight or looks: it's about feeling able.

import { about, act, foot, number, parts, receipt, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const FITNESS = define("fitness", [
  {
    slug: "membership-renewal", name: "Membership renewal", useCase: "orders", sends: "you",
    subject: "Your membership renews on June 1", alts: ["A year of turning up", "Your yearly membership, and your numbers"],
    preheader: "Here's your year, and what happens on June 1.",
    blurb: "Remind members about renewing by showing them their year.",
    when: "Three weeks before the renewal date.",
    tip: "Start with what they've done. Seeing 71 visits in writing is the best reason to stay that you could give.",
    make: () => parts(
      topMid(),
      number("71", "visits since last June. You came most often on Wednesdays, and you never once booked the 6 am."),
      receipt("Your renewal", [["Full membership, one year", "$540"], ["Loyalty thank-you", "-$40"]], ["On June 1", "$500"]),
      act("Keep my membership", "If you do nothing, it renews on the card we have."),
      about("Want to change it?", "You can switch to monthly, pause for the summer or cancel. All three are in your account, and none of them need a phone call."),
      foot("You're getting this because your membership is about to renew."),
    ),
  },
]);
