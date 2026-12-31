import { guide } from "../types.ts";

export const post = guide({
  slug: "review-request-email",
  keyword: "review request email",
  title: "Review request email: how to ask customers for a review",
  description: "Learn when and how to send a review request email, with four samples for shops, local services and software, and the rules that keep your reviews honest.",
  intro: [
    "Many satisfied customers would gladly leave a review, but few think of it by themselves. A short email at a suitable moment, with a link that leads directly to the right page, makes it easy for them to help. The reviews you collect this way tell new buyers what to expect and show you what to improve.",
    "Below you’ll learn how to choose the moment, whom to ask and what the message should say. You can adapt the four emails to your own business, and there’s a section on the rules that review sites set, because some common shortcuts can cost you the reviews you’ve earned.",
  ],
  sections: [
    {
      id: "timing",
      title: "Ask when the customer has something to say",
      blocks: [
        { p: "A request that comes too early reaches someone who hasn’t opened the box yet. One that comes too late asks them to remember details that have faded. The right moment is shortly after the customer has experienced the result of what they bought, and that differs from one business to another." },
        {
          table: {
            head: ["What you sell", "When to ask", "What has happened by then"],
            rows: [
              ["Clothing or homeware", "7 to 10 days after delivery", "They’ve worn it or seen it at home"],
              ["Skin care or supplements", "4 to 6 weeks after delivery", "They’ve used it long enough to judge"],
              ["A repair or cleaning visit", "The same evening or next day", "The result is in front of them"],
              ["A restaurant or hotel stay", "1 to 2 days after the visit", "They’re home, and the memory is clear"],
              ["Software", "After a goal is reached, such as a tenth project", "It has become part of their work"],
              ["A long client project", "2 to 3 weeks after it ends", "The first results are visible"],
            ],
          },
        },
        { p: "Count from the delivery date if you ship goods, because the order date tells you nothing about when the parcel arrived. If you can’t get delivery dates from your carrier, add your usual shipping time and a few extra days to be safe." },
        { p: "It’s also sensible to wait if a customer has an open question or return. An automatic request that arrives in the middle of a complaint appears careless. Hold the email until the matter is closed, and then send it as you would to anybody else." },
      ],
    },
    {
      id: "rules",
      title: "Follow the rules for honest reviews",
      blocks: [
        { p: "Review sites want ratings that reflect what customers really think, and they remove reviews that were influenced. [Google’s policy](https://support.google.com/contributionpolicy/answer/7400114) doesn’t allow a business to offer something in exchange for a review, and it doesn’t allow asking only the customers who are likely to be positive." },
        {
          list: [
            "**Ask every customer in the same way.** A survey that sends happy people to Google and unhappy ones to a private form is a selection of this kind, even though it’s often recommended.",
            "**Leave out rewards.** Discounts, gift cards and prize draws in return for a review go against Google’s rules. Other sites have their own policies, so read them before you ask there.",
            "**Request an honest review.** Avoid asking for five stars or suggesting the text, because the reader should feel free to be critical.",
            "**Keep friends and colleagues out of it.** Reviews by staff mislead buyers, and in many countries consumer law forbids fake reviews as well.",
          ],
        },
        { p: "You can invite customers to contact you with a problem, provided that everybody gets the same email with the review link in it. The samples below do this. Someone with a complaint then has both options, and the choice is theirs." },
      ],
    },
    {
      id: "write-the-email",
      title: "Write a request that takes a minute to act on",
      blocks: [
        { p: "Keep the email to one request. If it also promotes a new collection and asks people to follow you on social media, the review becomes one task among many. A message of 60 to 120 words with a single link is a good size." },
        {
          steps: [
            "**Name what they bought.** “Your oak shelf” or “the boiler repair on Monday” reminds them which experience you mean and shows that the request is meant for them.",
            "**Give a reason.** Explain whom the review helps, for example other parents who are choosing a car seat. An honest reason is more convincing than praise for the customer.",
            "**Offer a prompt.** A question such as “How does the size compare with what you expected?” gives people a place to start when they face an empty box.",
            "**Link directly to the form.** Each extra page loses some people. Test the link on a phone while you’re signed out, since that’s how many customers will see it.",
            "**Say how long it takes.** Two sentences are plenty for most reviews, and telling the reader so removes a worry.",
          ],
        },
        { p: "The subject line can be a plain question. “How is the oak shelf working out?” is specific and friendly. A subject that looks like a delivery notice might be opened more often, but readers will feel misled, and that’s a poor start when you’re asking for a favor." },
      ],
    },
    {
      id: "templates",
      title: "Four review request emails to copy",
      blocks: [
        { p: "This version is for an online shop. It mentions the product and suggests one point to write about, which often leads to reviews that answer other buyers’ questions." },
        {
          email: {
            name: "After a product has been delivered",
            subject: "How is your {{product_name}} working out?",
            text: [
              "Hi {{first_name}},",
              "Your {{product_name}} arrived about a week ago, so you’ve probably had a chance to use it. Would you share what you think in a short review?",
              "Write a review: {{review_link}}",
              "Two or three sentences are plenty. Other customers often ask us whether the color looks the same as in the photos, so your view on that would be especially helpful.",
              "If something isn’t right with your order, you can also reply to this email, and we’ll sort it out.",
              "Thank you for shopping with a small company,",
              "{{sender_name}}, {{shop_name}}",
            ],
          },
        },
        { p: "For a local business, the person who did the work is the strongest connection to the customer. Using their name makes the email more personal, and customers often mention that person in the review." },
        {
          email: {
            name: "After a visit by a local business",
            subject: "{{technician_name}}’s visit on {{visit_day}}",
            text: [
              "Hello {{first_name}},",
              "Thank you for having {{technician_name}} over on {{visit_day}} for the {{service_name}}. I hope everything is running as it should.",
              "People nearby often look at Google before they choose someone to let into their home. If you have a minute, an honest review of how the visit went would help them decide: {{google_review_link}}.",
              "You might mention what the job was and whether we arrived on time.",
              "If the problem has come back, call me on {{phone}}. The work is guaranteed for {{guarantee_period}}, whether or not you write a review.",
              "Kind regards,",
              "{{owner_name}}, {{business_name}}",
            ],
          },
        },
        { p: "Business software needs a slightly different approach, because the reader is writing in a professional role. They may need to ask whether their employer allows it, and they’d like to know what will be shown next to their review." },
        {
          email: {
            name: "To a software customer",
            subject: "Would you review {{product_name}} on {{review_site}}?",
            text: [
              "Hi {{first_name}},",
              "Your team finished its {{milestone}} in {{product_name}} last week. Now that you know the product well, would you be willing to review it on {{review_site}}?",
              "The form is here: {{review_link}}. It asks for a rating, what you like and what could be better, and it usually takes about ten minutes.",
              "The site will check that you’re a real user, and you can choose to hide your name and company. Please be as frank about the gaps as about the good parts, because buyers learn from both.",
              "If your company doesn’t allow public reviews, I understand completely. In that case, I’d still like to hear your thoughts in a reply.",
              "Best,",
              "{{sender_name}}, Customer Success at {{company_name}}",
            ],
          },
        },
        { p: "Check how the review site you use verifies its reviewers and whether it lets them hide their name, then adjust that paragraph so it’s accurate. The last sample is a reminder for people who haven’t responded. One is enough, about a week later." },
        {
          email: {
            name: "One gentle reminder",
            subject: "A small favor, if you have a moment this week",
            text: [
              "Hi {{first_name}},",
              "Last week I asked if you’d review your {{product_name}}. I know these things slip down the list, so here is the link again: {{review_link}}.",
              "Any opinion is welcome, including a critical one. It helps us improve, and it helps the next person choose well.",
              "This is the last time I’ll ask about this order. Whatever you decide, thank you for buying from us.",
              "{{sender_name}}, {{shop_name}}",
            ],
          },
        },
        { p: "If you already know that the customer has written a review, leave them out of the reminder. When the review site doesn’t tell you, add a phrase such as “if you’ve already written one, thank you, and please ignore this.”" },
      ],
    },
    {
      id: "respond",
      title: "Respond to the reviews you receive",
      blocks: [
        { p: "A reply shows future customers how you treat people. For a positive review, one or two sentences that refer to a detail are enough. Try to avoid pasting the same thank-you under each one, since the answers appear next to each other on the page." },
        { p: "With a critical review, wait until you’ve looked into the case. Then thank the person, acknowledge the specific problem and explain what you’ve done or how they can reach you. For example: “You’re right that the handle came loose, Marta. We’ve changed the screw we use, and I’d like to send you a replacement. Could you write to help@fernandclay.example?” Never share order details or other private facts in public, even to correct a mistake." },
        { p: "Asking someone to change a review is a delicate matter. You can let them know once the problem is solved, and leave the decision to them. Making a refund depend on a better rating would break the rules of most sites and damage the trust you’re working to repair." },
      ],
    },
    {
      id: "measure",
      title: "Measure what your requests bring in",
      blocks: [
        { p: "Two numbers are enough at the start: how many people clicked the link and how many reviews appeared. Suppose you send 400 requests, 60 people click and 24 write something. That means 15% clicked, and 40% of those finished." },
        { p: "Few clicks suggest that the timing or the wording could be better, so try moving the email by several days. If many people click but few complete the form, open the page yourself and look for an obstacle, such as an account they have to create first." },
        { p: "Read the content of the reviews every month too. When three customers mention that the instructions are unclear, rewriting the instructions will probably do more for your rating than any change to the email." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending review requests with AgentSendly",
      blocks: [
        { p: "On any paid plan, an [automation](/features/automations) can wait after an event from your shop, such as a delivery, and then send the request. You could split people by whether they clicked, so only those who didn’t receive the reminder. An A/B split lets you compare two versions of the text or two waiting times." },
        { p: "Your shop or app needs to send the delivery event, since AgentSendly doesn’t connect to carriers or collect reviews itself. If customers answer with a problem, those replies can go to a shared [Inbox](/features/inbox) where a colleague can take care of them. Every automation email includes an unsubscribe link, which suits this kind of message." },
      ],
    },
  ],
  faq: [
    ["Is it OK to ask customers for reviews by email?", "Yes, on Google it’s fine to ask everyone for an honest review, as long as you don’t offer rewards or select only happy customers. Some other sites discourage requests, so check their guidelines first. You should also respect anyone who has unsubscribed from your emails."],
    ["Can I give a discount to someone who leaves a review?", "Google doesn’t allow incentives in exchange for reviews, and many other sites have similar rules. You can thank customers in other ways that don’t depend on a review, such as good service or a loyalty offer that is open to all. If you collect reviews on your own site, check local consumer law about disclosure."],
    ["How many times should I ask for a review?", "Ask once, and send a single reminder about a week later if there’s no answer. More messages rarely help, and they can annoy people who were happy with the purchase. For regular customers, consider a limit such as one request every few months."],
    ["Does a review request count as marketing email?", "In several countries it can, because it promotes your business. Including an unsubscribe link and your postal address is a careful choice. The rules vary, and this isn’t legal advice, so ask a professional if you send large numbers."],
  ],
  close: [
    "To get going, choose one product or service, find the moment at which customers have formed an opinion, and send the matching sample to everyone who bought it last month. Keep a note of the clicks and reviews, so you have something to compare with later.",
    "Honest reviews take time to build up, and each one is a customer who was kind enough to share their experience with the next.",
  ],
  related: ["survey-email", "order-confirmation-email-template", "email-marketing-for-ecommerce"],
});
