import { guide } from "../types.ts";

export const post = guide({
  slug: "dunning-emails",
  keyword: "dunning emails",
  title: "How to win back failed payments with dunning emails",
  description: "Plan a dunning schedule, match each message to the reason a payment failed, and copy four sample emails that help customers keep their subscription.",
  intro: [
    "Dunning emails are the messages a business sends when a payment doesn’t go through. For a subscription company, they often decide whether a customer stays, because many of these customers never meant to leave. Their card expired, or the bank refused one charge, and nobody told them in a way they noticed.",
    "This guide helps you set up a schedule that gives people enough time to respond, choose what to say for each kind of failure, and write emails that stay polite from the first notice to the last. You’ll also find four samples to copy, and a way to work out how much money the emails bring back.",
  ],
  sections: [
    {
      id: "why-payments-fail",
      title: "Start with the reason the payment failed",
      blocks: [
        { p: "When a charge is declined, your payment provider usually returns a reason along with the refusal. It’s worth reading, because the reason tells you if the customer has to do something or if a later attempt may work without them. An email that asks someone to replace a perfectly good card causes confusion, and one that says “we’ll try again” about an expired card wastes a week." },
        {
          table: {
            head: ["Reason", "Can a retry work?", "What to ask the customer"],
            rows: [
              ["Not enough funds", "Often, after a few days", "Nothing yet, or offer to use another card"],
              ["Expired card", "Rarely", "Add the new card details"],
              ["Bank wants the customer to approve it", "Only once they’ve approved", "Open the payment page and confirm the charge"],
              ["Card reported lost or stolen", "No", "Use a different card"],
              ["General decline with no detail", "Sometimes", "Check with the bank, or try another card"],
              ["Temporary problem at the bank or provider", "Usually", "Nothing, unless it fails again"],
            ],
          },
        },
        { p: "If your provider only gives you a general decline, you can still write a good email. Say that the bank didn’t approve the charge and that the bank is the one who can explain why. Please don’t guess at the cause in the message, since telling someone they’re short of money when they aren’t is hard to take back." },
      ],
    },
    {
      id: "schedule",
      title: "Build a schedule around your retries",
      blocks: [
        { p: "Most billing systems try a failed card again several times over a couple of weeks. Your emails should follow that same calendar, so that a customer doesn’t read “your payment failed” an hour after a retry succeeded. Begin by looking up when your provider retries, and then place the messages around those dates." },
        {
          table: {
            head: ["Day", "Email", "State of the account"],
            rows: [
              ["0", "The payment didn’t go through, and here’s how to fix it", "Everything works"],
              ["3", "A short reminder with the date of the next attempt", "Everything works"],
              ["7", "A clear explanation of what changes and when", "Everything works, with a notice inside the app"],
              ["12", "Final notice before the pause", "Two days left"],
              ["14", "The account is paused, and the data is safe", "Read-only or paused"],
            ],
          },
        },
        { p: "Two weeks is a sensible starting point for a monthly plan. For a yearly plan, consider three or four weeks, because the amount is larger and the person who approves it may be someone other than the person who uses your product. Whatever length you choose, keep the account working for most of it. A customer who can still get in has a good reason to fix the card, while someone who’s been locked out may start looking at other options." },
        { p: "It also helps to write to people before anything fails. If you know that a card expires at the end of the month, one friendly note two or three weeks earlier can prevent the whole sequence." },
      ],
    },
    {
      id: "what-to-include",
      title: "What every dunning email needs",
      blocks: [
        { p: "People are careful with emails about money, and they should be, because fake payment notices are a common kind of fraud. The details below help a real customer recognize that the message is genuine and act on it without searching." },
        {
          list: [
            "**The facts of the charge.** Name the plan, the amount, the date and the last four digits of the card. A customer who sees “$49 for the Team plan, card ending in 4412” knows at once what this is about.",
            "**One button to one page.** Link to the page on your own domain where the card can be changed. If the page needs a sign-in, make sure the customer lands on the billing page afterward and doesn’t have to hunt for it.",
            "**The next date.** Say when you’ll try again and what happens if that attempt fails too. A date lets people plan, and it removes the need for urgent language.",
            "**A way to reach a person.** Some customers have a question about the invoice, and others want to change plans. Let them reply to the email and make sure somebody reads the answers.",
            "**A line about safety.** Ask customers never to send card details by email. This protects them, and it shows that you take care with their information.",
          ],
        },
        { p: "Leave offers and product news out of these emails. A notice about someone’s own payment is generally treated as a service message, and adding promotion can turn it into marketing, with the extra rules that follow. The guide on [splitting transactional and marketing email](/blog/transactional-vs-marketing-email) explains the difference. This isn’t legal advice, so check the rules where you and your customers are." },
      ],
    },
    {
      id: "samples",
      title: "Four dunning emails to copy",
      blocks: [
        { p: "The samples come from a made-up project planning app called Fernlight. The first is for the day a charge fails. It assumes good faith, tells the customer that nothing has changed yet, and puts the fix near the top." },
        {
          email: {
            name: "Day 0: the first notice",
            subject: "Your Fernlight payment didn’t go through",
            text: [
              "Hi {{first_name}},",
              "Your bank didn’t approve today’s {{amount}} charge for the {{plan}} plan. The card we have ends in {{card_last4}}.",
              "Your account is working as usual. We’ll try the card again on {{next_attempt_date}}. If you’d like to use a different one, you can change it here:",
              "[Update your payment details]",
              "Banks don’t always tell us why a charge is refused, so if the card looks fine to you, they’re the best people to ask. For your safety, please don’t send card numbers by email.",
              "If something about the invoice looks wrong, reply to this message and I’ll look into it.",
              "Marta, billing at Fernlight",
            ],
          },
        },
        { p: "The second is for a charge that the bank wants the customer to approve. A new card won’t help here, so the email explains the extra step in plain terms." },
        {
          email: {
            name: "When the bank asks for approval",
            subject: "Please confirm your Fernlight payment",
            text: [
              "Hi {{first_name}},",
              "Your bank would like you to confirm the {{amount}} payment for your {{plan}} plan. This is a security check on their side, and your card itself is fine.",
              "[Review and confirm the payment]",
              "The page will show the amount and then pass you to your bank’s own check, which may be a code or a prompt in their app. Your plan stays active until {{pause_date}} while you do this.",
              "If you didn’t expect this payment, write back before you confirm anything and we’ll go through it together.",
              "Marta, billing at Fernlight",
            ],
          },
        },
        { p: "The next one goes out two days before the pause. It’s direct about the deadline and says what will be kept, which is often the question a worried customer has. It also gives people who want to leave, or pay less, an open door." },
        {
          email: {
            name: "Day 12: the final notice",
            subject: "Your Fernlight account pauses on {{pause_date}}",
            text: [
              "Hi {{first_name}},",
              "We’ve tried your card ending in {{card_last4}} several times since {{first_failed_date}}, and the {{amount}} payment is still open. If it isn’t settled by {{pause_date}}, your account will be paused.",
              "While it’s paused, your team can’t add or edit projects. Everything you’ve made will be kept for {{retention_days}} days, and it’ll be there when you come back.",
              "[Pay {{amount}} and keep the account active]",
              "If the plan no longer suits you, you can move to a smaller one or cancel on the same page. If the timing is difficult, reply and tell me what would help.",
              "Marta, billing at Fernlight",
            ],
          },
        },
        { p: "The last sample is the early one, sent before a card expires. Because nothing has gone wrong yet, it can be short and relaxed." },
        {
          email: {
            name: "Before the card expires",
            subject: "Your card ending in {{card_last4}} expires soon",
            text: [
              "Hi {{first_name}},",
              "The card on your Fernlight account expires at the end of {{expiry_month}}, and your next payment is due on {{next_payment_date}}. If you already have the new card, adding it now will keep things running without a break.",
              "[Add your new card]",
              "Some banks pass new details on to us by themselves, so if you’ve seen the new card in your account already, there’s nothing for you to do.",
              "Marta, billing at Fernlight",
            ],
          },
        },
      ],
    },
    {
      id: "avoid-mistakes",
      title: "Stop the sequence at the right moment",
      blocks: [
        { p: "The most damaging mistake in dunning is a reminder that arrives after the customer has paid. It makes people doubt that their payment was received, and it brings them to your support team. To prevent it, have the sequence end as soon as your billing system reports a successful payment, and check the invoice status once more right before each email is sent." },
        {
          steps: [
            "**List the events that end the sequence.** A successful charge is the main one. A canceled plan, a refund and an invoice you’ve written off should end it too.",
            "**Test each ending.** Use your payment provider’s test mode to fail a charge, let the first email go out, and then pay. The second email should never arrive.",
            "**Send a short confirmation.** Once the payment works, tell the customer that everything is settled. It closes the matter for them and can double as the receipt.",
            "**Decide who gets the emails.** On a company account, the person who signed up may have no access to the card. Ask for a billing contact in your settings and write to that address, with a copy to the owner for the final notice.",
          ],
        },
        { p: "Look out for customers with more than one open invoice as well. Two overlapping sequences can look like a mistake on your side, so combine them into one message with the total and a list of the invoices." },
      ],
    },
    {
      id: "measure",
      title: "Work out what your emails bring back",
      blocks: [
        { p: "The figure to follow is the recovery rate, which is the share of failed payments that are paid in the end. Suppose 80 payments of $49 fail in a month. If 30 of them succeed on a retry without any action from the customer, and another 22 are paid after someone updates a card, you’ve recovered 52 out of 80, or 65%. In money, that’s $2,548 out of $3,920." },
        { p: "Keep those two groups apart when you report the result. The 30 automatic ones show how well your retry dates work, and the 22 show how well your emails and payment page work. If many people click the button but few finish, the page needs attention before the wording does. If few people click, look at the subject line and check that the messages [reach the inbox](/blog/how-to-stop-emails-going-to-spam)." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending dunning emails with AgentSendly",
      blocks: [
        { p: "AgentSendly has a ready-made automation for failed payments, with the emails already written. Your app sends an event when a charge fails, along with details such as the plan and the amount, and a second event when the invoice is paid, which ends the sequence for that person. Since a card can fail again next year, you can allow people back in after a number of days. The page on [automations](/features/automations) shows how the steps fit together, and going live needs a paid plan." },
        { p: "One detail deserves some thought. Every automation email carries an unsubscribe link, and people who have unsubscribed are skipped. For notices that a customer must receive, such as the final one before a pause, it’s safer to send them from your app as [transactional email](/features/transactional-email). If you’d like to compare specialists that also handle the retries, the list of [failed payment email software](/blog/failed-payment-email-software) covers several." },
      ],
    },
  ],
  faq: [
    ["How many dunning emails should I send?", "Four or five over two weeks suits most monthly subscriptions. That gives people who were busy or traveling a fair chance to see one of them. Yearly plans can have the same number of emails spread over a longer period."],
    ["What does “dunning” mean?", "It’s an old word for asking someone to pay what they owe. In software and subscriptions, it now covers the whole process after a failed charge, including the card retries and any notices in the app. Customers rarely know the term, so it’s better to leave it out of the emails themselves."],
    ["Should a dunning email come from a person or from the company?", "Either can work, as long as the sender is easy to recognize and replies reach someone. Many teams use the company name with “Billing” as the sender and sign with a person’s name. Whichever you choose, keep it the same through the sequence so the emails are clearly connected."],
    ["Should I offer a discount to customers whose payment failed?", "It’s usually unnecessary, because most of them were happy to pay and had a problem with the card. A discount can also teach people to wait. If a customer tells you the price is the problem, a smaller plan or a pause is often a better answer."],
  ],
  close: [
    "A good next step is to look at last month’s failed payments and sort them by reason. Then write the first email for the most common one, and add the rest of the schedule once that message is working.",
    "Most of these customers want to stay with you, and a clear, patient note is often all the help they need.",
  ],
  related: ["failed-payment-email-software", "overdue-invoice-email", "triggered-emails"],
});
