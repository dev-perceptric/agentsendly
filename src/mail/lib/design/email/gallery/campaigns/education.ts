// Education and training. Shown as a small college.

import { act, band, foot, note, parts, photo, rows, say, sign, split, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const EDUCATION = define("education", [
  {
    slug: "enrollment-is-open", name: "Enrollment is open", useCase: "launches", sends: "you",
    subject: "Enrollment opens today", alts: ["Fall classes are open", "Your spot for fall"],
    preheader: "Evening and weekend classes start September 13.",
    blurb: "Open enrollment and help people choose the right class.",
    when: "The day it opens. Follow up a week before it closes.",
    tip: "Help people pick. A line on who each course suits does more than a long list of modules.",
    make: () => parts(
      band("Enrollment is open", { lead: "Fall classes start the week of September 13, with evenings and weekends for people who work.", button: "See all the classes" }),
      photo("library-aisle", "wide"),
      rows("Good places to start", [["Bookkeeping basics", "For anyone running a small business from a shoebox of receipts.", "$320"], ["Spanish for beginners", "You'll order dinner by week three.", "$240"], ["Drawing from life", "For people who say they can't draw.", "$210"]]),
      note("Worried about the cost?", "You can pay in four parts at no extra charge. There's also a hardship fund, and last year most people who applied for it got some help.", "How the fund works"),
      foot("Enrollment closes August 27."),
    ),
  },
  {
    slug: "open-day-invite", name: "Open day invite", useCase: "events", sends: "you",
    subject: "Come and look around on March 20", alts: ["Open day: bring your questions", "See the college on a normal day"],
    preheader: "Tours, taster classes and honest answers.",
    blurb: "Invite future students to visit and try a class.",
    when: "Four weeks before, then again in the week itself.",
    tip: "Offer something to do as well as something to see. A 30-minute taster class tells people more than a tour.",
    make: () => parts(
      photo("students-laughing", "photo"),
      top("Open day"),
      title("Come and see if it feels right", "Saturday, March 20, 10 am to 2 pm", { size: 44 }),
      rows("On the day", [["Tour with a student", "They'll tell you what the brochure leaves out.", "10:15"], ["Taster class", "Pick from pottery, coding or law.", "11:00"], ["Money, explained", "Fees, loans and grants in half an hour.", "12:30"], ["Lunch", "It's soup, and it's better than it sounds.", "1:00"]]),
      act("Book my place"),
      say("Parents and partners are welcome. So are dogs, as long as they skip the pottery."),
      foot("You're getting this because you asked about studying here."),
    ),
  },
  {
    slug: "parent-newsletter", brand: "school", name: "Parent newsletter", useCase: "newsletters", sends: "you",
    subject: "This week at school", alts: ["Dates, lost sweaters and a big thank you", "The Friday letter"],
    preheader: "Three dates for the fridge, and a thank you.",
    blurb: "Keep parents up to date without a wall of text.",
    when: "The same time each week. Friday afternoon works, since plans get made at the weekend.",
    tip: "Put anything parents need to do at the top. Many will read it in a parking lot with one minute to spare.",
    make: () => parts(
      top("Friday letter"),
      title("Three things to know this week", undefined, { size: 38 }),
      rows(null, [["Sports day", "Hats, water and shoes they can run in. Family welcome from 1 pm.", "May 14"], ["Permission slips due", "The museum needs our final numbers.", "May 18"], ["No school", "Teachers are in training all day.", "May 21"]]),
      split("apple-books", "The book swap worked", "Your children swapped 214 books on Tuesday. The most fought-over one was about sharks.", "See the photos"),
      note("Could you spare an hour?", "We need six people to run the plant stand at the summer fair. No plant knowledge required.", "Put my name down"),
      sign("Have a good weekend.", "Mr. Abernathy", "Principal"),
      foot("You're getting this because your child goes to our school."),
    ),
  },
]);
