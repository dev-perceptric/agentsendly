import { guide } from "../types.ts";

export const post = guide({
  slug: "transactional-vs-marketing-email",
  keyword: "transactional vs marketing email",
  title: "Transactional vs marketing email: how to split them",
  description: "Tell transactional vs marketing email apart with clear examples, then separate their addresses, opt-outs and sending so receipts keep arriving.",
  intro: [
    "A transactional email goes to one person because of something they did, such as a receipt after a purchase. A marketing email goes out because you have something to tell or sell. The difference sounds small, but it decides whether you need permission, whether you need an unsubscribe link, and how the message should be sent.",
    "This guide gives you a way to sort every email your business sends, including the ones that seem to be a bit of both. After that, you’ll find a step-by-step plan for keeping the two apart, so that a weak week for the newsletter doesn’t hold up a customer’s password reset.",
  ],
  sections: [
    {
      id: "the-two-kinds",
      title: "How the two kinds differ",
      blocks: [
        { p: "The clearest question to ask is what would happen if the email never arrived. When a receipt or sign-in code is missing, the customer notices and contacts you. When a promotion is missing, the reader carries on with their day. That tells you who the email is mainly for." },
        {
          table: {
            head: ["", "Transactional", "Marketing"],
            rows: [
              ["What starts it", "An action or change in one person’s account", "Your calendar or a campaign goal"],
              ["Who receives it", "One person at a time", "A list, a segment or an automated series"],
              ["Permission", "Usually part of providing the service", "Consent in many countries, and wise everywhere"],
              ["Unsubscribe link", "Usually not needed", "Needed"],
              ["Speed", "Seconds matter", "An hour’s delay is rarely a problem"],
              ["Typical examples", "Receipt, code, shipping notice, security alert", "Newsletter, offer, product news, win-back email"],
            ],
          },
        },
        { p: "Whether a message is sent automatically has no bearing on this. A welcome series that introduces your best products is marketing even though a system sends it, and a personal note from your support team about an order is transactional even though a human wrote it." },
      ],
    },
    {
      id: "sort-the-hard-ones",
      title: "How to sort the ones in between",
      blocks: [
        { p: "Most emails are easy to place, and a few will lead to a discussion. For those, look at the main purpose as the reader would see it. In the United States, the [CAN-SPAM guide from the FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) uses a similar idea, the primary purpose of the message. Other countries draw the line differently, and what follows is general guidance and no replacement for legal advice." },
        {
          table: {
            head: ["Email", "Where it belongs", "The reason"],
            rows: [
              ["“Your trial ends in 3 days”", "Transactional, if it states the date and what happens next", "The person needs it to make a decision about their account"],
              ["“Your trial ends soon, get 20% off”", "Marketing", "The offer has become the main point"],
              ["“How was your order?”", "Treat it as marketing", "It serves you more than the customer, and many people don’t want it"],
              ["Price change for current customers", "Transactional", "It affects what they pay"],
              ["New feature announcement", "Marketing", "Nobody’s account depends on it"],
              ["Items left in a cart", "Marketing", "No purchase took place"],
              ["Weekly activity summary", "Treat it as marketing", "It’s optional, so people need a way to stop it"],
            ],
          },
        },
        { p: "When you can’t agree, choose marketing. An unsubscribe link on a message that didn’t strictly need one does little harm. Sending promotions to people who opted out, under the label of a service message, can break the law and will cost you trust." },
      ],
    },
    {
      id: "mixed-emails",
      title: "How to handle an email that does both jobs",
      blocks: [
        { p: "It’s tempting to use a receipt to promote something, because nearly everyone opens it. A modest addition is often acceptable, provided that the receipt stays the clear purpose. The two samples below show where that balance lies. They’re from an imaginary ceramics shop." },
        { p: "In the first, the customer can find the order number and total immediately, and the one extra line helps them use what they bought. This would normally still be seen as a transactional email." },
        {
          email: {
            name: "A receipt that stays a receipt",
            subject: "Your receipt for order {{order_number}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for your order. We’ve received your payment of {{total}}, and your two stoneware bowls will leave our workshop on {{ship_date}}.",
              "You can see the full receipt and follow the parcel here: {{order_url}}",
              "Stoneware lasts longest when it warms up slowly, so please avoid pouring boiling water into a cold bowl. Our care page has a few more tips: {{care_url}}",
              "If anything looks wrong, answer this email and we’ll sort it out.",
              "Clara at Kiln & Clay",
            ],
          },
        },
        { p: "Compare it with a version that has a subject such as “Thanks! Now take 25% off our autumn range”, three product pictures, and the order number at the bottom. That’s a promotion attached to a receipt. A better plan is to send the offer as its own email, a week or so later, to customers who have agreed to hear from you:" },
        {
          email: {
            name: "The offer, sent separately as marketing",
            subject: "Plates to match your stoneware bowls",
            text: [
              "Hi {{first_name}},",
              "Last month you chose our stoneware bowls. The matching side plates have now come out of the kiln, in the same oat and slate glazes.",
              "Until {{end_date}}, newsletter readers can order a set of four for {{offer_price}}: {{plates_url}}",
              "Clara at Kiln & Clay",
              "You’re receiving this because you signed up for our newsletter. You can unsubscribe here: {{unsubscribe_url}}",
              "{{postal_address}}",
            ],
          },
        },
        { p: "Each email now has one job. The receipt will be easy to find in six months, and the offer reaches only people who want it, with a clear way to leave." },
      ],
    },
    {
      id: "split-them",
      title: "How to split them, step by step",
      blocks: [
        { p: "Separation protects the emails that people depend on. Mailbox providers judge you by how readers react, and marketing always attracts more complaints than receipts do. If both share one identity, they also share the consequences." },
        {
          steps: [
            "**List every email you send.** Include your shop, billing system, app, newsletter tool and calendar. For each, write down what starts it, who gets it and which address it comes from.",
            "**Label each one** as transactional or marketing, with the tables above. Record the decision, so that a new colleague doesn’t have to repeat the discussion.",
            "**Give each kind its own From address.** For example, use `receipts@mail.example.com` for one and `clara@news.example.com` for the other. Readers learn what to expect, and they can filter one without losing the other.",
            "**Use separate subdomains if you send marketing regularly.** Each builds its own reputation. The guide to [setting up an email subdomain](/blog/email-subdomain) shows the records.",
            "**Separate the sending itself.** Use a different stream, key or service for each, so a campaign to 80,000 people can’t fill the queue in front of a sign-in code.",
            "**Move one type at a time.** Begin with a low-risk email, watch it for a few days, and continue with the next.",
          ],
        },
        { p: "If you’re small, the first three steps may be all you need for now. A shop with 200 orders a month and an occasional newsletter won’t notice much difference from a second subdomain, while clear labels and addresses help from the first day." },
      ],
    },
    {
      id: "opt-outs",
      title: "Keep opt-outs from blocking the wrong emails",
      blocks: [
        { p: "This is where many setups go wrong. A customer unsubscribes from the newsletter, the system adds their address to a single “do not send” list, and next month their receipt never arrives. The reverse also happens, when the shop system doesn’t know about the opt-out and continues to send offers." },
        {
          table: {
            head: ["What happened", "Marketing email", "Transactional email"],
            rows: [
              ["The person unsubscribed", "Stop", "Continue"],
              ["The address doesn’t exist", "Stop", "Stop, and ask for a new address in your app"],
              ["They reported a newsletter as spam", "Stop", "Continue with essential messages, if your service allows it"],
              ["They reported a receipt as spam", "Stop", "Find out why, and contact them another way if it’s important"],
              ["They closed their account", "Stop", "Only what’s still required, such as a final invoice"],
            ],
          },
        },
        { p: "Store the marketing choice as its own field with the date, and have every system that sends marketing read it from the same place. If you use two email services, copy the opt-outs between them automatically, since a manual export is easily forgotten in a busy week." },
      ],
    },
    {
      id: "what-to-measure",
      title: "Measure each kind by its own purpose",
      blocks: [
        { p: "Once the two are apart, you can judge each one fairly. Combined figures are misleading, because a large campaign hides whatever is happening to a few hundred receipts." },
        {
          list: [
            "**For transactional email,** watch how many are delivered, how long they take, and how many bounce. If 1,200 receipts went out yesterday and 1,176 arrived, that’s 98%, and the 24 that didn’t each belong to a customer who may need help.",
            "**For marketing email,** watch clicks, replies, sales, unsubscribes and spam reports. Delivery still matters here, but the main question is whether people found the message worth their time.",
          ],
        },
        { p: "Set up alerts for the transactional side. A sudden drop in delivered sign-in codes needs attention within minutes, and you’d like to know before your customers tell you. Marketing results can wait for a weekly review." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Running both in AgentSendly",
      blocks: [
        { p: "AgentSendly treats the two separately. Your app sends [transactional email](/features/transactional-email) through the API or SMTP on every plan, and newsletters go out as campaigns, which need a paid plan and always include an unsubscribe link. Campaigns wait behind the emails your app sends. If one performs badly enough to be paused, only campaigns stop." },
        { p: "You can add a subdomain for each kind, since a workspace takes up to 20 sending domains, and you can limit an API key to one of them. If you’d prefer two specialized services, that’s a reasonable choice as well, as long as you keep the opt-outs in step. The comparison of [transactional email services](/blog/best-transactional-email-services) may help you choose the first." },
      ],
    },
  ],
  faq: [
    ["Does a transactional email need an unsubscribe link?", "Usually not, as long as the message really is about a transaction or the person’s account. An optional message, such as a weekly summary, should have one even if it’s sent by your app. Rules depend on the country, so check those that apply to your customers."],
    ["Is a welcome email transactional or marketing?", "It depends on the content. An email that confirms the account and explains how to sign in is transactional. One that presents your products or starts a series of tips is marketing, so send it to people who agreed to receive it and give them a way to leave."],
    ["Can I use the same email service for both?", "Yes, if it keeps the two apart with separate streams, domains or limits. Ask what happens to your receipts when a campaign gets too many complaints. If the answer is that all sending stops, consider a second service for one of them."],
    ["Can I email customers who only bought something?", "You can send what the purchase requires, such as a receipt and delivery updates. For marketing, many countries ask for consent, and some allow limited exceptions for existing customers. When you’re unsure, add an unticked box at checkout and write to the people who tick it."],
  ],
  close: [
    "You can start with a simple spreadsheet that has a row for each email and columns for its trigger, address and label. It usually takes an hour, and it tends to show one or two messages that have been in the wrong group for years.",
    "When each email has a clear purpose and its own route, customers get what they need on time, and your news reaches the people who look forward to it.",
  ],
  related: ["email-subdomain", "best-transactional-email-services", "list-unsubscribe-header"],
});
