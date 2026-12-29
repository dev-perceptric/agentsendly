// Education and training. Shown as a small college.

import { about, act, checks, foot, framed, link, parts, say, sign, steps, ticket, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const EDUCATION = define("education", [
  {
    slug: "application-received", name: "Application received", useCase: "follow-up", sends: "auto",
    subject: "We have your application", alts: ["Your application arrived safely", "What happens to your application now"],
    preheader: "You'll hear from us by April 30.",
    blurb: "Confirm an application and explain the wait.",
    when: "Right after they apply. It's a nervous moment, so speed is kind.",
    tip: "Give the date they'll hear back, and keep to it. Waiting is easier when it has an end.",
    make: () => parts(
      top(),
      title("Well done. It's in.", "We have your application, and nothing's missing."),
      steps("What happens next", [["Two people read it", "They read separately, so you get two fair chances."], ["We may call you", "It's a friendly chat of about 15 minutes. Not everyone gets one, and it doesn't mean anything if you don't."], ["You'll hear by April 30", "We write to everybody, whatever the answer."]]),
      about("Need to change something?", "You can edit your answers until April 9. After that, email us and we'll add a note to your file."),
      link("Look at my application"),
      sign("It takes some nerve to apply. We're glad you did.", "Odette Marsh", "Admissions"),
      foot("You're getting this because you applied to study with us."),
    ),
  },
  {
    slug: "course-starts-soon", name: "Your course starts soon", useCase: "welcome", sends: "you",
    subject: "Your course starts Monday", alts: ["Ready for your first class?", "Room 204, Monday at 6:30"],
    preheader: "Room 204, 6:30 pm, and there'll be tea.",
    blurb: "Get students to the right room, feeling ready.",
    when: "Three or four days before the first class.",
    tip: "Tell people what the first hour will be like. Many adults haven't sat in a classroom for years.",
    make: () => parts(
      topMid(),
      ticket("Sep", "13", "Bookkeeping basics", "Monday, September 13, 6:30 pm to 8:30 pm", "Room 204, Hartwell Building"),
      title("See you on Monday", undefined, { mid: true, size: 40 }),
      framed("lecture-room", "wide"),
      say("The first evening is gentle. You'll meet the group, hear how the course runs, and do one short exercise. Nobody gets called on."),
      checks("Bring along", ["A notebook, or a laptop if you prefer.", "A calculator. Your phone is fine.", "Something to eat. There's a break at 7:30, and tea is on us."]),
      act("Get the reading list", "It's optional for week one.", true),
      foot("You're getting this because you're on this course."),
    ),
  },
]);
