// Nonprofits. Shown as a food charity. Thanks come before asks, the people helped are never pitied, and receipts are left
// to the giving platform.

import { foot, note, parts, photo, say, sign, title, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const NONPROFIT = define("nonprofit", [
  {
    slug: "thank-you-for-your-gift", name: "Thank you for your gift", useCase: "thanks", sends: "auto",
    subject: "Your gift is already at work", alts: ["Thank you for giving", "What your gift is doing this week"],
    preheader: "It left the warehouse on Tuesday's truck.",
    blurb: "Thank a donor and show where the money went.",
    when: "Within a day of the gift. Your receipt can go separately.",
    tip: "Say one real thing the gift did. \"Forty bags of rice\" stays with people, and \"making a difference\" doesn't.",
    make: () => parts(
      photo("food-boxes", "photo"),
      topMid(),
      title("Thank you, {{first_name|friend}}", undefined, { mid: true, size: 48 }),
      say("Your gift became rice, eggs and oranges for three families on Pier Avenue. It went out on Tuesday's truck, and it was all gone by noon.", "Denise drives that truck. She asked me to tell you that people always take the oranges first."),
      note("What happens next", "You'll hear from us in about a month with news from the kitchen. We won't ask you for anything in that one."),
      sign("Thank you for feeding your neighbors.", "Theo Barnes", "Director"),
      foot("Your receipt is in a separate email."),
    ),
  },
]);
