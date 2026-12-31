import { guide } from "../types.ts";

export const post = guide({
  slug: "overdue-invoice-email",
  keyword: "overdue invoice email",
  title: "Overdue invoice email: how to ask for a late payment",
  description: "Write an overdue invoice email that is polite and clear, with a follow-up schedule, four samples from first reminder to final notice, and advice on disputes.",
  intro: [
    "Asking for money that is already owed to you can feel uncomfortable, especially when you like the client and hope to work with them again. It helps to remember that late payments often come from ordinary causes, such as an invoice that landed in the wrong inbox or an approver who is on holiday. A clear reminder gives the client a chance to fix that without embarrassment.",
    "This guide sets out a schedule you can follow for any late invoice and four emails that grow gradually firmer. You’ll also see how to respond when the client disputes the bill, asks for more time or doesn’t answer at all.",
  ],
  sections: [
    {
      id: "check-first",
      title: "Check your side before you write",
      blocks: [
        { p: "A reminder about an invoice that has been paid, or that never arrived, is awkward for both of you. Five minutes of checking prevents most of these cases, and it gives you the facts you’ll need for the email." },
        {
          steps: [
            "**Look at your bank account and payment provider.** A transfer may have arrived without the invoice number, or in an amount reduced by bank fees.",
            "**Confirm that the invoice was delivered.** Search your sent mail or sending log for a bounce, and check that it went to the address the client gave for bills.",
            "**Reread the invoice.** Make sure the due date matches your agreement and that any purchase order number is there. If something is missing, correct it and allow the client some extra time.",
            "**Ask your colleagues.** The client may have raised a problem with someone else on your team, in which case the conversation should begin with that problem.",
          ],
        },
        { p: "Once these points are settled, you can write with confidence. You’ll know that the invoice is correct, that it reached the client, and that the payment hasn’t come in." },
      ],
    },
    {
      id: "schedule",
      title: "Follow a schedule that you decide in advance",
      blocks: [
        { p: "Without a plan, reminders tend to depend on your mood or your bank balance. A fixed schedule treats every client alike and makes the task less personal. The one below assumes an invoice with 30 days to pay, and you can shorten or stretch it to suit your trade." },
        {
          table: {
            head: ["Timing", "Message", "Tone", "What you ask for"],
            rows: [
              ["3 days before the due date", "Courtesy note, for large invoices or new clients", "Helpful", "Nothing beyond a quick check that all is in order"],
              ["2 to 3 days late", "First reminder", "Friendly", "Payment, or word that it’s on the way"],
              ["10 days late", "Second reminder", "Direct", "A date on which they’ll pay"],
              ["21 days late", "Phone call, then an email that sums it up", "Serious", "A reason and a plan"],
              ["35 days late", "Final notice", "Formal", "Payment by a stated date"],
            ],
          },
        },
        { p: "Waiting two or three days before the first reminder allows for transfers that are still being processed. It’s better not to wait much longer than that, because an invoice that nobody mentions can slip down the client’s list of priorities." },
        { p: "The phone call in the fourth row is worth making even if you prefer to write. In a conversation you may hear about a cash problem or a change of staff that nobody would have put in an email, and you can agree on a solution there and then." },
      ],
    },
    {
      id: "templates",
      title: "Four overdue invoice emails, from friendly to final",
      blocks: [
        { p: "The first reminder assumes good faith. Send it as a reply to the original invoice email, so the document and the earlier messages are in the same thread, and attach the invoice again to save the client a search." },
        {
          email: {
            name: "First reminder, a few days late",
            subject: "Reminder: invoice {{invoice_number}} was due on {{due_date}}",
            text: [
              "Hi {{first_name}},",
              "I hope the week is going well. I’m writing about invoice {{invoice_number}} for {{total}}, which was due on {{due_date}}. I haven’t seen the payment yet, so I wanted to check that the invoice reached you.",
              "I’ve attached another copy, and you can also pay online here: {{payment_link}}.",
              "If the payment is already on its way, please disregard this note, and thank you. If something is holding it up at your end, let me know what you need from me.",
              "Many thanks,",
              "{{sender_name}}, {{company_name}}",
            ],
          },
        },
        { p: "If a week passes with no answer, the second email should be more specific. It asks a question that can be answered in one line, which makes a reply more likely than a general request to pay." },
        {
          email: {
            name: "Second reminder, about ten days late",
            subject: "Invoice {{invoice_number}} is {{days_late}} days overdue: when can we expect payment?",
            text: [
              "Hello {{first_name}},",
              "I wrote on {{last_reminder_date}} about invoice {{invoice_number}}, and it’s still showing as unpaid on our side. The amount is {{total}}, and it was due on {{due_date}}.",
              "Could you tell me the date on which it will be paid? If someone else looks after payments, I’d be grateful for their name and email address so I can contact them directly.",
              "If there’s a question about the work or the amount, I’d like to hear about it now so that we can settle it together.",
              "The invoice is attached once more, and the payment link is {{payment_link}}.",
              "Kind regards,",
              "{{sender_name}}, {{phone}}",
            ],
          },
        },
        { p: "After you’ve spoken by phone, put the agreement in writing the same day. This protects both sides from a misunderstanding, and it gives you a record if the promise isn’t kept. The sample below confirms a plan to pay in two parts." },
        {
          email: {
            name: "Summary after a call",
            subject: "What we agreed today about invoice {{invoice_number}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for taking my call and for explaining the situation. I’ve written down what we agreed so we both have it.",
              "You’ll pay {{first_amount}} by {{first_date}} and the remaining {{second_amount}} by {{second_date}}. Together, those payments settle invoice {{invoice_number}} in full.",
              "On that basis, we won’t add any late fees, and our work on {{current_project}} will continue as planned.",
              "Please reply with a short confirmation, or tell me if I’ve misunderstood anything. If either date becomes difficult, a message beforehand will let us find another way.",
              "Best regards,",
              "{{sender_name}}",
            ],
          },
        },
        { p: "The final notice comes after several attempts. Keep it factual and calm, list what has happened so far, and name one consequence that you’re prepared to carry out. Avoid threats you don’t mean, since they weaken your position, and some statements about debt are restricted by law." },
        {
          email: {
            name: "Final notice",
            subject: "Final notice: invoice {{invoice_number}}, payment required by {{final_date}}",
            text: [
              "Dear {{full_name}},",
              "Invoice {{invoice_number}}, dated {{invoice_date}}, for {{total}} remains unpaid. It was due on {{due_date}} and is now {{days_late}} days late.",
              "We sent reminders on {{reminder_dates}} and spoke by phone on {{call_date}}. We haven’t received the payment or an explanation for the delay since then.",
              "Please pay the full amount by {{final_date}}, using this link: {{payment_link}}, or the bank details on the attached invoice.",
              "If the payment hasn’t arrived by that date, we’ll pause our work for {{client_company}} and {{next_step}}.",
              "We would much rather resolve this directly with you. You can reach me at {{phone}} until {{final_date}} to discuss it.",
              "Yours sincerely,",
              "{{full_sender_name}}, {{company_name}}",
            ],
          },
        },
      ],
    },
    {
      id: "wording",
      title: "Choose words that keep the relationship intact",
      blocks: [
        { p: "Describe the invoice as late and leave the client’s character out of it. “The invoice is ten days past its due date” states a fact, whereas “you have failed to pay” sounds like an accusation and invites a defensive reply. The meaning for the client is the same, and the first version is easier to forward to a manager." },
        { p: "It’s also common to apologize too much. Phrases like “sorry to bother you” suggest that the request is unreasonable, although the client agreed to the date. You can be warm and still state the amount and the deadline plainly." },
        {
          table: {
            head: ["Instead of", "Try", "What it improves"],
            rows: [
              ["Sorry to chase you about this again", "I’m following up on my note from Tuesday", "It’s polite and doesn’t excuse the request"],
              ["Please pay as soon as possible", "Please pay by Friday 7 May", "The client has a date to plan around"],
              ["You still haven’t paid us", "We haven’t received the payment yet", "It leaves room for a mistake on either side"],
              ["We may be forced to take action", "We’ll pause work on 1 June", "It’s specific, so the client can prepare"],
            ],
          },
        },
      ],
    },
    {
      id: "difficult-replies",
      title: "Respond when the answer is complicated",
      blocks: [
        {
          list: [
            "**“We’re not happy with the work.”** Pause the reminders and deal with the complaint. Ask which part of the invoice is disputed, and suggest that the rest be paid in the meantime.",
            "**“We can’t pay all of it now.”** Offer two or three installments with fixed dates. A plan that is kept is worth more to you than a full amount that never arrives.",
            "**“We pay suppliers after 60 days.”** Refer to the terms you both agreed on. If you’re willing to accept their terms next time, include that in the price or ask for a deposit.",
            "**No reply at all.** Try another person at the company, then the phone. An email address may have been closed or your messages may be in the spam folder.",
          ],
        },
        { p: "Late fees and interest are allowed in many places, but the amount, the notice you must give and the need for a clause in the contract all differ. Look up the rules for your country before you add a charge. The same applies to handing a debt to a collection agency or a small claims court. This isn’t legal advice, and for a large sum it’s sensible to speak with a lawyer first." },
        { p: "Decide as well when to stop new work. Continuing for months while bills go unpaid increases what you could lose, so many small businesses set a limit, for example pausing once an invoice is 30 days late. Put that limit in your terms, and mention it in the second reminder." },
      ],
    },
    {
      id: "prevent",
      title: "Make late payments less common",
      blocks: [
        { p: "Your past invoices hold useful information. Suppose that 6 of your last 40 invoices were late, and that 4 of them came from two clients. In that case a conversation with those two, about their payment process or about a deposit, will help more than stricter wording for everyone." },
        { p: "For new clients, ask before the work begins who approves invoices, which reference they need and on what days they pay. Then make the bill itself easy to process. The [invoice email templates](/blog/invoice-email-template) show how to present those details, and a card or bank payment link removes another step." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending invoice reminders with AgentSendly",
      blocks: [
        { p: "On a paid plan, you can build the schedule as an [automation](/features/automations). Your app sends an event when an invoice becomes overdue, and the automation sends each reminder after the wait you set. Choose a second event, such as one your app sends on payment, to end the series early. You can allow a person to go through it again after a number of days, which suits something that may recur." },
        { p: "Two points deserve attention. Automations include an unsubscribe link and skip people who have unsubscribed, so for a client who left your newsletter, send the reminder as a [transactional email](/features/transactional-email) from your app. Final notices are also best written by a person, since they need judgment. AgentSendly doesn’t track invoices, so your accounting system or app has to report what is due." },
      ],
    },
  ],
  faq: [
    ["How do you politely ask for an overdue payment?", "Name the invoice, the amount and the due date, then ask whether the invoice arrived and when it will be paid. Assume at first that it was overlooked. Offering help with any obstacle, such as a missing reference, gives the client an easy way to answer."],
    ["How soon should I send a reminder after the due date?", "Two or three days is reasonable, because a transfer may still be on its way. For a large invoice, a courtesy note shortly before the date is useful too. If your contract gives the client a grace period, wait until it has ended."],
    ["Should I copy the client’s manager on a reminder?", "It’s better to leave that until your contact has missed at least two messages. Tell them beforehand that you plan to involve someone else, which gives them a last opportunity to respond. Many companies have a finance address that is more suitable than a manager."],
    ["Can I charge a late fee that wasn’t in the contract?", "That depends on your local law. Some countries give businesses a legal right to interest on late payments, while others need the client to have agreed to it. Check with an adviser before you add a fee, and state it in your terms for future work."],
  ],
  close: [
    "For a practical start, list your unpaid invoices by due date and place each one on the schedule above. Send today’s reminders, then add the next dates to your calendar so that the process continues without much thought.",
    "Most clients respect a supplier who is courteous and consistent about payment, and asking for what was agreed is a normal part of doing good business.",
  ],
  related: ["invoice-email-template", "dunning-emails", "failed-payment-email-software"],
});
