import { guide } from "../types.ts";

export const post = guide({
  slug: "email-subject-line-best-practices",
  keyword: "email subject line best practices",
  title: "Email subject line best practices, with examples",
  description: "Email subject line best practices you can apply today: a method for writing them, before and after examples, preview text and a simple way to test.",
  intro: [
    "A subject line helps someone decide whether to open your email now, later or never. The most dependable way to write a good one is to say clearly what’s inside and why it matters to this reader. That’s a skill you can practice, and it needs no tricks.",
    "This guide gives you a method that takes about ten minutes for each email. It includes improved versions of common subject lines, three emails that show how the subject and the opening work together, and a way to compare two versions when your list is large enough.",
  ],
  sections: [
    {
      id: "what-it-has-to-do",
      title: "What a subject line has to do",
      blocks: [
        { p: "In the inbox, a reader sees the sender’s name, the subject and often a short piece of preview text. They look at these for a moment and ask themselves who is writing, what it’s about, and whether it needs their attention today. If your subject answers the second and third questions, it has done its work." },
        { p: "A subject line also makes a promise. When the email keeps it, people are more willing to open the next one. When a subject says “Your account needs attention” and the message contains an offer, readers feel tricked, and some will report it as spam. Misleading subject lines are also against the law in the United States under [CAN-SPAM](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business)." },
      ],
    },
    {
      id: "a-method",
      title: "A ten-minute method for writing one",
      blocks: [
        {
          steps: [
            "**Finish the email first.** You can’t summarize a message that you haven’t written yet, and the best words for the subject are often already in the text.",
            "**Write the main point as a plain sentence.** For example: “From May, parents can book swimming lessons online and no longer have to call.”",
            "**Underline what the reader cares about.** Here it’s “book swimming lessons online.” The words about calling are helpful, but they can wait.",
            "**Write five versions.** Try a plain statement, a benefit, a question, one with a number or date, and one that uses the reader’s own words. The first two ideas are usually the obvious ones, and a better one often follows.",
            "**Cut each version.** Remove your company name if it’s already the sender, along with words such as “newsletter,” “update” and “important.”",
            "**Choose the clearest.** Show your two favorites to someone who hasn’t read the email and ask what they’d expect inside. Pick the one they describe correctly.",
          ],
        },
        { p: "For the swimming school, this might lead from “Important update from Bluewater Swim School” to “Book swimming lessons online from May.” The second version tells parents the news even if they never open the email, and that’s a sign of a good subject line for an announcement." },
      ],
    },
    {
      id: "before-and-after",
      title: "Common subject lines and clearer versions",
      blocks: [
        { p: "The table shows the same thinking applied to different kinds of email. In most cases, the improvement comes from replacing a general word with a fact." },
        {
          table: {
            head: ["Kind of email", "Before", "After", "What changed"],
            rows: [
              ["Receipt", "Thank you for your purchase", "Your receipt for order 5821", "It can be found by searching later"],
              ["Newsletter", "October newsletter", "How to store apples until March", "It names the main article"],
              ["Offer", "Amazing deals inside", "20% off rain jackets until Sunday", "It says what, how much and until when"],
              ["Event", "Don’t miss out", "Your seat for Thursday’s bread workshop", "It’s about the reader’s own booking"],
              ["Product news", "Exciting new features", "You can now export reports to Excel", "It describes what someone can do"],
              ["Problem", "Notice regarding your account", "We couldn’t charge your card for March", "It states the problem without alarm"],
              ["Request", "We value your feedback", "2 questions about your stay in Bergen", "It shows how small the task is"],
            ],
          },
        },
      ],
    },
    {
      id: "length-and-preview",
      title: "Get the length and preview text right",
      blocks: [
        { p: "Phones often show only the first 35 to 40 characters of a subject, and the exact number depends on the device, the app and the text size. You don’t have to stay below that limit. Put the words that carry the meaning at the beginning, so the subject still makes sense if the end is cut off." },
        { p: "Compare “A quick reminder from all of us that your library books are due on Friday” with “Library books due Friday: renew online.” On a small screen, the first may end before the word “library” appears, whereas the second fits almost completely." },
        { p: "Preview text is the line shown beside or below the subject. If you don’t set it, many apps take the first words they find, which may be “View this email in your browser.” Use the space to add a second fact, such as a price, a time or the next step. Repeating the subject there wastes the chance." },
        {
          list: [
            "**Subject:** Book swimming lessons online from May. **Preview text:** Choose a level, a day and a teacher in one place.",
            "**Subject:** Your receipt for order 5821. **Preview text:** Total $64.20, arriving on Tuesday 9 March.",
            "**Subject:** How to store apples until March. **Preview text:** You need a cool room, newspaper and one hour.",
          ],
        },
      ],
    },
    {
      id: "with-the-email",
      title: "Match the subject to the first lines",
      blocks: [
        { p: "The opening should confirm at once that the reader is in the right place. The samples below show this for three purposes. The first is an announcement, where the subject already holds the news and the email adds the details." },
        {
          email: {
            name: "An announcement",
            subject: "Book swimming lessons online from May",
            text: [
              "Hi {{first_name}},",
              "From 3 May, you can book lessons on our website at any hour. You’ll see which levels have places, and you can change a booking up to 24 hours before the lesson.",
              "Your child’s current course isn’t affected, and the place on Wednesdays stays reserved.",
              "See how booking works: {{booking_link}}",
              "If you prefer to call, we’re still on the phone every weekday from 9:00 to 12:00.",
              "Karin, Bluewater Swim School",
            ],
          },
        },
        { p: "In the next one, the subject asks a question that the reader may really have. A question works well when the email answers it fully, and poorly when it’s only there to create curiosity." },
        {
          email: {
            name: "A helpful article",
            subject: "Do you need to prune roses in winter?",
            text: [
              "Hi {{first_name}},",
              "For most garden roses, the answer is yes, and late winter is a good time. Wait until the hardest frosts have passed in your area, but don’t wait until the new leaves are fully open.",
              "Climbing roses that flower once a year are the main exception. They bloom on older wood, so prune them after flowering in summer.",
              "We’ve drawn the cuts for each type here: {{guide_link}}",
              "Edmund, Thornfield Nursery",
            ],
          },
        },
        { p: "The third is an offer. The subject gives the terms openly, and the first paragraph repeats them with the details someone needs before buying." },
        {
          email: {
            name: "An offer with a deadline",
            subject: "20% off rain jackets until Sunday",
            text: [
              "Hi {{first_name}},",
              "Until Sunday at midnight, all rain jackets from last season are 20% off. The discount is already included in the prices on our site.",
              "Sizes S to L are available in every color, while XL is left only in navy.",
              "See the jackets: {{shop_link}}",
              "If the size isn’t right, you can exchange or return your jacket within 30 days, as always.",
              "The team at Fjell & Fell",
            ],
          },
        },
        { p: "Use a deadline only when it’s real. If Sunday’s offer comes back on Monday, readers learn that your dates mean little, and the next one will have less effect." },
      ],
    },
    {
      id: "use-with-care",
      title: "Techniques to use with care",
      blocks: [
        {
          list: [
            "**First names.** A name in the subject can feel friendly in a personal message and mechanical in a promotion. Something the reader did, such as a booking or an order, is usually more meaningful.",
            "**Emoji.** One can suit a cheerful brand, but it looks different on each device, and screen readers say its name aloud. Never let it replace a word.",
            "**Capital letters and exclamation marks.** A subject in capitals is hard to read and comes across as shouting. One calm sentence looks more trustworthy.",
            "**“Re:” and “Fwd:” on a first message.** These pretend there was an earlier conversation. Readers notice, and it damages their trust in you.",
            "**Lists of “spam words.”** A single word such as “free” rarely sends an email to spam by itself. Sender reputation and complaints count for much more, so write naturally and look after your list.",
          ],
        },
        { p: "If good subject lines suddenly stop working, the emails may not be reaching the inbox at all. The guide on [keeping email out of spam](/blog/how-to-stop-emails-going-to-spam) helps you check that before you rewrite anything." },
      ],
    },
    {
      id: "test",
      title: "Compare two versions fairly",
      blocks: [
        { p: "Test ideas that differ in kind, for example a plain statement against a question. Changing one word seldom produces a difference you can see. Divide your list at random, send both versions at the same time, and keep the rest of the email identical." },
        { p: "Judge the result by clicks where you can. Opens are distorted by apps that load pictures automatically, and a curious subject may win opens while disappointing the people who read on. Suppose version A gets 900 opens and 60 clicks, and version B gets 780 opens and 95 clicks from the same number of people. B served its readers better, because more of them found what they expected." },
        { p: "With fewer than a few thousand subscribers, single tests are mostly down to chance. Keep a list of every subject line with its clicks, and read through it after ten or twelve emails. Patterns across many emails will teach you more than one narrow win." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Working on subject lines in AgentSendly",
      blocks: [
        { p: "When you prepare a [campaign](/features/campaigns) in AgentSendly, you can send a test to up to five teammates and ask them what they expect from the subject. Look at it on a phone, too, so you see how much of it fits. If you design an email [with AI](/features/ai-email-design), it suggests a subject line, which you can use as one of your five versions." },
        { p: "Campaigns have a built-in A/B test. Two subjects go to part of your people first, and the one that does better goes to the rest. [Automations](/features/automations) have an A/B split too. Sending either one needs a paid plan." },
      ],
    },
  ],
  faq: [
    ["How long should an email subject line be?", "Between 30 and 50 characters is a comfortable range for most emails. Clarity matters more than the count, so a longer line is fine when its first words already tell the story. Check it on your own phone before you send."],
    ["Should every word in a subject line start with a capital?", "Either style is acceptable, and it’s a matter of taste. Sentence case, with a capital only at the beginning and for names, reads like a message from a person. Choose one style and keep to it so your emails look consistent."],
    ["Do questions work in subject lines?", "They can, when the question is one your readers are already asking and the email answers it. A question that’s vague or has an obvious answer tends to be ignored. Try to use them occasionally, since a question every week loses its effect."],
    ["Can I use the same subject line more than once?", "For receipts, reminders and other automatic emails, a consistent subject is helpful because people learn to recognize it. For newsletters and campaigns, a new subject for each issue tells readers that there’s something new inside. If you resend an email to people who missed it, a fresh subject gives them another reason to look."],
  ],
  close: [
    "As an exercise, open your last three campaigns and rewrite each subject as a plain statement of what the reader got. Compare the new versions with the originals, and you’ll see where a fact could have replaced a general word.",
    "With a little practice, this becomes a natural final step, and your readers will know what to expect whenever they see your name.",
  ],
  related: ["best-time-to-send-marketing-emails", "newsletter-ideas", "how-to-stop-emails-going-to-spam"],
});
