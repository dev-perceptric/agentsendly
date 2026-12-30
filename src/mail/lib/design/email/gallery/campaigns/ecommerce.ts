// Ecommerce and retail. Shown as a home goods shop.

import { act, checks, foot, note, parts, photo, rows, title, topMid, versus } from "../kit.ts";
import { define } from "../types.ts";

export const ECOMMERCE = define("ecommerce", [
  {
    slug: "new-arrivals", name: "New arrivals", useCase: "launches", sends: "you",
    subject: "Just in: the fall table", alts: ["New on the shelves this week", "Plates, linen and one very good bowl"],
    preheader: "Deep blues, rough linen and a bowl for soup.",
    blurb: "Show off new products like a shop window.",
    when: "The morning they go live, before the popular sizes sell out.",
    tip: "Lead with one photo you love and keep the words short. Shoppers look first and read second.",
    make: () => parts(
      topMid(),
      photo("blue-plates", "photo"),
      title("The fall table", "Deep blues and rough linen, for evenings that start earlier.", { mid: true, size: 46 }),
      act("See what's new", undefined, true),
      versus(["clay-bottles", "Speckled bottles", "From $34. Lovely with one tall stem."], ["flower-table", "Washed table linen", "$78. It's meant to look creased."]),
      note("Small batches", "Each piece is made in runs of about 60. When a color sells out it usually takes a month to come back, so we'll always tell you what's left."),
      foot("You're getting this because you like to hear about new things first."),
    ),
  },
  {
    slug: "gift-guide", name: "Gift guide", useCase: "offers", sends: "you",
    subject: "Gifts for people who have everything", alts: ["The gift guide, sorted by person", "Seven good gifts under $50"],
    preheader: "Sorted by person, with plenty under $50.",
    blurb: "Help shoppers choose a gift by who it's for.",
    when: "Mid-November, and again two weeks before your last delivery date.",
    tip: "Sort gifts by person instead of by product. Shoppers know who they're buying for long before they know what.",
    make: () => parts(
      photo("gift-box", "wide"),
      topMid(),
      title("Who are you shopping for?", undefined, { mid: true, size: 42 }),
      rows(null, [["The one who's always cooking", "A salt pig and good flaky salt.", "$32"], ["The new homeowner", "A door wreath that dries beautifully.", "$45"], ["The person who says 'nothing'", "Wool socks. They'll wear them daily.", "$22"], ["The neighbor with your spare key", "A candle that smells like a clean kitchen.", "$26"]]),
      act("See the whole guide", undefined, true),
      checks("Good to know", ["Add a handwritten note for free.", "We never put prices in the box.", "Gifts can come back until January 31."]),
      foot("You're getting this because you've shopped with us."),
    ),
  },
]);
