// Any business: offers, orders and payments, and bookings.

import { act, band, code, foot, note, pair, parts, photo, rows, say, title, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const SELL = define("general", [
  {
    slug: "sale", name: "Sale", useCase: "offers", sends: "you",
    subject: "20% off your next two bags", alts: ["A warm-up for January", "Our winter sale starts today"],
    preheader: "Use the code WARMUP until Sunday, January 10.",
    blurb: "Announce a sale with the discount front and center.",
    when: "The morning the sale starts. A Thursday gives people the weekend to use it.",
    tip: "Show the new price beside the old one. People don't have to do the math, so it's easier to say yes.",
    make: () => parts(
      band("20% off", { huge: true, lead: "January is long and the mornings are dark, so we're taking a fifth off your next two bags.", button: "Pick your two bags", note: "Use the code <strong>WARMUP</strong> by Sunday, January 10" }),
      photo("coffee-beans", "wide"),
      rows("What's roasting this week", [
        ["House", "Cocoa and toasted nuts. The easy everyday one.", "$14.40", "$18"],
        ["Slow Sunday decaf", "Brown sugar and baked apple, good after dinner.", "$16", "$20"],
        ["Ethiopia Guji", "Bright and floral, lovely as a pour-over.", "$17.60", "$22"],
        ["Night Shift espresso", "Dark and syrupy. It holds up well in milk.", "$15.20", "$19"],
      ]),
      say("Not sure which one you'd like? Reply and tell us how you brew. Someone on our roasting team will help you choose."),
      foot("20% off up to two bags per person. Ends January 10 at midnight."),
    ),
  },
  {
    slug: "last-chance", name: "Last chance", useCase: "offers", sends: "you",
    subject: "The sale ends tonight", alts: ["Midnight, then it's back to full price", "Last call for 20% off"],
    preheader: "You have until midnight.",
    blurb: "A short, honest reminder on the final day.",
    when: "The morning of the last day. One reminder is plenty.",
    tip: "Keep it short, and only say it's ending if it really is. People remember a sale that comes back the next morning.",
    make: () => parts(
      topMid(),
      title("It ends at midnight", "After that, everything goes back to its usual price until summer.", { mid: true, size: 56 }),
      code("WARMUP", "20% off up to two bags, until midnight tonight"),
      act("Use it before midnight", undefined, true),
      pair("coffee-pour", "coffee-board"),
      say("If you've already ordered, thank you. You can ignore this one and put the kettle on."),
      foot("This is the last email about this sale."),
    ),
  },
  {
    slug: "holiday-sale", name: "Holiday sale", useCase: "offers", sends: "you",
    subject: "Gifts that arrive on time", alts: ["Our holiday sale is on", "Order by December 16 for the 24th"],
    preheader: "Up to 25% off, with clear dates for delivery.",
    blurb: "A seasonal sale that's clear about delivery dates.",
    when: "Late November, with a second send a few days before your last delivery date.",
    tip: "Show the last safe order date near the top. In December that worry comes first, even ahead of price.",
    make: () => parts(
      photo("tree-lights", "photo"),
      topMid(),
      title("Gifts sorted, with time to spare", "Up to 25% off until December 16.", { mid: true, size: 42 }),
      rows("Order by", [["Standard delivery", "Free on orders over $40.", "Dec 16"], ["Express delivery", "Arrives in two days.", "Dec 20"], ["Pick up from us", "We're open until 4 pm that day.", "Dec 24"]]),
      act("Shop the gifts", undefined, true),
      note("Not sure what they'd like?", "A gift card lands in their inbox on the day you choose, and it never runs out."),
      foot("Discounts end December 16 at midnight."),
    ),
  },
]);
