// SaaS and software. Shown as a shift planning app.

import { about, act, band, facts, foot, link, note, parts, receipt, sign, steps, title, top } from "../kit.ts";
import { define } from "../types.ts";

export const SAAS = define("saas", [
  {
    slug: "trial-started", name: "Your trial has started", useCase: "welcome", sends: "auto",
    subject: "Your 14 days start now", alts: ["Build your first schedule in 10 minutes", "Welcome to your trial"],
    preheader: "Add your team, drag in a week and see how it feels.",
    blurb: "Get a new trial user to their first real result.",
    when: "The minute the trial begins.",
    tip: "Send people to one result they can see today. A trial goes quiet when the first step feels like homework.",
    make: () => parts(
      band("Your 14 days start now", { left: true, lead: "Most teams build their first week in about 10 minutes. Here's the short way there.", button: "Build my first week" }),
      steps(null, [["Add three people", "You don't need the whole team yet. Three is enough to see how it works."], ["Drag in a week", "Copy last week's schedule, even if it lives on a whiteboard."], ["Send it to their phones", "They'll get a text with their own shifts and nobody else's."]]),
      note("You won't be charged by surprise", "We never ask for a card during a trial. On day 14 it pauses, and your schedules stay safe until you decide."),
      sign("Stuck? Reply here and you'll reach me or someone who sits beside me.", "Noor", "Customer success"),
      foot("You're getting this because you started a trial."),
    ),
  },
  {
    slug: "trial-ending", name: "Trial ending", useCase: "follow-up", sends: "auto",
    subject: "Your trial ends on Friday", alts: ["Three days left, and what you've built", "Keep your schedules after Friday?"],
    preheader: "Here's what you've built so far, and what happens next.",
    blurb: "Show someone what they'd keep, before the trial ends.",
    when: "Three days before the trial ends.",
    tip: "Use their own numbers. Seeing what they've already made is more convincing than another list of features.",
    make: () => parts(
      top("3 days left"),
      title("Your trial ends on Friday", "Look what you've done with it so far."),
      facts(["11", "people added"], ["3", "weeks planned"], ["6 hrs", "saved, by our count"]),
      receipt("To keep going", [["Starter plan, up to 25 people", "$39"], ["Texts to your team", "Included"]], ["Each month", "$39"]),
      act("Choose a plan", "Monthly, and you can cancel from the settings page."),
      about("If you're not ready", "Do nothing, and your account pauses on Friday. Your schedules will be here for 90 days, so you can pick up where you left off."),
      foot("You're getting this because your trial is ending."),
    ),
  },
  {
    slug: "renewal-coming-up", name: "Renewal coming up", useCase: "orders", sends: "you",
    subject: "Your plan renews on September 1", alts: ["Your yearly renewal, with the details", "A heads-up before we charge your card"],
    preheader: "$468 for the year. Here's how to change it.",
    blurb: "Tell a customer about a renewal before it happens.",
    when: "Thirty days before a yearly renewal, and a week before if it's a large bill.",
    tip: "Make cancelling as easy to find as renewing. It earns trust, and it saves you from refund requests later.",
    make: () => parts(
      top("Renewal"),
      title("Your plan renews on September 1", undefined, { size: 36 }),
      receipt("The year ahead", [["Starter plan, yearly", "$468"], ["Seats in use", "19 of 25"]], ["Charged September 1", "$468"]),
      about("Is it still the right size?", "You've used 19 seats this year, so your plan fits well. If you expect to pass 25 people, moving up now costs less than doing it halfway through."),
      act("Keep my plan as it is"),
      link("Change or cancel before September 1"),
      foot("You're getting this because your plan is about to renew."),
    ),
  },
]);
