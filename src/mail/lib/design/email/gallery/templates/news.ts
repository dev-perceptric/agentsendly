// Any business: newsletters, launches and news.

import { about, act, foot, parts, receipt, say, sign, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const NEWS = define("general", [
  {
    slug: "price-change", brand: "app", name: "Price change", useCase: "alerts", sends: "you",
    subject: "Our prices are changing on April 1", alts: ["A note about our prices", "What you'll pay from April, and why"],
    preheader: "Your plan goes from $24 to $27 a month.",
    blurb: "Explain a price change honestly, with time to plan.",
    when: "At least 30 days before the change, so nobody is surprised by a bill.",
    tip: "Give the old price, the new price and the date near the top. People trust you more when they don't have to hunt for it.",
    make: () => parts(
      top(),
      title("Our prices are changing on April 1", undefined, { size: 36 }),
      receipt("Your plan", [["Today", "$24 a month"], ["From April 1", "$27 a month"]]),
      say("Hi {{first_name|there}},", "This is our first increase in four years. In that time our own costs have gone up by about a fifth, and we've held off as long as we could while keeping the same people on the team.", "Nothing about your plan gets smaller. You'll have the same features and the same support, and a person will still answer the phone."),
      about("If you'd like to keep today's price", "Switch to yearly billing before April 1, and you'll stay at $24 a month for the next 12 months. It takes about a minute."),
      act("Keep today's price"),
      sign("If the new price is hard for you right now, please reply. I'd much rather find something that works than lose you.", "Hannah Osei", "Founder"),
      foot("You're getting this because it affects your account."),
    ),
  },
]);
