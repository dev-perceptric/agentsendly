// Any business: welcome and onboarding, and follow-up.

import { about, act, band, checks, foot, framed, link, note, parts, rows, say, sign, split, steps, title, top, topMid } from "../kit.ts";
import { define } from "../types.ts";

export const START = define("general", [
  {
    slug: "welcome", name: "Welcome", useCase: "welcome", sends: "auto",
    subject: "Hello, and here's 10% off", alts: ["We're so glad you found us", "Welcome, {{first_name|friend}}"],
    preheader: "A quick hello from the two of us.",
    blurb: "Greet someone new and give them an easy first step.",
    when: "Right after someone signs up, while they still remember doing it.",
    tip: "Tell people what you'll send and how often. It sets the right expectation, so fewer of them leave later.",
    make: () => parts(
      topMid(),
      title("Hello, it's lovely to meet you", undefined, { mid: true, size: 46 }),
      framed("writing-desk"),
      say("We're Nell and Marcus, and we make notebooks for people who still like writing things down.", "You'll hear from us about twice a month. Expect new papers, a few writing ideas and the odd photo of the workshop cat."),
      note("A little something to start", "Take 10% off your first order with the code HELLO. It works on everything, and it doesn't run out."),
      act("Find your first notebook", undefined, true),
      foot("You're getting this because you just signed up. Welcome aboard."),
    ),
  },
  {
    slug: "new-customer-welcome", brand: "garden", name: "New customer welcome", useCase: "welcome", sends: "auto",
    subject: "Thank you for choosing us", alts: ["What happens next", "Your first week with us"],
    preheader: "What to expect, and who to call.",
    blurb: "Thank a new customer and show them what comes next.",
    when: "Within an hour of their first purchase or signed agreement.",
    tip: "Give them one name and one number. New customers worry about who to ask, and this answers it before they need to.",
    make: () => parts(
      band("Welcome, {{first_name|and thank you}}", { left: true, lead: "You're officially a customer, and we don't take that lightly." }),
      steps("Your first week", [["Today", "We set up your account and check that every detail is right."], ["In a day or two", "Your contact calls to say hello and learn what matters most to you."], ["By the end of the week", "Everything's ready, and you'll have a short summary to keep."]]),
      split("shop-counter", "Your contact is Theo", "He's been here for six years and knows everyone in the building. If he can't answer something, he'll find the person who can.", "Send Theo a message", true),
      sign("Thank you for trusting us with this.", "Everyone here"),
      foot("You're getting this because you became a customer."),
    ),
  },
  {
    slug: "getting-started", brand: "app", name: "Getting started", useCase: "welcome", sends: "auto",
    subject: "Three small steps to get going", alts: ["Start here, it takes five minutes", "Your quick start guide"],
    preheader: "It takes about five minutes from start to finish.",
    blurb: "Walk someone through their first few minutes.",
    when: "A day after they sign up, or right away if they need to do something first.",
    tip: "Put the easiest step first. A quick win early on makes people far more likely to finish the rest.",
    make: () => parts(
      top("5 minutes"),
      title("Let's get you set up"),
      steps(null, [["Add your details", "Your name and address go on everything we send, so it's worth a quick check for typos."], ["Choose how we reach you", "Text, email or phone. You can change your mind whenever you like."], ["Pick a first project", "Something small is perfect. You'll learn how it all works, and there's very little to undo."]]),
      act("Start with step one", "You can stop halfway. We'll keep your place."),
      about("Rather do it together?", "We run a short call every weekday at noon where someone shares their screen and answers questions. Most people are done before their coffee gets cold."),
      link("Join today's call"),
      foot("You're getting this because you just opened an account."),
    ),
  },
  {
    slug: "finish-your-setup", name: "Finish your setup", useCase: "welcome", sends: "auto",
    subject: "You're one step away", alts: ["You're nearly set up", "Want a hand with the last bit?"],
    preheader: "Most people finish in two minutes.",
    blurb: "Nudge someone who started but didn't finish.",
    when: "Two or three days after they stopped.",
    tip: "List what they've already done. Seeing the progress makes the last step feel small.",
    make: () => parts(
      top(),
      title("You're almost there", "Three things are done and one is left."),
      checks("Done so far", ["You made your account", "You confirmed your email", "You chose your plan"]),
      about("What's left", "Add a payment method so your first order can go out. We won't charge anything until you place it, and you can remove the card any time."),
      act("Finish the last step"),
      sign("Stuck on something, or changed your mind? Reply and tell me. Both are fine, and it helps us either way.", "Dev", "Customer care"),
      foot("You're getting this because your setup isn't finished yet."),
    ),
  },
  {
    slug: "thanks-for-reaching-out", name: "Thanks for reaching out", useCase: "follow-up", sends: "auto",
    subject: "We got your message", alts: ["Thanks for writing to us", "You'll hear from us by tomorrow"],
    preheader: "A real person will reply within one working day.",
    blurb: "Let someone know their message arrived and what's next.",
    when: "Straight after they send your contact form.",
    tip: "Promise a time you can always keep. Replying sooner than you said is a nice surprise, and later is a disappointment.",
    make: () => parts(
      top(),
      title("Thanks, we've got it", "A real person will read your message and reply within one working day."),
      rows("While you wait", [
        ["See what others ask", "Delivery times, planting zones and returns are all answered here."],
        ["Need us sooner?", "Call (541) 555-0118 between 8 am and 5 pm. We pick up."],
        ["Visiting in person?", "Mornings are calm, so you'll get more of our time."],
      ]),
      say("If you remember something you forgot to mention, reply to this email and it'll land in the same place."),
      foot("You're getting this because you sent us a message."),
    ),
  },
]);
