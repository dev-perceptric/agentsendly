import { guide } from "../types.ts";

export const post = guide({
  slug: "upgrade-email",
  keyword: "upgrade email",
  title: "How to write an upgrade email that feels like good advice",
  description: "Learn when a customer is ready for a bigger plan and how to say so. Includes a table of signals, four upgrade email samples and a fair way to measure.",
  intro: [
    "An upgrade email suggests that a customer move to a paid plan or a larger one. The best ones read like advice from someone who knows the account. They arrive when the customer has a real need, explain what would change, and give enough information to decide without a sales call.",
    "This guide explains how to spot that moment in the way people use your product, how to check that the upgrade makes sense for them, and how to write the message. The four samples cover a usage limit, a trial that’s ending, a feature from a higher plan and a switch to yearly billing. All of them come from Parcelry, an invented service that prints shipping labels for small online sellers.",
  ],
  sections: [
    {
      id: "right-moment",
      title: "Look for signs that a customer needs more",
      blocks: [
        { p: "Many companies send upgrade offers to all their free users on the same day. It’s easy to organize, but most of the people who receive one have no reason to act on it. A message based on behavior reaches fewer people and makes sense to nearly all of them. These are the signs that tend to be useful:" },
        {
          table: {
            head: ["Sign", "What it suggests", "How to respond"],
            rows: [
              ["Has used 80% of a monthly limit by mid-month", "The plan is too small", "Explain the limit and compare the costs"],
              ["Has reached the same limit two months in a row", "The growth is steady", "Recommend the plan that fits"],
              ["Tried to open a feature from a higher plan", "They have a task in mind", "Show how the feature does that task"],
              ["Invited a third or fourth colleague", "The product is becoming part of their work", "Mention the plan with team features"],
              ["Trial ends soon, and they use it most days", "They’ve found it useful", "Summarize what they’ve done and state the price"],
              ["Trial ends soon, and they barely started", "They need help first", "Offer support or more time"],
            ],
          },
        },
        { p: "The last row matters as much as the others. A person who hasn’t yet seen the value will read a request for money as a reason to leave, and an [onboarding email](/blog/onboarding-email-sequence) will do them more good." },
      ],
    },
    {
      id: "do-the-sums",
      title: "Make sure the upgrade is worth it for them",
      blocks: [
        { p: "Before you recommend a plan, work out what the customer would gain. Parcelry’s Starter plan costs $12 a month and includes 100 labels, with each extra label at $0.20. The Growth plan costs $29 and includes 500. A seller who prints 150 labels pays $12 plus $10, which comes to $22, so Growth would cost them $7 more. A seller who prints 220 pays $12 plus $24, or $36, and would save $7 by moving up." },
        { p: "The two plans cost the same at 185 labels a month. Below that number, the honest advice is to stay on Starter unless the customer needs a feature from the larger plan. Parcelry can therefore write to sellers who pass 185 labels two months in a row, and it can say truthfully that the change will save them money." },
        { p: "Some products have hard limits instead of extra charges, and then the calculation is about lost time or interrupted work. Even so, find the point at which moving up is clearly sensible and let that decide who gets the email. Customers who upgrade because it helped them are far less likely to ask for a refund." },
      ],
    },
    {
      id: "what-it-says",
      title: "Put these details in every upgrade email",
      blocks: [
        { p: "A customer who’s considering a larger plan has practical questions. If the email leaves them open, the person has to search your pricing page, and many will put it off. It helps to cover the following points in a few short paragraphs:" },
        {
          list: [
            "**Why you’re writing now.** Mention the fact that prompted the email, such as the number of labels printed this month.",
            "**What changes.** Describe the difference in terms of their work, and leave out the features they have no use for.",
            "**The price and when it starts.** Give the new amount, the date of the first charge and what happens to the money already paid for this month.",
            "**What happens if they do nothing.** People relax when they know that their account won’t suddenly stop, and they need a warning if it will.",
            "**How to go back.** If they can return to the smaller plan at any time, say so. It makes the decision a smaller one.",
          ],
        },
        { p: "Be careful with how you mention usage. “You printed 212 labels in May” is helpful, because customers can see this number themselves. Commenting on when they work or which pages they visit can feel like being observed, even if the intention is good." },
      ],
    },
    {
      id: "upgrade-samples",
      title: "Four upgrade emails for different situations",
      blocks: [
        { p: "The first sample is for a seller who has passed the point where the larger plan is cheaper. It shows the calculation, so the customer can check it, and it admits that waiting is fine if this was an unusual month." },
        {
          email: {
            name: "When a larger plan would cost less",
            subject: "You’d pay less on the Growth plan",
            text: [
              "Hi {{first_name}},",
              "You printed 212 labels in April and 220 in May. On the Starter plan, May came to $36: the $12 plan plus 120 extra labels at $0.20 each.",
              "The Growth plan is $29 a month and includes 500 labels, so the same month would have cost you $7 less. You’d also be able to print return labels.",
              "[Move to Growth]",
              "The change takes effect right away, and we’ll subtract what you’ve already paid for this month. If April and May were unusually busy, there’s no harm in staying where you are. You can switch in either direction whenever you like.",
              "Tomasz at Parcelry",
            ],
          },
        },
        { p: "The next one is for a trial that ends in a few days, sent to someone who has used it regularly. It repeats what they’ve accomplished, because by this point their own results are the strongest argument. It also says what will happen to their data if they decide against paying." },
        {
          email: {
            name: "When a trial is about to end",
            subject: "Your Parcelry trial ends on {{trial_end_date}}",
            text: [
              "Hi {{first_name}},",
              "Your trial ends on {{trial_end_date}}. Since you started, you’ve printed {{label_count}} labels and connected {{shop_name}}, so everything is ready for you to carry on.",
              "Based on those numbers, the Starter plan at $12 a month should be enough for you. It includes 100 labels and the shop connection you’re using now.",
              "[Continue with Starter]",
              "We haven’t stored a card, so you won’t be charged unless you choose a plan. If you don’t, printing stops on that date, and we’ll keep your addresses and settings for 60 days in case you return.",
              "Would another week help you decide? Reply and I’ll add it.",
              "Tomasz at Parcelry",
            ],
          },
        },
        { p: "The third sample follows a customer who clicked on a feature that their plan doesn’t include. It begins with the task they probably wanted to do. It then mentions a way to do it without upgrading, which earns trust and helps those who need it only once." },
        {
          email: {
            name: "When someone tries a feature from a higher plan",
            subject: "Printing return labels for your customers",
            text: [
              "Hi {{first_name}},",
              "I noticed that you opened return labels, which are part of the Growth plan. With them, you can put a prepaid label in the box, and you’re charged only when a customer uses it.",
              "Sellers with more than about ten returns a month usually find that this saves them a good deal of email. Growth costs $29 a month, compared with $12 for your current plan.",
              "[See how return labels work]",
              "If you only need one now and then, you can make it by hand on Starter: create a normal label and swap the two addresses. Our [short guide] has the steps.",
              "Tomasz at Parcelry",
            ],
          },
        },
        { p: "The last one suggests yearly billing to a customer who has paid monthly for some time. Loyal customers are the right audience, because they already know that they’ll keep using the service. The refund rule is stated openly, since it’s the first thing a careful buyer will ask." },
        {
          email: {
            name: "When a loyal customer could pay yearly",
            subject: "A lower price if you’d like to pay yearly",
            text: [
              "Hi {{first_name}},",
              "You’ve been with Parcelry for {{months_active}} months, and thank you for that. If you expect to stay for the coming year, paying once a year would bring the cost down.",
              "Growth is $29 a month, or $348 over a year. Paid yearly, it’s $290, which saves you $58. Your plan and your limits stay the same.",
              "[Switch to yearly billing]",
              "If you cancel within the first 30 days, we’ll refund the full amount. After that, the plan runs until the end of the year. If you’d like to keep the freedom to stop at any time, monthly billing remains the better choice.",
              "Tomasz at Parcelry",
            ],
          },
        },
      ],
    },
    {
      id: "after-the-click",
      title: "Prepare the page behind the button",
      blocks: [
        { p: "The email can do its work well and still fail if the next page is confusing. Link to a page that already shows the recommended plan, the customer’s current plan and the exact amount due today. If they need to sign in first, bring them back to that same page." },
        { p: "Consider who’s allowed to approve the cost as well. In a company, the daily user often has to ask a manager. You can help by adding a line to the email that’s easy to forward, with the price, the reason and a link to an invoice sample. Sending the upgrade message to the account owner while the user hears nothing is a common oversight, so think about which of the two should get it." },
        { p: "Once the customer has upgraded, confirm it by email with the amount, the date of the next charge and one suggestion for using the new plan. Then remove them from any other upgrade messages that same day." },
      ],
    },
    {
      id: "how-often",
      title: "Limit how often you ask",
      blocks: [
        { p: "Customers forgive one suggestion that doesn’t suit them, but repeated ones teach them to ignore your emails, including the important ones. A good rule is one upgrade email for each reason, with a single follow-up if a deadline such as a trial’s end is close. After a customer declines or doesn’t respond, wait at least two or three months unless their situation changes." },
        { p: "Set an order of priority for cases in which someone qualifies for several messages. A trial that’s ending comes before a feature suggestion, and an open support problem comes before both. Asking for more money while a customer is waiting for help leaves a poor impression, so it’s worth checking for open tickets before you send." },
      ],
    },
    {
      id: "judge-success",
      title: "Judge the emails by what happens later",
      blocks: [
        { p: "The number of upgrades is the obvious result to count, but it can hide a problem. Suppose 300 customers received the email and 36 upgraded, which is 12%. If 15 of them move back to the smaller plan within 60 days, the lasting result is 21 customers, or 7%. A high number of returns usually means that the email was sent too early or promised more than the plan delivers." },
        { p: "Compare the four situations separately as well, because they behave very differently. When one performs poorly, read a few of the accounts that didn’t respond before you change the wording. You may find that the signal was wrong, and that these customers had no need for a larger plan in the first place." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending upgrade emails with AgentSendly",
      blocks: [
        { p: "Your app can tell AgentSendly when a customer passes a limit or when a trial is about to end, and send the figures along so that the email shows real numbers. An [automation](/features/automations) then sends the message, waits, and follows up only if the upgrade event hasn’t arrived. A trial reminder is among the ready-made ones. You can also send part of your customers a second version and compare how each did." },
        { p: "For a one-time announcement, such as a new yearly price, a campaign to a [segment](/features/segments) like “on the Growth plan and paying monthly” is easier to set up. That works once your app saves the plan and the billing period as fields on each contact. Both ways of sending need a paid plan." },
      ],
    },
  ],
  faq: [
    ["When should I send an upgrade email to a free user?", "Write when they’ve had a clear benefit and are close to needing something the free plan doesn’t include. For many products, that’s after they’ve completed the main task several times or come near a limit. Time since sign-up is a weaker signal, because some people do more in two days than others do in two months."],
    ["Should an upgrade email include a discount?", "It’s often better to begin without one, since a customer with a real need will see the value at the normal price. A yearly plan is a natural place for a lower price, because the customer gives you something in return. If you do run an offer, state the end date and keep to it."],
    ["How long should an upgrade email be?", "Between 80 and 150 words is usually enough to give the reason, the price and the next step. If you need more room to explain a feature, link to a page with pictures. Customers who are ready will act quickly, and the others can read further."],
    ["Do upgrade emails count as marketing?", "In most cases they do, because they promote a purchase. Treat them that way by including an unsubscribe link and leaving out people who’ve opted out. A plain notice that a trial or a service is ending may be judged differently, so ask a legal adviser if you’re unsure."],
  ],
  close: [
    "To start, find the point at which your next plan becomes the better deal, as in the example with 185 labels. Then look up how many of your customers are past it, and write to that group first.",
    "When a suggestion is based on a customer’s own numbers and leaves the choice to them, most people will be pleased that you told them.",
  ],
  related: ["onboarding-email-sequence", "saas-email-marketing", "email-segmentation"],
});
