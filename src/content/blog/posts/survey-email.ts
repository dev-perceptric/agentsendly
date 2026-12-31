import { guide } from "../types.ts";

export const post = guide({
  slug: "survey-email",
  keyword: "survey email",
  title: "How to write a survey email people answer",
  description: "Write a survey email that gets honest answers: choose one decision, ask fewer questions, and copy four samples for buyers, users, leavers and members.",
  intro: [
    "A good survey email is a small, polite request. It tells people what you’d like to know, how long it takes and what will happen with their answers. When those parts are clear, more people respond, and what they write is easier to use.",
    "This guide starts with the decision behind the survey, because that’s what keeps it short. You’ll then find four complete emails for different situations, advice on when to send them and how many people to ask, and a way to read the results that keeps you from drawing too much from a few replies.",
  ],
  sections: [
    {
      id: "one-decision",
      title: "Start with the decision you need to make",
      blocks: [
        { p: "Many surveys grow long because nobody agreed what they were for. Before you write a question, complete this sentence: “Depending on the answers, we will either … or …” A meal kit company might write, “Depending on the answers, we’ll either add a one-person box or keep the present sizes.”" },
        { p: "Now test each question against that sentence. If an answer couldn’t influence the decision, leave the question out. Age, job title and “How did you hear about us?” often go at this stage. Also check what you already know, since asking customers for something that’s in their order history suggests that nobody looked." },
        { p: "If you can’t complete the sentence at all, you may be better served by five conversations with customers. Interviews are good for finding out what the problem is, and surveys are good for learning how common it is." },
      ],
    },
    {
      id: "choose-the-form",
      title: "Choose how people will answer",
      blocks: [
        { p: "The way people respond affects how many will do it. Clicking an answer inside the email takes a second, while a page with twelve questions has to be fitted into someone’s day." },
        {
          table: {
            head: ["Way to answer", "Works well for", "Keep in mind"],
            rows: [
              ["Click an answer in the email", "One question with two to five choices", "Let people confirm on the page, because some security programs open every link"],
              ["Reply to the email", "Open questions, small groups, people who are leaving", "Someone has to read and sort the replies"],
              ["A short form, up to five questions", "Feedback on a product or an event", "Say how many questions there are"],
              ["A longer form", "A yearly survey of members or loyal customers", "Explain why it’s worth the time, and share the results"],
            ],
          },
        },
        { p: "The point about security programs deserves attention. Many companies scan incoming email by visiting its links, and that can record votes nobody cast. If a click leads to a page that says “You chose Good. Is that right?” with a button, only real people are counted." },
      ],
    },
    {
      id: "write-questions",
      title: "Write questions that don’t lead people",
      blocks: [
        { p: "Neutral wording gives you answers you can rely on. These four problems are easy to miss in your own draft, so ask a colleague to look for them." },
        {
          list: [
            "**A hint at the answer you want.** “How much did you enjoy our new menu?” assumes enjoyment. “How would you rate the new menu?” leaves it open.",
            "**Two questions in one.** “Was the delivery quick and friendly?” can’t be answered by someone whose driver was friendly and late. Ask about each separately, or choose the one that matters.",
            "**Choices that don’t cover everyone.** Add “Something else” or “I haven’t used this” so people aren’t forced to guess.",
            "**An unbalanced scale.** Offer as many negative choices as positive ones, and put a neutral one between them.",
          ],
        },
        { p: "One open question at the end is usually worth including. “What’s one thing we could do better?” tends to bring more precise answers than “Any other comments?”" },
      ],
    },
    {
      id: "samples",
      title: "Four survey emails to copy",
      blocks: [
        { p: "The first sample is for someone who has recently bought or received something. Send it once they’ve had time to use it, which might be two days for a meal and three weeks for a mattress." },
        {
          email: {
            name: "One question after a purchase",
            subject: "How was the lentil curry, {{first_name}}?",
            text: [
              "Hi {{first_name}},",
              "Your Brightloaf box arrived on {{delivery_date}}, and we’d like to know how the portions worked for you. It’s one question, and your answer helps us decide on box sizes for spring.",
              "How was the amount of food?",
              "Too little: {{link_1}}\nAbout right: {{link_2}}\nToo much: {{link_3}}",
              "If something was wrong with the box, please reply to this email instead, and we’ll sort it out with you.",
              "Thank you,\nDaniela at Brightloaf",
            ],
          },
        },
        { p: "It asks about one box the reader remembers and states the reason for asking. The line about replying matters as well, because a customer with a missing ingredient needs help before they’ll feel like answering a survey." },
        { p: "The second sample suits people who use a product regularly. Send it to those who’ve used the feature in question, since others can only guess." },
        {
          email: {
            name: "Product feedback from active users",
            subject: "3 questions about the invoice screen",
            text: [
              "Hi {{first_name}},",
              "You’ve created several invoices in Ledgerlane this month. We’re about to redesign that screen, and we’d like to learn from people who know it well.",
              "There are three questions, and they take about two minutes: {{survey_link}}",
              "We’ll read each answer before the design work starts on {{date}}. In early summer, we’ll write to tell you what we changed as a result.",
              "Kind regards,\nTeo, product team at Ledgerlane",
            ],
          },
        },
        { p: "Teo explains why this person was chosen and promises to report back. Keeping that promise makes the next request much easier. State the time truthfully by asking a colleague to complete the form while you watch the clock." },
        { p: "The third sample is for customers who’ve cancelled. They owe you nothing, so ask one open question and make replying the whole task." },
        {
          email: {
            name: "A question for someone who cancelled",
            subject: "Your cancellation is complete, and one question",
            text: [
              "Hi {{first_name}},",
              "Your Ledgerlane plan has been cancelled, and you won’t be charged again. You can download your invoices until {{date}}.",
              "If you have a minute, what was the main reason you decided to leave? A few words in reply are plenty. I read these myself, and I won’t use your answer to try to change your mind.",
              "Thank you for the time you spent with us.",
              "Amira, Ledgerlane",
            ],
          },
        },
        { p: "The practical news comes first because that’s what the reader needs. Amira’s promise lowers the worry that an honest answer will lead to a sales call, and it only works if the whole team respects it." },
        { p: "The last sample introduces a longer survey, such as a yearly one for members of a club or an association." },
        {
          email: {
            name: "A yearly survey for members",
            subject: "Help choose next year’s choir program",
            text: [
              "Dear {{first_name}},",
              "Each autumn, the committee of the Riverside Choir plans the coming year. Last year, 64 of you filled in the survey, and your answers led to the earlier rehearsal time and the summer concert in the park.",
              "This year we’re asking about concert dates, the choice of music and the membership fee. The survey has 12 questions and takes about seven minutes: {{survey_link}}",
              "It’s open until Sunday {{date}}. Your name isn’t collected, and we’ll present the results at the November meeting.",
              "With thanks,\nPaul Everard, for the committee",
            ],
          },
        },
        { p: "Seven minutes is a lot to ask, so the email shows what last year’s answers changed. If you say that names aren’t collected, check that your survey tool doesn’t record email addresses in the background." },
      ],
    },
    {
      id: "how-many",
      title: "Decide whom to ask, and how many",
      blocks: [
        { p: "Work backward from the number of answers you need. If about 100 answers would help you decide, and your past surveys were answered by 8% of people, you’d invite 1,250. Without past surveys, begin with a small batch of 200 and use its response rate to plan the rest." },
        { p: "As a rough guide, 100 answers from a random group will usually land within about 10 percentage points of the true figure, and 400 answers within about 5. So if 58 of 100 people prefer the one-person box, support in the whole group is probably somewhere between 48% and 68%. That’s enough to continue exploring the idea, though perhaps not enough to order 5,000 boxes." },
        { p: "Keep a record of who was asked, and give each person a break of two to three months between surveys. A [segment](/blog/email-segmentation) that leaves out recent invitations does this well." },
      ],
    },
    {
      id: "reminder",
      title: "Send one reminder, then stop",
      blocks: [
        { p: "Many people mean to answer and forget. One reminder after three to five days, sent only to those who haven’t responded, is reasonable for a survey with a closing date. Keep it to a few lines: say when the survey closes, repeat how long it takes, and include the link. For a single question after a purchase, skip the reminder." },
        { p: "A small reward can raise the number of answers, but it also draws people who hurry through for the prize. If you offer one, give it for any completed survey, whatever the opinion, and mention the conditions clearly." },
      ],
    },
    {
      id: "use-the-answers",
      title: "Read the answers and report back",
      blocks: [
        { p: "Return to the sentence you wrote at the start and see which side the answers support. Remember that people who respond tend to be the very pleased and the very annoyed, so the middle is often missing. Compare the answers with what you can observe, such as repeat orders, before you make an expensive change." },
        { p: "For open answers, read all of them once, then sort them into five or six themes and count each one. Contact anyone who described a problem you can solve. Finally, tell everyone who was invited what you learned and what you’ll do. Two paragraphs are enough, and including something you decided against, with the reason, makes the report more believable." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending a survey with AgentSendly",
      blocks: [
        { p: "AgentSendly has no survey form of its own, so you’d make the form in a tool such as Google Forms or Typeform and link to it. A survey for a group goes out as a [campaign](/features/campaigns), which needs a paid plan. For a question that should follow each purchase, an [automation](/features/automations) can start from an event your app sends, wait some days and then send the email." },
        { p: "When people answer by replying, the [shared inbox](/features/inbox) collects those messages so that your team can read them together. If you put answer links in a campaign, its results show the clicks on each, although a page that asks people to confirm gives you a cleaner count." },
      ],
    },
  ],
  faq: [
    ["What is a good response rate for a survey email?", "It varies so much with the audience and the length that a general figure isn’t very useful. A one-question email to recent customers will usually do far better than a long form sent to a whole list. Record your own rates and try to improve on them."],
    ["What should the subject line of a survey email say?", "Name the topic and, if it’s short, the size of the task, as in “3 questions about the invoice screen.” Avoid subject lines that hide the survey, because people feel misled when they open them. Mentioning something the reader did recently often helps."],
    ["How long should a survey be?", "For most customers, one to five questions is a comfortable length. Members and loyal users may accept ten or more when they care about the result. If people stop halfway, look at the question where they left and shorten the survey."],
    ["Does a survey email need an unsubscribe link?", "Include one when you send a survey to a group, since many countries treat such messages like marketing. A single question that belongs to a purchase may be seen differently, depending on local rules. This is general information, and a legal adviser can tell you what applies to you."],
  ],
  close: [
    "If you have a survey in mind, write the “either … or …” sentence for it now and remove every question that doesn’t serve it. You may find that one or two remain, and those can go straight into an email.",
    "People are often glad to be asked when they can see that someone will listen, and a short, honest request shows them exactly that.",
  ],
  related: ["review-request-email", "email-segmentation", "email-subject-line-best-practices"],
});
