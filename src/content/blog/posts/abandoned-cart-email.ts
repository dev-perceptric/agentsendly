import { guide } from "../types.ts";

export const post = guide({
  slug: "abandoned-cart-email",
  keyword: "abandoned cart email",
  title: "How to write an abandoned cart email that helps shoppers",
  description: "Learn when to send an abandoned cart email, what to put in it, and when a discount makes sense. With four samples, a timing table and a worked example.",
  intro: [
    "Most online shopping carts are left behind. The Baymard Institute puts the average at [70.22% across 50 studies](https://baymard.com/lists/cart-abandonment-rate), so an unfinished order is a normal part of running a shop. Some of those visitors were only comparing prices, while others meant to buy and were interrupted, or had a question that nobody answered.",
    "An abandoned cart email is for that second group. This guide shows you how to decide who should receive one, when to send it, and how to write it so that it removes an obstacle for the shopper. It includes four complete samples and an honest way to calculate what the emails earn.",
  ],
  sections: [
    {
      id: "why-people-leave",
      title: "Consider why shoppers leave",
      blocks: [
        { p: "A reminder on its own helps only the people who forgot. For everyone else, the email has to deal with whatever stopped them, so it’s worth knowing your own shop’s reasons. Go through your checkout on a phone, as a new customer would, and note each point where you’d hesitate." },
        {
          table: {
            head: ["What stopped them", "How you might notice", "What the email can offer"],
            rows: [
              ["They were interrupted", "They left in the middle of a form", "A link that brings back the cart as it was"],
              ["Shipping cost more than expected", "They left when the total appeared", "The full cost, and how to reduce it"],
              ["They weren’t sure about size or fit", "They returned to the product page several times", "A size guide, and your return policy"],
              ["Their payment failed", "The checkout recorded an error", "Another way to pay"],
              ["They were only looking", "They stayed for a minute or less", "Probably nothing, so consider leaving them out"],
            ],
          },
        },
        { p: "Some of these are better solved on the website than by email. If many people leave when they see the shipping cost, showing it on the product page will help every visitor, including the majority who never gave you an address." },
      ],
    },
    {
      id: "who-to-email",
      title: "Decide who should receive one",
      blocks: [
        { p: "You can only write to people whose address you have, and in many places you also need the right to use it for this purpose. Cart reminders are widely treated as marketing, so the rules on consent and opt-outs apply. Those rules differ between countries, and this isn’t legal advice. A sound approach is to ask at checkout, with a short line that says you may send a reminder about an unfinished order." },
        { p: "After that, narrow the group a little further. These exclusions prevent most of the awkward cases:" },
        {
          list: [
            "People who completed the order, including on another device or by phone.",
            "People who unsubscribed from your marketing.",
            "Carts in which everything has sold out since.",
            "Anyone who had a cart reminder in the past week or two.",
            "Carts with items that a shopper might not want shown in an email, such as health products. If you do write, leave the product names out.",
          ],
        },
        { p: "That last point is easy to miss. Many people share a computer or read email with someone beside them, and a surprise gift can be spoiled by a large product photo." },
      ],
    },
    {
      id: "timing",
      title: "Set the timing and the number of emails",
      blocks: [
        { p: "Two emails are enough for most shops, and three is a sensible maximum. The first should arrive while the shopper still remembers the visit, though not so quickly that it feels as if they’re being watched. An hour or two after the last activity is a common starting point. A longer delay suits expensive items, since people like to think about those overnight." },
        {
          table: {
            head: ["Type of purchase", "First email", "Second email", "Third email"],
            rows: [
              ["Everyday items under $50", "1 to 2 hours", "1 day", "Usually unnecessary"],
              ["Clothing and gifts", "2 to 4 hours", "1 to 2 days", "Day 4, if you have something new to say"],
              ["Furniture and other large purchases", "1 day", "3 days", "Day 8, with an offer to talk"],
            ],
          },
        },
        { p: "Your own data should have the final word. Look at how long buyers normally take between adding an item and paying. If most people who come back by themselves do so within three hours, waiting four hours for the first email will avoid reminding people who were about to return anyway." },
      ],
    },
    {
      id: "cart-samples",
      title: "Four abandoned cart emails to adapt",
      blocks: [
        { p: "The samples are for Oakhurst Lane, a fictional shop that sells bedding and towels. The first is a plain reminder that restores the cart. It gives the full cost with shipping included, because an unclear total is a frequent reason to put off a decision." },
        {
          email: {
            name: "First email: a simple reminder",
            subject: "Your cart at Oakhurst Lane is saved",
            text: [
              "Hi {{first_name}},",
              "You left something in your cart earlier today, and we’ve saved it for you:",
              "{{item_name}}, {{item_options}}: {{item_price}}",
              "Shipping to {{country}}: {{shipping_cost}}. Total: {{cart_total}}.",
              "[Return to your cart]",
              "You can send anything back within 60 days, even after you’ve washed it. If you have a question about the fabric or the size, reply here and one of us will answer.",
              "Oakhurst Lane",
            ],
          },
        },
        { p: "The second one answers the question that shoppers ask most often about this kind of product. For bedding, it’s the size. In your shop it could be the material, the assembly or whether a part fits a certain model. Your support inbox will tell you." },
        {
          email: {
            name: "Second email: answer the likely question",
            subject: "Which duvet size is right for your bed?",
            text: [
              "Hi {{first_name}},",
              "The {{item_name}} is still in your cart. If you’re deciding on a size, this may help.",
              "For a bed that’s 150 cm wide, most customers choose a 220 cm duvet, which hangs about 35 cm over each side. If two of you share it and one tends to pull the covers, the 240 cm size is more comfortable.",
              "[See the size guide with drawings]",
              "[Return to your cart]",
              "If it turns out to be the wrong size, we’ll exchange it and pay for the shipping both ways.",
              "Oakhurst Lane",
            ],
          },
        },
        { p: "The third sample is for a payment that failed. These shoppers had already decided to buy, so the message is closer to customer service. Make it clear that they haven’t been charged, because this is what they’ll be wondering about." },
        {
          email: {
            name: "When the payment didn’t work",
            subject: "Your order wasn’t completed, and you weren’t charged",
            text: [
              "Hi {{first_name}},",
              "Your payment for {{cart_total}} didn’t go through, so we haven’t placed the order. Nothing has been taken from your account by us. If your bank shows a pending amount, it should disappear by itself within a few days.",
              "Your cart is saved, and you can try again with the same card or a different way to pay:",
              "[Go back to checkout]",
              "If it fails again, reply with the time you tried and the message you saw. Please leave out your card number. We’ll find out what happened.",
              "Oakhurst Lane",
            ],
          },
        },
        { p: "The last one suits larger purchases. It offers a conversation, and it closes the matter so the shopper knows that no more reminders will follow." },
        {
          email: {
            name: "Last email for a larger purchase",
            subject: "Can we help you choose a mattress?",
            text: [
              "Hi {{first_name}},",
              "You were looking at the {{item_name}} last week. A mattress is a big decision, so I wanted to offer some help before we clear your cart on {{cart_end_date}}.",
              "If you tell me how you sleep and what you have now, I can say whether this model is a good match or if another would be better. You can reply here or [book a 15-minute call].",
              "We won’t send more reminders about this cart. If you’ve found something elsewhere, I hope you sleep well on it.",
              "Hanne, Oakhurst Lane",
            ],
          },
        },
      ],
    },
    {
      id: "discounts",
      title: "Think carefully before offering a discount",
      blocks: [
        { p: "A discount in the first email is tempting, because it often produces quick sales. It also has a cost that’s harder to see. Regular customers soon learn that leaving a cart earns them 10% off, and you give money away to people who would have returned without it." },
        { p: "Try the sequence without a discount first and record the results for a month. If you’d still like to use one, keep it for the last email and for first-time customers, and limit it to one use per person. Free shipping is worth considering as well, since it addresses a common reason for leaving." },
        { p: "Be truthful about time and stock too. “Only 2 left” is helpful when it’s correct, but an invented countdown can cost you the trust of a customer who comes back a day later and finds the same offer." },
      ],
    },
    {
      id: "what-they-earn",
      title: "Calculate what the emails really earn",
      blocks: [
        { p: "Many reports count every order placed after a cart email as a success. Some of those shoppers would have returned without it, so the figure is too high. To find the true effect, hold the email back from a random group and compare." },
        { p: "Suppose 1,000 people leave a cart in a month. You send the emails to 800 of them, and 96 complete their order, which is 12%. Of the 200 who got nothing, 14 come back by themselves, or 7%. The emails are therefore responsible for about 5 points of the 12, or 40 orders out of 800 people. At an average order of $65, that’s about $2,600 for the month." },
        { p: "It’s wise to watch the unsubscribes and complaints from these emails too. If they’re clearly higher than in your newsletter, reduce the number of reminders or make the timing gentler. The guide to [email marketing for an online store](/blog/email-marketing-for-ecommerce) shows how cart emails fit in with your other messages." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending abandoned cart emails with AgentSendly",
      blocks: [
        { p: "In AgentSendly, your shop would send an event when a cart has been left, with the item, the total and the link as its data. An [automation](/features/automations) then waits as long as you choose and sends the emails. When your shop reports the order, that event takes the person out of the sequence. You can let shoppers in again after a set number of days, and you’ll need a paid plan to go live." },
        { p: "Send the event only for shoppers who agreed to hear from you, because a new person is added to your contacts. The setup also needs someone who can add those two events to your shop’s code. If that isn’t an option, a service with a ready connection to your shop system may be easier, and the comparison of [email services for online stores](/blog/email-service-for-ecommerce-stores) is a good place to look for one." },
      ],
    },
  ],
  faq: [
    ["When should I send the first abandoned cart email?", "One to four hours after the shopper’s last activity is a good starting range for most products. For expensive items, the next day is often better. Test one change at a time, and give each version a few weeks so that weekends and paydays even out."],
    ["Are abandoned cart emails legal?", "They’re allowed in many places, but usually under the same rules as other marketing. That means you may need consent, and you should always include a way to opt out. Check the law for the countries you sell to, or ask a lawyer, because this guide can’t cover every case."],
    ["Should I show pictures of the products?", "A small picture helps people recognize what they chose, so it’s a good idea for most shops. Write the product name in text as well, because some mail apps don’t load images until the reader allows it. For private or sensitive items, leave out both the picture and the name."],
    ["What if the price has changed since the shopper left?", "Show the current price and make sure it matches the one at checkout. If it has gone up, you could honor the old price for a day or two, which is a kind gesture and usually costs little. A different price after the click is likely to end the sale."],
  ],
  close: [
    "Start with a single reminder that restores the cart and shows the full cost. Let it run for a month, read the replies, and use what people ask to write the second email.",
    "Shoppers notice when a shop tries to help them decide, and they’ll remember it the next time they need something you sell.",
  ],
  related: ["email-marketing-for-ecommerce", "triggered-emails", "order-confirmation-email-template"],
});
