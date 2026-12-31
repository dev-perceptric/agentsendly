import { guide } from "../types.ts";

export const post = guide({
  slug: "order-confirmation-email-template",
  keyword: "order confirmation email template",
  title: "Order confirmation email template: how to write yours",
  description: "Four order confirmation email templates for shipped, digital, delayed and pickup orders, with the details that spare buyers from writing to your support team.",
  intro: [
    "After someone pays, they look for proof that the order went through. The confirmation email is that proof, and buyers often return to it later to check a size, find an address or see when the parcel should arrive. If it answers those questions well, fewer people need to write to you while they wait.",
    "Here you’ll learn what to put in the email and in which order, and you’ll get four complete samples to adapt: a shipped order, a download, an item that will take longer, and a pickup. The later sections explain when to send it and how to deal with changes, missing emails and duplicates.",
  ],
  sections: [
    {
      id: "questions-buyers-have",
      title: "Start from the questions buyers have",
      blocks: [
        { p: "A useful way to plan this email is to list what a customer might ask in the days after buying, and then to answer each question in the message. The table shows the common ones for a small online shop, with an example of how the answer might look." },
        {
          table: {
            head: ["What the buyer wonders", "What to show", "Example"],
            rows: [
              ["Did my order go through?", "A clear first line and the order number", "We have your order, number 58213"],
              ["Did I pick the right things?", "Items with size, color and quantity", "Linen shirt, blue, medium, 1"],
              ["What did I pay?", "Subtotal, shipping, tax, discount and total", "Total: $74.50, paid with Visa ending 4417"],
              ["When will it come?", "A date range the shop can keep", "Arrives 9 to 12 June"],
              ["Where is it going?", "The full delivery address", "14 Mill Lane, Apt 3, Portland"],
              ["Can I still change it?", "The deadline and how to ask", "Reply before 3 pm today"],
            ],
          },
        },
        { p: "Put the first and fourth answers near the top, because those are the ones people open the email for. The payment details can sit lower down, where someone who needs them for an expense report will still find them." },
        { p: "Give a delivery estimate as dates if you can. “Three to five business days” leaves the buyer to guess when the counting starts and whether Saturday is included, whereas “9 to 12 June” can be written on a calendar." },
      ],
    },
    {
      id: "layout",
      title: "Arrange the email so it’s easy to scan",
      blocks: [
        { p: "Most people will read the message on a phone, so a single column works best. Begin with one sentence that confirms the order, followed by the order number and the delivery dates. After that come the items, the costs and the address, and finally the ways to get help." },
        { p: "Small product pictures make it easier to spot a wrong color, but the email must still make sense without them, since some mail apps hide images until the reader allows them. Write the name, variant and quantity as text beside each picture. The guide to [email image size](/blog/email-image-size) explains how to keep those pictures sharp and light." },
        { p: "For the subject line, include your shop’s name and the order number. “Your Fern & Clay order 58213 is confirmed” can be found months later by searching for either one. If your sender name already shows the shop, you can use the space for the arrival date." },
      ],
    },
    {
      id: "templates",
      title: "Order confirmation email templates to copy",
      blocks: [
        { p: "Use this first version for physical goods that are in stock. The change deadline is included because the hour after an order is when people notice a wrong size or an old address, and an early message is far easier to act on than a return." },
        {
          email: {
            name: "An order that will be shipped",
            subject: "Your {{shop_name}} order {{order_number}} is confirmed",
            text: [
              "Hi {{first_name}},",
              "Thank you for your order. We’ve received your payment and will start packing soon.",
              "Order number: {{order_number}}",
              "Estimated arrival: {{delivery_from}} to {{delivery_to}}",
              "What you ordered: {{item_list}}",
              "Subtotal {{subtotal}}, shipping {{shipping}}, tax {{tax}}. Total paid: {{total}} with {{payment_method}}.",
              "Delivering to: {{delivery_address}}",
              "Need to change something? Reply to this email before {{change_deadline}} and we’ll do our best to update the order before it leaves us.",
              "We’ll write again with a tracking link when your parcel is on its way. Until then, you can view the order here: {{order_link}}.",
              "Warm regards,",
              "Everyone at {{shop_name}}",
            ],
          },
        },
        { p: "A digital purchase is different, because the email is also the delivery. Place the download link above everything else, and explain how long it works and how to get help with the file." },
        {
          email: {
            name: "A download or online course",
            subject: "Your download is ready: {{product_name}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for buying {{product_name}}. You can download it here: {{download_link}}",
              "The file is a {{file_type}} of about {{file_size}}. Your link stays active until {{link_expiry}}, and you can download the file up to {{download_limit}} times, so it’s a good idea to keep a copy on your computer.",
              "Your license covers {{license_summary}}. The full terms are in the folder with the files.",
              "Order {{order_number}}, {{total}} paid on {{order_date}}. Your receipt is at {{receipt_link}}.",
              "If the file won’t open, reply with the name of your device and the program you’re using, and we’ll help you get it working.",
              "Enjoy it,",
              "{{sender_name}} at {{shop_name}}",
            ],
          },
        },
        { p: "Made-to-order goods, pre-orders and items out of stock need a more careful message. The buyer may have missed the notice on the product page, so state the waiting time early and mention the choices they have." },
        {
          email: {
            name: "An item that takes longer",
            subject: "Order {{order_number}} confirmed, expected to ship on {{ship_date}}",
            text: [
              "Hello {{first_name}},",
              "Thank you for ordering {{product_name}}. Each one is made after it’s ordered, so yours is expected to leave our workshop on {{ship_date}}.",
              "Here is what will happen: we’ll cut and finish your piece over the next {{production_weeks}} weeks, send you an update around {{update_date}}, and share a tracking link on the day it ships.",
              "You paid {{total}} for order {{order_number}}, and it will go to {{delivery_address}}. If you’re planning to move before then, send us the new address whenever you know it.",
              "If the wait is longer than you had in mind, you can cancel for a full refund until {{cancel_deadline}}. Replying to this email is enough.",
              "We’re looking forward to making it for you.",
              "{{maker_name}}, {{shop_name}}",
            ],
          },
        },
        { p: "Promise an update only if you’ll send one. An email halfway through the wait, even one that says everything is on schedule, reassures people who paid weeks ago and have heard nothing since." },
        { p: "For a pickup order, the customer’s main risk is traveling to the shop too early. This version therefore makes a clear distinction between an order that has been received and one that is ready." },
        {
          email: {
            name: "An order to collect in the shop",
            subject: "We have your order {{order_number}}. Please wait for our pickup email",
            text: [
              "Hi {{first_name}},",
              "Your order is confirmed, and we’re putting it together at our {{store_name}} shop.",
              "It isn’t ready to collect yet. We’ll email you as soon as it is, which is usually by {{ready_estimate}}.",
              "When you come in, please bring order number {{order_number}} and a photo ID. If someone else is collecting it for you, they can show a copy of this email.",
              "Shop address: {{store_address}}",
              "Opening hours: {{store_hours}}",
              "We’ll keep the order for {{hold_days}} days after it’s ready. If you need more time, call us on {{store_phone}} and we’ll set it aside for longer.",
              "See you soon,",
              "The {{store_name}} team",
            ],
          },
        },
      ],
    },
    {
      id: "timing",
      title: "Send it promptly, and only once",
      blocks: [
        { p: "The confirmation should leave within a minute or so of the payment. When it takes longer, some buyers assume that something failed and order a second time, which creates a refund for you and a worry for them." },
        { p: "Trigger the email when your payment provider reports that the payment succeeded. If you send it as soon as the button is pressed, you may confirm an order whose card is declined a moment later. For payment methods that take days to clear, send a message that says the order is received and the payment is pending." },
        { p: "Payment notices can also arrive twice, because providers repeat them when they aren’t sure the first one got through. To avoid two confirmations, tie each email to the order number so that a repeat is recognized. The guide on [using an idempotency key](/blog/idempotency-key) shows how this is done in code." },
      ],
    },
    {
      id: "extras",
      title: "Decide what else belongs in the email",
      blocks: [
        { p: "A confirmation gets a lot of attention, so it’s tempting to add discounts and product suggestions. A small amount can be helpful, for example care instructions for the item or a link to a sizing page. Large offers push the order details down the screen, and in some countries they can turn a service message into marketing, with its own rules on consent and unsubscribing." },
        {
          list: [
            "**Worth adding:** how to look after the product, your return period, a way to reach a person.",
            "**Fine in moderation:** one line about an accessory that the item needs in order to work, such as a battery.",
            "**Better in a later email:** discount codes, requests for a review and invitations to follow you elsewhere.",
          ],
        },
        { p: "Depending on where you sell, the law may ask you to confirm certain facts in writing after an online purchase, including cancellation rights. This guide isn’t legal advice, so check the consumer rules for the countries you ship to before you settle on your final wording." },
      ],
    },
    {
      id: "when-it-goes-wrong",
      title: "Handle changes and missing confirmations",
      blocks: [
        { p: "When a customer changes an order, send a new confirmation that shows the full updated order and says at the top what is different. A message that only lists the change leaves them with two emails to compare. “We’ve replaced the medium shirt with a large. Here is your order as it stands now” makes the newest version easy to trust." },
        { p: "If a buyer says the email never came, check the address on the order for typing errors first, then look at the sending log to see whether it was delivered. You can resend it once the address is right. It also helps to show the same details on the page after checkout, so there’s a second place to find them." },
        { p: "Should you find that you can’t fulfill an order you’ve confirmed, write as soon as you know. Give the reason briefly, state when the refund will arrive, and offer an alternative only if it’s a close match. The guide to writing an [apology email to a customer](/blog/apology-email-to-customer) has wording for that situation." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending order confirmations with AgentSendly",
      blocks: [
        { p: "In AgentSendly, the confirmation is a [transactional email](/features/transactional-email) that your shop’s code requests after a payment. You design it once with fields for the order details, and the app fills them in for each buyer. Use the order number as the idempotency key, and a repeated request within 24 hours returns the first answer without sending a second email." },
        { p: "Someone in customer support can look up an address in Logs to see whether the message arrived. AgentSendly doesn’t take payments or connect to parcel carriers, so your shop system supplies that information. For stores on a hosted platform, the comparison of [order confirmation email software](/blog/order-confirmation-email-software) may show an easier route." },
      ],
    },
  ],
  faq: [
    ["What is the difference between an order confirmation and a receipt?", "A confirmation tells the buyer that the shop has the order and explains what will happen next. A receipt is a record of the payment. Many shops combine the two, which works well as long as the total, tax and payment method are easy to find."],
    ["Should I send a separate shipping email?", "Yes, if you send physical goods. The tracking number usually doesn’t exist when the order is placed, and buyers want to know when the parcel leaves. Keep that second email short, with the tracking link and the expected date at the top."],
    ["Can customers opt out of order confirmations?", "These emails are normally treated as service messages, so they don’t need an unsubscribe link when they contain only order details. A person who has left your newsletter should still receive them. Rules differ between countries, so confirm the position where you sell."],
    ["Can I use a no-reply address for confirmations?", "It’s possible, but buyers often answer this email to correct an address or a size. If the reply goes nowhere, you’ll find out about the mistake after the parcel has left. An address that someone reads during working hours is a better choice."],
  ],
  close: [
    "As a next step, place a small test order in your own shop and read the confirmation on your phone. Note each question from the first table that it leaves open, and add the missing answers one at a time.",
    "Your customers have already decided to trust you with their money, and a clear confirmation shows them that the order is being looked after.",
  ],
  related: ["order-confirmation-email-software", "shipping-notification-email-software", "review-request-email"],
});
