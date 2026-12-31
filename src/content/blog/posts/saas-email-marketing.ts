import { guide } from "../types.ts";

export const post = guide({
  slug: "saas-email-marketing",
  keyword: "saas email marketing",
  title: "SaaS email marketing: how to plan it from trial to renewal",
  description: "Plan SaaS email marketing around the customer’s journey: what to send at each stage, which data you need, who owns it, and a 90-day schedule.",
  intro: [
    "Email does several jobs in a software company. It helps new users get started, reminds trial users of a deadline, tells customers what’s new and brings back people whose payment failed. These messages are often written by different people at different times, so customers can end up with too many in one week and none when they need help.",
    "This guide helps you put all of it into one plan. You’ll map emails to the stages a customer goes through, decide what to build first, choose the data and the rules that hold everything together, and spread the work over 90 days. It assumes a small team in which one or two people look after email alongside their other work.",
  ],
  sections: [
    {
      id: "map-stages",
      title: "Map your emails to the customer’s journey",
      blocks: [
        { p: "Selling software by subscription differs from selling a product once, because the first payment is only the beginning. A customer who leaves after two months may have cost you more than they paid. For that reason, a good plan gives as much attention to people who already use the product as to people who might buy it." },
        { p: "Begin with the stages below, and note next to each one what you send today. Most teams find that one or two stages have plenty of email while others have none." },
        {
          table: {
            head: ["Stage", "What the person needs", "Emails that help", "Main measure"],
            rows: [
              ["Interested, no account yet", "Answers and confidence", "Newsletter, [drip campaign](/blog/drip-campaign)", "Trials started"],
              ["In a trial", "A first good result", "[Onboarding sequence](/blog/onboarding-email-sequence)", "Users who finish setup"],
              ["Deciding", "A clear price and a fair recommendation", "Trial ending notice, [upgrade email](/blog/upgrade-email)", "Trials that become paid"],
              ["Paying customer", "To get more from what they have", "Product updates, tips based on use", "Customers active each month"],
              ["At risk", "Help with a problem", "[Failed payment emails](/blog/dunning-emails), a check-in after low use", "Accounts saved"],
              ["Canceled", "An easy exit and an open door", "Confirmation, one follow-up later", "Customers who return"],
            ],
          },
        },
        { p: "Receipts, password resets and security notices sit outside this map. They have to arrive whatever a person’s marketing choices are, so they’re best sent separately. The guide to [transactional and marketing email](/blog/transactional-vs-marketing-email) explains how to divide the two." },
      ],
    },
    {
      id: "set-priorities",
      title: "Decide which emails to build first",
      blocks: [
        { p: "You probably can’t build everything in the map at once, and you don’t need to. Put the emails closest to money and to lost customers first, since each improvement there has a direct effect. For most subscription companies, the order looks like this:" },
        {
          steps: [
            "**Failed payment emails.** These customers have already decided to pay you, and all you’re asking is that they update a card. The work is small and the result is easy to measure.",
            "**Onboarding for new trials.** Every new user passes through this stage, so it improves the return on everything you spend to attract people.",
            "**The end of the trial.** One email a few days before the end and one on the last day make sure that nobody loses access by surprise.",
            "**A monthly product update.** It keeps existing customers informed, and it gives people who’ve been away a reason to look again.",
            "**Nurturing people who haven’t signed up.** This takes the most writing and the longest time to show results, so it’s sensible to leave it until the others work.",
          ],
        },
        { p: "Your own numbers may suggest a different order. Take Tallyroom, an invented bookkeeping app for freelancers. Out of 300 trials a month, 210 finish the setup but only 24 pay. Onboarding does fairly well here, and the weak point is the decision, so Tallyroom should work on the end of the trial before it improves anything else." },
      ],
    },
    {
      id: "data-you-need",
      title: "Collect the few facts that every email depends on",
      blocks: [
        { p: "Emails that fit a person’s situation need information about that situation. It’s easy to ask developers for every possible detail and then wait months to get it. A short list covers nearly all the emails in the map, so ask for these first:" },
        {
          table: {
            head: ["Fact", "Example value", "What it makes possible"],
            rows: [
              ["Plan", "starter", "Different news for free and paying users"],
              ["Trial end date", "2027-03-14", "Notices with the right date"],
              ["Setup finished", "yes or no", "Help only for those who need it"],
              ["Last active", "2027-02-27", "Check-ins when use drops"],
              ["Role in the account", "owner, member", "Billing news only for the people who pay"],
              ["Marketing consent", "yes, with date and source", "Respect for people’s choices, and a record of them"],
            ],
          },
        },
        { p: "Decide where the correct version of each fact lives. For the plan, it’s usually your billing system, and your email tool only holds a copy. When the two disagree, customers notice quickly, because someone who paid yesterday gets a message about their trial today. Update the copy as soon as something changes, and compare the two sources once a month." },
      ],
    },
    {
      id: "rules-and-owners",
      title: "Agree on rules for when emails compete",
      blocks: [
        { p: "Once you have several automations and a newsletter, some people will qualify for more than one message on the same day. A short set of written rules settles this in advance, and it saves you from discussing each case." },
        {
          list: [
            "**Give every type of email a rank.** Billing and security come first, then onboarding, then upgrade suggestions, and finally news.",
            "**Set a weekly limit for marketing.** Two or three messages per person is a reasonable maximum for most software companies, with service messages not counted.",
            "**Keep new users out of the newsletter** until they’ve finished onboarding or their trial has ended.",
            "**Pause promotion during problems.** If the service is down, or a customer has an open complaint, a cheerful product tip can wait.",
            "**Name one owner for each email.** That person approves changes, reads the replies and reviews the text twice a year.",
          ],
        },
        { p: "Ownership deserves special care, because responsibility is often divided. The marketing team may write the onboarding emails while the product team changes the screens they describe. Add “check the emails” to your release list, and those two will stay in agreement." },
      ],
    },
    {
      id: "two-samples",
      title: "Write the two emails that are often missing",
      blocks: [
        { p: "Among the stages in the map, two tend to be neglected: customers who are doing fine, and customers who have just left. The monthly update looks after the first group. It works best when it opens with what a customer can now do, and when it’s honest about problems that have been fixed." },
        {
          email: {
            name: "A monthly product update",
            subject: "You can now send invoices in 12 currencies",
            text: [
              "Hi {{first_name}},",
              "Here’s what changed in Tallyroom during February.",
              "Invoices in other currencies. If you have clients abroad, you can choose the currency on each invoice, and your reports will still show totals in your own. It’s included in every paid plan. [See how it works]",
              "Faster bank imports. A month of transactions used to take several minutes to load for some of you. That was caused by a mistake of ours, and it’s fixed.",
              "Tax summary dates. If you file quarterly, your next summary will be ready on April 1. There’s nothing you need to do.",
              "Which part of your bookkeeping still takes too long? Reply and tell me, since your answers decide much of what we work on next.",
              "Lena, product lead at Tallyroom",
            ],
          },
        },
        { p: "The second email confirms a cancellation. Its first duty is to tell the customer that the cancellation worked and what will happen to their data. One question about the reason is fair, and pressure to stay isn’t, because the way you part has a strong influence on whether someone returns." },
        {
          email: {
            name: "After a cancellation",
            subject: "Your Tallyroom plan is canceled",
            text: [
              "Hi {{first_name}},",
              "Your plan is canceled, and you won’t be charged again. You can keep using your account until {{access_end_date}}, because you’ve paid up to that day.",
              "Please download your records before then if you need them for your taxes. We’ll keep them for 12 months in case you come back, or delete them sooner if you ask.",
              "[Download your records]",
              "Would you tell me the main reason you decided to leave? One sentence is a great help, and I read each reply myself.",
              "Thank you for working with us. I wish you all the best with your business.",
              "Lena, Tallyroom",
            ],
          },
        },
        { p: "If a customer says that a missing feature was the reason, make a note of it. A personal message in five months to say that the feature now exists is worth more than any general offer to return, provided the person has agreed to hear from you." },
      ],
    },
    {
      id: "ninety-days",
      title: "Spread the work over 90 days",
      blocks: [
        { p: "The plan becomes manageable when each part has its own few weeks. This schedule suits a team that can spend about one day a week on email. Move the parts around if your numbers point to a different first step." },
        {
          table: {
            head: ["Weeks", "Work", "Finished when"],
            rows: [
              ["1 to 2", "List every email you send now, set up the domain records, and record today’s numbers", "You have one page with all emails and their owners"],
              ["3 to 4", "Failed payment emails", "A test payment fails, and the right emails arrive"],
              ["5 to 8", "Onboarding for the step where most users stop", "Two or three emails depend on progress"],
              ["9 to 10", "Trial ending emails", "Every trial user gets a clear notice"],
              ["11 to 12", "The first monthly update", "It has been sent, and replies are answered"],
              ["13", "Review", "You’ve compared the numbers and chosen the next step"],
            ],
          },
        },
        { p: "Don’t skip the first two weeks. The list of current emails usually holds a few surprises, such as an old message from a system that nobody looks after. Setting up [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) early also matters, because it takes time for the records to spread and all your later work depends on emails arriving." },
      ],
    },
    {
      id: "monthly-review",
      title: "Review a small set of numbers each month",
      blocks: [
        { p: "Follow one number per stage, using the last column of the map, and put them side by side once a month. For Tallyroom in January, that might be 300 trials started, 210 setups finished, 24 new paying customers and 9 accounts recovered after a failed payment. A table with four numbers and a row for each month will show you more than a detailed report on a single campaign." },
        { p: "When a number changes, ask what else happened before you credit the emails. A price change, a mention in the press or a holiday can have a larger effect than any message. If you have enough users, keep a small random group without a new email for a month, because that’s the clearest way to see what it adds." },
        { p: "Watch unsubscribes and spam complaints across all your emails too. They belong to the plan as a whole, since a person who’s tired of your tips will also stop reading your news." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Running the plan with AgentSendly",
      blocks: [
        { p: "AgentSendly covers the different parts of this plan in one account. Your app keeps contacts up to date and reports events, [automations](/features/automations) handle onboarding, trials and failed payments, [campaigns](/features/campaigns) carry the monthly update, and receipts go through the API. The price follows the number of emails you send, so a large list of free users doesn’t raise it. Receipts work on every plan, while campaigns and live automations need a paid one." },
        { p: "It’s an email service only, so messages inside your app or by text would need something else. If those are central to your plan, compare it with the broader tools in the list of [email services for SaaS companies](/blog/email-service-for-saas-companies)." },
      ],
    },
  ],
  faq: [
    ["What is SaaS email marketing?", "It’s the use of email to win, help and keep customers of a software subscription. It covers newsletters and offers, and also the messages tied to a person’s use of the product, such as onboarding and trial notices. The aim is a customer who stays, so much of the work happens after the sale."],
    ["How often should a SaaS company email its customers?", "A monthly update plus emails related to the customer’s own activity is a comfortable amount for most. New users can hear from you more often in their first two weeks, since they’re actively learning. Let people choose fewer emails, and watch whether unsubscribes rise when you add something."],
    ["Do I need separate tools for product emails and marketing emails?", "One tool can handle both if it keeps them apart, so that a newsletter can’t delay a password reset and an unsubscribe doesn’t block a receipt. Separate tools give each team more freedom, but you’ll have to keep contacts and opt-outs in agreement between them. Small teams often find one easier."],
    ["Which SaaS emails should I automate?", "Automate those that depend on an individual’s dates or actions, such as onboarding, trial notices and failed payments. Write news and announcements by hand, because they belong to a certain week. Conversations with your largest customers are best kept personal."],
  ],
  close: [
    "A practical first step is to spend an hour listing every email your company sends today, with its purpose and its owner. The gaps and overlaps will be easy to see, and they’ll tell you where to begin.",
    "You don’t have to finish the whole map this quarter. Each stage you improve makes the product a little easier to start with and a little easier to stay with.",
  ],
  related: ["onboarding-email-sequence", "email-service-for-saas-companies", "transactional-vs-marketing-email"],
});
