// The ready-made automations: what starts each one, its steps and its emails, for apps and shops. A person fills in what
// only they know: the links on the buttons and the words in [brackets] stop an email from going live until they do.
import type { EmailDoc, Section } from "../design/email/doc.ts";
import { act, build, checks, foot, parts, say, sign, steps as numbered, title, topMid } from "../design/email/gallery/kit.ts";
import { newStepId, type Body, type Step, type Trigger, type WaitUnit } from "./steps.ts";

export type RecipeEmail = { name: string; subject: string; preheader: string; make: () => Section[] };
type Plan = { trigger: Trigger; again?: number; stop?: string; steps: Step[] };
export type Recipe = { slug: string; name: string; line: string; /** When it starts, in words. */ when: string; emails: RecipeEmail[]; plan: (ids: string[]) => Plan };
export type NewEmail = { id: string; name: string; subject: string; preheader: string; doc: EmailDoc };

const email = (email_id: string): Step => ({ id: newStepId(), kind: "email", email_id });
const wait = (amount: number, unit: WaitUnit): Step => ({ id: newStepId(), kind: "wait", amount, unit });
const click = (days: number, yes: Step[], no: Step[]): Step => ({ id: newStepId(), kind: "click", days, yes, no });
const on = (name: string): Trigger => ({ kind: "event", name });
/** Its sections are drawn when it is made: the kit keeps count of the email it is on. */
const mail = (name: string, subject: string, preheader: string, body: () => Section[][]): RecipeEmail => ({ name, subject, preheader, make: () => parts(topMid(), ...body()) });
const HI = "Hi {{first_name|there}},";

export const RECIPES: Recipe[] = [
  {
    slug: "welcome",
    name: "Welcome new subscribers",
    line: "A hello, something useful two days later, and a question to get them talking.",
    when: "Joins a list",
    emails: [
      mail("Welcome", "Welcome, {{first_name|glad you're here}}", "What to expect, and a good place to start.", () => [
        title("Glad you're here"),
        say(HI, "Thanks for signing up. You'll hear from us [how often], and we'll keep it to things you can use.", "If you'd like to start somewhere, this is what most people read first."),
        act("Start here"),
        sign("If you have a question, reply to this email. A person reads every one.", "[Your name]"),
        foot("You're getting this because you signed up for our emails."),
      ]),
      mail("Something useful", "The one thing we'd try first", "It takes a few minutes, and it's worth it.", () => [
        title("If you only try one thing"),
        say(HI, "[One tip your readers can use today, and why it helps.]", "It takes a few minutes, and you'll see the difference right away."),
        act("Show me how"),
        foot("You're getting this because you signed up for our emails."),
      ]),
      mail("A question", "What are you working on?", "One quick question from us.", () => [
        say(HI, "You've been with us for about a week, so we'd love to know: what made you sign up?", "Reply with a line or two. It helps us send you things that fit, and we read every answer."),
        sign("", "[Your name]"),
        foot("You're getting this because you signed up for our emails."),
      ]),
    ],
    plan: ([a, b, c]) => ({ trigger: { kind: "list", list_id: "" }, steps: [email(a!), wait(2, "days"), email(b!), wait(4, "days"), email(c!)] }),
  },
  {
    slug: "onboarding",
    name: "Help new users get started",
    line: "Three short emails that lead to a first result. They stop once someone gets there.",
    when: "Your app sends signed_up",
    emails: [
      mail("First steps", "Let's get you set up", "Three small steps, about ten minutes.", () => [
        title("Let's get you set up"),
        say(HI, "Most people are up and running in about ten minutes. Here's the shortest way there."),
        numbered(null, [["[First step]", "[What to do, in one sentence.]"], ["[Second step]", "[What to do, in one sentence.]"], ["[Third step]", "[What they'll see when it works.]"]]),
        act("Finish setting up"),
        foot("You're getting this because you made an account."),
      ]),
      mail("The next step", "Pick up where you left off", "Your account is ready when you are.", () => [
        title("Pick up where you left off"),
        say(HI, "Your account is ready, and there's a step or two left before you see what it can do for you.", "It's easy to get stuck here. If you are, reply and tell us where, and we'll help."),
        act("Continue"),
        foot("You're getting this because you made an account."),
      ]),
      mail("Need a hand?", "Need a hand?", "Tell us what's in the way.", () => [
        say(HI, "It looks like you haven't had a chance to finish setting up. That's all right.", "Was something unclear, or was it the wrong time? Reply with a word or two and we'll do what we can."),
        sign("", "[Your name]"),
        foot("You're getting this because you made an account."),
      ]),
    ],
    plan: ([a, b, c]) => ({ trigger: on("signed_up"), stop: "activated", steps: [email(a!), wait(1, "days"), email(b!), wait(3, "days"), email(c!)] }),
  },
  {
    slug: "trial-ending",
    name: "Trial ending",
    line: "A reminder before a trial ends, then a different second email for people who clicked.",
    when: "Your app sends trial_ending",
    emails: [
      mail("Your trial is ending", "Your trial ends in {{days_left|a few}} days", "What happens next, and how to keep going.", () => [
        title("Your trial is almost over"),
        say(HI, "Your trial ends in {{days_left|a few}} days. If it's been useful, you can pick a plan now and carry on without a break."),
        act("See the plans"),
        say("If you do nothing, [what happens to their account and their work]."),
        foot("You're getting this because your trial is ending."),
      ]),
      mail("Any questions about plans?", "Not sure which plan fits?", "Tell us how you'd use it, and we'll say which one.", () => [
        say(HI, "You had a look at our plans, so here's a quick offer: tell us how you'd use it, and we'll say which one makes sense.", "If a smaller plan is enough, we'll tell you that too."),
        sign("Reply to this email and you'll reach me.", "[Your name]"),
        foot("You're getting this because your trial is ending."),
      ]),
      mail("Last reminder", "Your trial is about to end", "One last reminder, then we'll leave you be.", () => [
        title("One last reminder"),
        say(HI, "Your trial is about to end. If you'd like to keep going, choosing a plan takes about a minute."),
        act("Choose a plan"),
        say("If it wasn't the right fit, that's all right. We'd be glad to hear why, so reply if you have a moment."),
        foot("You're getting this because your trial is ending."),
      ]),
    ],
    plan: ([a, b, c]) => ({ trigger: on("trial_ending"), stop: "subscribed", steps: [email(a!), click(2, [wait(1, "days"), email(b!)], [email(c!)])] }),
  },
  {
    slug: "failed-payment",
    name: "Failed payment",
    line: "Three kind reminders to update a card. They stop once the payment goes through.",
    when: "Your app sends payment_failed",
    emails: [
      mail("Payment didn't go through", "Your payment didn't go through", "It's usually a card that expired.", () => [
        title("Your payment didn't go through"),
        say(HI, "We tried to charge your card for {{plan|your plan}} and the bank said no. It's usually an expired card, so there's a good chance it's quick to fix."),
        act("Update your card"),
        say("Nothing has changed on your account. We'll try the card again in a few days."),
        foot("You're getting this because a payment on your account failed."),
      ]),
      mail("Second reminder", "Could you check your card?", "The payment is still waiting.", () => [
        title("The payment is still waiting"),
        say(HI, "We tried again, and the card still didn't work. Updating it takes about a minute, and you'll keep everything as it is."),
        act("Update your card"),
        foot("You're getting this because a payment on your account failed."),
      ]),
      mail("Last reminder", "Your account needs a working card", "What happens next, and how to stop it.", () => [
        title("Your account needs a working card"),
        say(HI, "We haven't been able to charge your card for about a week. If it isn't updated by [day], [what happens to their account].", "If you meant to cancel, there's nothing you need to do. If money is tight this month, reply and we'll work something out."),
        act("Update your card"),
        foot("You're getting this because a payment on your account failed."),
      ]),
    ],
    plan: ([a, b, c]) => ({ trigger: on("payment_failed"), again: 14, stop: "payment_succeeded", steps: [email(a!), wait(3, "days"), email(b!), wait(4, "days"), email(c!)] }),
  },
  {
    slug: "win-back",
    name: "Win back people who left",
    line: "A month after someone cancels, tell them what's new. Ask what was missing if they don't click.",
    when: "Your app sends subscription_canceled",
    emails: [
      mail("What's new since you left", "A few things changed since you left", "In case one of them is why you left.", () => [
        title("A few things changed"),
        say(HI, "It's been about a month, and we've been busy. Here's what's new, in case one of these was the reason you left."),
        checks(null, ["[Something you added]", "[Something you fixed]"]),
        act("Have another look"),
        foot("You're getting this because you had an account with us."),
      ]),
      mail("What was missing?", "What was missing?", "One question, and any answer helps.", () => [
        say(HI, "If you have a minute, we'd like to know what was missing. Was it the price, something it couldn't do, or did your plans change?", "One line is plenty. This is the last email we'll send about it."),
        sign("", "[Your name]"),
        foot("You're getting this because you had an account with us."),
      ]),
    ],
    plan: ([a, b]) => ({ trigger: on("subscription_canceled"), again: 180, stop: "subscribed", steps: [wait(30, "days"), email(a!), click(7, [], [email(b!)])] }),
  },
  {
    slug: "abandoned-cart",
    name: "Left something in the cart",
    line: "A nudge an hour later and one more the next day. Both stop when the order comes in.",
    when: "Your app sends checkout_started",
    emails: [
      mail("Still in your cart", "You left something behind", "Your cart is saved, so you can finish any time.", () => [
        title("Your cart is saved"),
        say(HI, "You left something behind: {{item|the things you picked}}. We've kept your cart, so you can finish whenever you like."),
        act("Back to my cart"),
        say("Was something in the way? Reply and we'll help with sizes, shipping or anything else."),
        foot("You're getting this because you started an order with us."),
      ]),
      mail("One last nudge", "Still thinking it over?", "A few things people ask before they order.", () => [
        title("Still thinking it over?"),
        say(HI, "Here's what people usually ask before they order."),
        checks(null, ["Shipping: [cost and how long it takes]", "Returns: [how they work]"]),
        act("Finish my order"),
        foot("You're getting this because you started an order with us."),
      ]),
    ],
    plan: ([a, b]) => ({ trigger: on("checkout_started"), again: 7, stop: "order_placed", steps: [wait(1, "hours"), email(a!), wait(1, "days"), email(b!)] }),
  },
  {
    slug: "after-an-order",
    name: "After an order",
    line: "Check in once it has arrived, then ask happy customers for a review.",
    when: "Your app sends order_delivered",
    emails: [
      mail("How is it?", "How is it so far?", "We'd like to know if anything isn't right.", () => [
        title("How is it so far?"),
        say(HI, "You've had {{item|your order}} for a few days now. We hope it's all you wanted.", "If anything isn't right, reply to this email and we'll sort it out."),
        act("Tips for looking after it"),
        foot("You're getting this because you bought something from us."),
      ]),
      mail("Leave a review", "Would you tell others about it?", "Two sentences help more than you'd think.", () => [
        title("Would you tell others about it?"),
        say(HI, "If you're happy with {{item|your order}}, a short review helps the next person decide. Two sentences are plenty, and honest ones are the most useful."),
        act("Write a review"),
        foot("You're getting this because you bought something from us."),
      ]),
    ],
    plan: ([a, b]) => ({ trigger: on("order_delivered"), again: 30, steps: [wait(5, "days"), email(a!), wait(7, "days"), email(b!)] }),
  },
  {
    slug: "looked-at-pricing",
    name: "Clicked through to pricing",
    line: "When someone opens your pricing from an email, offer to answer questions the next day.",
    when: "Clicks a link with /pricing",
    emails: [
      mail("Questions about pricing?", "Any questions about pricing?", "A person will answer, usually the same day.", () => [
        say(HI, "You had a look at our pricing, so we thought we'd check: is there anything we can clear up?", "People usually ask [a common question]. The answer is [your short answer]."),
        act("Compare the plans"),
        sign("Or reply here, and a person will answer.", "[Your name]"),
        foot("You're getting this because you signed up for our emails."),
      ]),
    ],
    plan: ([a]) => ({ trigger: { kind: "click", url: "/pricing" }, again: 90, stop: "subscribed", steps: [wait(1, "days"), email(a!)] }),
  },
];

/** A recipe as a new automation: its steps, and its emails with IDs of their own. */
export function fromRecipe(r: Recipe, newId: () => string = () => crypto.randomUUID()): { draft: Body; emails: NewEmail[] } {
  const emails = r.emails.map((e) => ({ id: newId(), name: e.name, subject: e.subject, preheader: e.preheader, doc: build(e).doc }));
  const p = r.plan(emails.map((e) => e.id));
  return { draft: { trigger: p.trigger, again: p.again ?? null, stop_event: p.stop ?? "", steps: p.steps }, emails };
}
