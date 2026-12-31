import { guide } from "../types.ts";

export const post = guide({
  slug: "apology-email-to-customer",
  keyword: "apology email to customer",
  title: "How to write an apology email to a customer, with samples",
  description: "Learn how to write an apology email to a customer: what to say first, how to explain the cause, what to offer, and four samples for common mistakes.",
  intro: [
    "Every business lets a customer down at some point. A parcel goes missing, a payment is taken twice, or a website stops working on a busy day. The mistake itself is often forgiven when the company admits it early, explains it in plain words and puts it right.",
    "This guide shows you how to build an apology that does those things. It covers what to find out before you write, the parts of a sincere message, and what to offer in return. Four full emails follow, for a late order, a billing error, an outage and a mistake in a campaign.",
  ],
  sections: [
    {
      id: "before-you-write",
      title: "Find out what happened before you write",
      blocks: [
        { p: "Speed matters, but an apology that gets the facts wrong leads to a second apology. Spend a short time collecting what you know, and separate it from what you’re still guessing." },
        {
          steps: [
            "**List who was affected.** Ask your team for the names or accounts, so you write to those people and don’t alarm everyone else.",
            "**Describe the effect from the customer’s side.** “The payment job ran twice” is the cause. “You were charged $48 two times” is what the customer lived through, and that’s what the email should open with.",
            "**Check that the problem has stopped.** If it hasn’t, say so and give a time for your next update.",
            "**Agree on the remedy.** Decide on refunds, replacements or credit first, because customers will ask, and different answers from different colleagues cause more frustration.",
          ],
        },
        { p: "When the facts will take more than a few hours to gather, send a brief first note. It can say that you know about the problem, that you’re working on it and when you’ll write again. Customers cope better with a delay when they know that someone is dealing with it." },
      ],
    },
    {
      id: "parts",
      title: "The parts of a sincere apology",
      blocks: [
        { p: "Most good apology emails contain the same five elements, in roughly the same order. The table gives a weak and a stronger version of each one, using the example of a furniture shop that delivered a table with a broken leg." },
        {
          table: {
            head: ["Element", "Weaker wording", "Stronger wording"],
            rows: [
              ["The apology", "We’re sorry for any inconvenience caused", "I’m sorry that your table arrived with a broken leg"],
              ["Responsibility", "Mistakes were made during packing", "We packed it without the corner supports it needed"],
              ["The effect", "We understand this may be frustrating", "You’d planned to use it for a family dinner on Saturday"],
              ["The remedy", "We’ll look into a solution", "A new table will reach you on Friday before noon"],
              ["Prevention", "We take quality very seriously", "Each table is now checked by a second person before it’s sealed"],
            ],
          },
        },
        { p: "The stronger versions share one quality: they could only have been written about this case. A customer can tell when a message was prepared for any problem at all, and a specific sentence shows that someone read what they wrote." },
        { p: "Take care with the word “if.” An apology for “any trouble you may have had” suggests that you doubt the customer’s account. If you know that something went wrong, say that it did." },
      ],
    },
    {
      id: "templates",
      title: "Four apology emails to adapt",
      blocks: [
        { p: "The first sample is for one customer whose order is late. It gives a new date and lets the customer choose, since a person who needed the item for a certain day may no longer want it." },
        {
          email: {
            name: "A late order",
            subject: "Your order {{order_number}} is late, and we’re sorry",
            text: [
              "Dear {{first_name}},",
              "Your {{product_name}} should have reached you on {{promised_date}}, and it hasn’t left our warehouse yet. I’m sorry. We accepted more orders than we had in stock, and we should have told you last week.",
              "New stock arrives on {{restock_date}}, and yours will be among the first to go out. You can expect it by {{new_date}}.",
              "If that’s too late, reply with the word “refund” and we’ll return the full {{total}} to your card today. If you’d prefer to wait, there’s nothing you need to do, and we’ve already refunded the shipping cost of {{shipping}}.",
              "We’ve changed our shop so that an item can’t be ordered once the last one is sold.",
              "My direct line is {{phone}} if you’d like to talk it through.",
              "With apologies,",
              "{{sender_name}}, {{company_name}}",
            ],
          },
        },
        { p: "Errors with money call for extra precision. Customers want to know the exact amount, when it will be back and whether they have to do anything. Put those three facts in the opening lines and leave the explanation until afterward." },
        {
          email: {
            name: "A billing error",
            subject: "We charged you twice on {{charge_date}}. Your refund is on its way",
            text: [
              "Hi {{first_name}},",
              "On {{charge_date}} we took {{amount}} from your card two times for the same subscription. That was our error, and I apologize.",
              "We refunded the second payment of {{amount}} this morning. Banks usually need {{refund_days}} working days to show it, and you don’t need to contact us or your bank for it to arrive.",
              "The cause was a fault in our billing system that repeated some payments after a slow connection. We’ve corrected it and checked every charge made that day.",
              "If the extra payment led to a bank fee, send us a copy of the statement and we’ll cover that cost as well.",
              "Your subscription isn’t affected, and your next payment is due on {{next_payment_date}} as usual.",
              "Sincerely,",
              "{{sender_name}}, Billing at {{company_name}}",
            ],
          },
        },
        { p: "An outage affects many people at once, and they’ll have different levels of technical knowledge. Write for someone who only knows that the service stopped working, and link to a detailed report for those who want one." },
        {
          email: {
            name: "A service outage",
            subject: "What happened to {{product_name}} on {{outage_date}}",
            text: [
              "Hello {{first_name}},",
              "{{product_name}} was unavailable on {{outage_date}} between {{start_time}} and {{end_time}} ({{time_zone}}). You couldn’t sign in during that time, and scheduled reports weren’t sent. We’re sorry for the disruption to your working day.",
              "The service is fully back. All of your data is safe, and the reports that were held up went out by {{reports_sent_time}}.",
              "A change to our database slowed it down until it stopped responding. We didn’t notice for {{detection_minutes}} minutes, which is longer than it should have taken.",
              "Since then, we’ve reversed the change and added an alert that will tell us within two minutes. We’ll also release updates of this kind outside business hours from now on.",
              "We’re adding a credit of {{credit_amount}} to your next invoice. You don’t have to request it.",
              "The full report is at {{report_link}}, and replies to this email reach our support team.",
              "{{sender_name}}, {{job_title}} at {{company_name}}",
            ],
          },
        },
        { p: "The fourth case is a mistake in an email campaign, such as a wrong price or a message sent to the wrong group. Before you send a correction, ask whether readers need one. A typing error rarely justifies another email, but a wrong date, a broken discount code or an offer that people may act on usually does." },
        {
          email: {
            name: "A correction to a campaign",
            subject: "Correction: the workshop is on Thursday 10 June",
            text: [
              "Hi {{first_name}},",
              "This morning’s email gave the wrong day for our glazing workshop. It takes place on Thursday 10 June at 6 pm. We wrote Tuesday, and we’re sorry for the confusion.",
              "If you already booked, your place is reserved for Thursday. Should that day not work for you, reply by {{refund_deadline}} and we’ll refund your ticket.",
              "If you haven’t booked yet, the correct details are here: {{workshop_link}}.",
              "Thank you to the readers who wrote in to point it out.",
              "{{sender_name}}, {{studio_name}}",
            ],
          },
        },
      ],
    },
    {
      id: "what-to-offer",
      title: "Decide what to offer in return",
      blocks: [
        { p: "Start by putting the customer back where they would have been without the mistake. That means refunding the amount that was wrongly charged, replacing the broken item or completing the late work. Anything beyond that is a gesture, and it can’t make up for a problem that’s still open." },
        { p: "The size of a gesture should reflect the harm. Free shipping can be suitable for a delay of a few days, while a customer who lost a day’s work deserves a credit that relates to what they pay you. Suppose a client pays $300 for a 30-day month and couldn’t work for one day. The strict share is $10, and many companies would round that up, because the effect on the client was larger than the lost day." },
        { p: "A discount code for a future purchase is best avoided when the customer is still upset. It asks them to spend more in order to receive their compensation, and it can read as an advertisement. A refund or credit that arrives without any effort is easier to appreciate." },
      ],
    },
    {
      id: "who-sends-it",
      title: "Choose the sender, the audience and the timing",
      blocks: [
        {
          list: [
            "**Sender.** A real name works well for any apology. For a serious problem that affects many customers, a founder or department head shows that the matter has been taken up at the right level.",
            "**Audience.** Write only to those who were affected. If you can’t tell exactly who they are, say in the first paragraph how a reader can check.",
            "**Reply address.** People will answer, and some of them will be angry. Use an address that is read, and let your colleagues know when the email goes out so they can be ready.",
            "**Timing.** Aim for the same day for payment and delivery errors. For an outage, send updates while it lasts and the full explanation once you’re sure of the cause.",
          ],
        },
        { p: "Some problems need advice before you write. If personal data may have been exposed, or someone could have been hurt by a product, the law may set deadlines and tell you what a notice has to contain. Speak with a lawyer first, and don’t rely on a general guide such as this one, which isn’t legal advice." },
      ],
    },
    {
      id: "after",
      title: "Follow through after the apology",
      blocks: [
        { p: "An apology includes promises, and customers will notice whether they’re kept. Make a list of what the email said you would do, give each item an owner and a date, and check it a week later. If a refund is delayed, let the customer know before they have to ask." },
        { p: "Answer replies individually where the number allows. An upset customer who gets a personal answer often becomes calmer, whereas a second standard message can undo the good of the first. If hundreds of replies arrive, group them by question and prepare an accurate answer for each group, with room to adjust it." },
        { p: "Finally, record the cause. If you’ve had to apologize for the same fault twice in a year, better wording won’t help, and the time is better spent on the process behind it." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending an apology with AgentSendly",
      blocks: [
        { p: "For an apology to a group, you can save the affected people as a list or a [segment](/features/segments) and send them a [campaign](/features/campaigns), which needs a paid plan. If you notice an error while a campaign is still going out, you can pause it and stop the emails that haven’t left yet." },
        { p: "Campaigns skip anyone who has unsubscribed. When every affected customer has to know, for instance about a wrong charge, send the message from your app as a [transactional email](/features/transactional-email) and keep offers out of it. With the [Inbox](/features/inbox) turned on, your team can share the replies and see which ones are still waiting." },
      ],
    },
  ],
  faq: [
    ["How do you apologize professionally to a customer?", "Say what went wrong and that you’re sorry for it, take responsibility, and explain how you’re fixing it. Mention the effect on the customer in concrete terms. Then tell them what happens next and how to reach a person."],
    ["Should I apologize if it wasn’t our fault?", "You can express regret about the situation and still be accurate about the cause. If a courier lost a parcel, the customer bought from you, so it’s fair to say “I’m sorry your order hasn’t arrived” and to arrange a replacement. Avoid blaming a partner by name, since it doesn’t help the customer."],
    ["How long should an apology email be?", "Between 80 and 200 words is enough for most cases. A serious outage may need more, but a detailed report can go on a separate page. If the remedy isn’t visible in the first half, shorten the explanation."],
    ["Does an apology email admit legal responsibility?", "It can matter in some situations and countries, particularly when there’s injury, a large loss or a contract dispute. For everyday problems such as a late parcel, businesses apologize all the time. When the stakes are high, ask a lawyer to review the text before it’s sent."],
  ],
  close: [
    "It’s worth preparing for this before you need it. Pick the two problems most likely to happen in your business, adapt a sample for each, and note who is allowed to approve refunds and send the message.",
    "Then, on a difficult day, you can give your attention to the customer, who will remember how fairly they were treated.",
  ],
  related: ["order-confirmation-email-template", "shared-inbox-best-practices", "no-reply-email-address"],
});
