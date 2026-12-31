import { guide } from "../types.ts";

export const post = guide({
  slug: "onboarding-email-sequence",
  keyword: "onboarding email sequence",
  title: "How to write an onboarding email sequence for your product",
  description: "Write an onboarding email sequence that follows what each user has done so far. Find the first success, map the steps, and adapt four sample emails.",
  intro: [
    "People sign up for a product because they want to get something done, and many of them stop before they reach that point. They get interrupted, they don’t have the right file at hand, or they aren’t sure what to do next. An onboarding email sequence helps them pick up where they left off, with advice that fits the step they’re on.",
    "In this guide, you’ll identify the moment when your product first proves useful, find the places where new users get stuck, and write an email for each one. The examples come from Rotaboard, an invented app that cafés use to plan staff shifts. You can apply the same method to any product that takes a few steps to set up.",
  ],
  sections: [
    {
      id: "first-success",
      title: "Find the first real success in your product",
      blocks: [
        { p: "Onboarding needs a destination, and signing up isn’t one. Look for the first moment when a user gets the result they came for. For Rotaboard, it’s publishing a schedule that the staff can see on their phones. Creating an account or adding a logo may be necessary, but neither would make a café manager say that the app has helped." },
        { p: "If you’re unsure what that moment is, compare users who stayed with users who left. Take 100 people who signed up three months ago and note what they did in their first week. Perhaps 34 of the 40 who published a schedule are still active, while only 6 of the other 60 are. That’s a strong hint that publishing is the step to aim for, although it doesn’t prove that the step alone made them stay." },
        { p: "When you can’t gather numbers yet, ask five customers when they first felt that the product was worth keeping. Their answers often agree, and they’ll give you words that you can use in the emails." },
      ],
    },
    {
      id: "find-gaps",
      title: "List the steps and see where people stop",
      blocks: [
        { p: "Next, write down every step between sign-up and that first success, and count how many people complete each one. Here’s what Rotaboard finds for 500 new accounts:" },
        {
          table: {
            head: ["Step", "Accounts that got here", "Lost since the step before"],
            rows: [
              ["Signed up", "500", "None"],
              ["Added the opening hours", "430", "70"],
              ["Added at least three staff members", "240", "190"],
              ["Built a first schedule", "205", "35"],
              ["Published it to the staff", "160", "45"],
            ],
          },
        },
        { p: "The largest loss is at the staff step, so the first helpful email should be about that. Try to learn why people stop there. In this case, managers often sign up at home in the evening, and the phone numbers they need are at work. An email the next morning, when they’re at the café, can solve the problem better than any amount of persuasion." },
        { p: "Before you write, consider whether the product itself could remove the obstacle. If Rotaboard let managers add staff by first name and fill in the numbers later, some of those 190 accounts would need no email at all." },
      ],
    },
    {
      id: "map-states",
      title: "Match each email to where the user is",
      blocks: [
        { p: "A sequence that depends only on the calendar will tell people to do things they finished yesterday. It works better to look at the user’s progress each time and send the message that belongs to the next open step. This table is all the plan you need:" },
        {
          table: {
            head: ["Where the user is", "When to write", "What the email does"],
            rows: [
              ["Has signed up", "Right away", "Points to the first step and gives a support contact"],
              ["Hasn’t added staff", "The next morning", "Makes the hardest step smaller"],
              ["Has staff but no published schedule", "Two days after the last activity", "Shows how close they are"],
              ["Has published a schedule", "The following day", "Confirms the result and suggests one next habit"],
              ["Has done nothing for a week", "Day 7", "Asks what got in the way"],
            ],
          },
        },
        { p: "Each user receives only the rows that apply to them. A quick manager might get two emails in all, while someone who struggles gets four. As a general rule, leave at least two days between messages after the first, and end the sequence within two or three weeks." },
        { p: "Pay attention to roles too. The person who created the account needs help with setup, but a barista who was invited to see their shifts needs only one short email that explains how to open the schedule. Sending the setup emails to everyone in an account is a common slip, and it puts off the very people whose cooperation the customer needs." },
      ],
    },
    {
      id: "write-sequence",
      title: "Write the emails, with four samples",
      blocks: [
        { p: "Give each email one task and one button, and link the button to the exact screen where the task happens. The first message should be brief, since the user has only just left the app. Its main purpose is to name the first step and show that help is available." },
        {
          email: {
            name: "Right after sign-up",
            subject: "Your Rotaboard account is ready",
            text: [
              "Hi {{first_name}},",
              "Your account for {{cafe_name}} is set up. The goal for this week is to publish your first schedule, and most of the work is in the first two steps: your opening hours and your staff.",
              "[Add your opening hours]",
              "It helps to have your team’s names and phone numbers nearby. If you don’t have them with you, you can start with the hours and do the rest tomorrow.",
              "Whenever something is unclear, reply to this email. It goes to our support team, and we answer on weekdays between 8 AM and 6 PM.",
              "Dario at Rotaboard",
            ],
          },
        },
        { p: "The second sample is for people who stopped at the staff step. It avoids any hint of blame and offers two easier ways to do the same thing." },
        {
          email: {
            name: "When someone is stuck on a step",
            subject: "Two quicker ways to add your team",
            text: [
              "Good morning {{first_name}},",
              "Your opening hours are saved, so the next step is adding the people who work at {{cafe_name}}. Typing in everyone’s details takes a while, and there are two ways around it.",
              "You can upload a list if you already have one in a spreadsheet. Or you can share a link with your team, and each person will fill in their own name and number.",
              "[Get the link for your team]",
              "If you’d like, send me your list in any form, even as a photo of the sheet on the wall. I’ll add the names for you.",
              "Dario at Rotaboard",
            ],
          },
        },
        { p: "After the first success, it’s good to say plainly what the user achieved and what happens next. Resist the urge to present ten more features here. One suggestion that builds on what they’ve done is enough." },
        {
          email: {
            name: "After the first success",
            subject: "Your team can see the schedule",
            text: [
              "Hi {{first_name}},",
              "Your schedule for the week of {{week_start}} is published, and {{staff_count}} people can now see their shifts. They’ll get a message by themselves if you change something.",
              "When you plan the next week, you can copy this one and adjust it, which usually takes much less time than starting over:",
              "[Copy to next week]",
              "Has anyone on your team had trouble opening the schedule? Reply with their name and we’ll help them directly.",
              "Dario at Rotaboard",
            ],
          },
        },
        { p: "The last sample goes to people who haven’t been back for a week. Its aim is to learn something, so it asks a question that can be answered in a few words. The replies often show problems that no report would reveal." },
        {
          email: {
            name: "After a quiet week",
            subject: "What got in the way?",
            text: [
              "Hi {{first_name}},",
              "You opened a Rotaboard account last week and haven’t published a schedule yet. I’d like to understand why, because it may be something we can fix.",
              "Was a step confusing, was a feature missing, or was it a busy week? A single line in reply is plenty.",
              "If you’d like company while you set it up, we can do it together on a 20-minute call: [choose a time]. And if you’ve decided that Rotaboard isn’t right for you, let me know and I’ll stop these emails.",
              "Dario at Rotaboard",
            ],
          },
        },
      ],
    },
    {
      id: "connect-to-trial",
      title: "Fit the sequence around a trial and other mail",
      blocks: [
        { p: "If your product has a free trial, its end date runs alongside onboarding, and the two can easily collide. A user who hasn’t set anything up yet gains little from an email that asks them to pay. For these people, it may be fairer to extend the trial by a week and keep helping. For those who’ve reached the first success, the invitation to pay makes sense, and the guide on [writing an upgrade email](/blog/upgrade-email) shows how to phrase it." },
        { p: "Check what else a new user receives as well. Address confirmations, invitations from colleagues and receipts all arrive in the same few days. Put yourself on the list as a test user and look at one week of your own inbox. If three messages came on the first day, try moving the tips into the product, where people can read them as they work." },
        { p: "Newsletters can wait until onboarding is over. When you later introduce other regular mail, the overview of [email marketing for a SaaS](/blog/saas-email-marketing) helps you see how the parts connect." },
      ],
    },
    {
      id: "check-progress",
      title: "Check that it helps people finish",
      blocks: [
        { p: "Return to the list of steps and compare the counts before and after you launched the emails. Rotaboard had 160 published schedules from 500 sign-ups, which is 32%. If the next 500 sign-ups lead to 190, or 38%, something has improved. Other changes may have contributed, so if you have enough new users, hold the emails back from a random one in ten and compare the two groups." },
        { p: "Look at each email by the step it supports. The message about adding staff should be judged by how many people add staff within two days of receiving it. Clicks alone can mislead you, because a person may read the advice and then open the app from their phone." },
        { p: "Reread the sequence each time the product changes. An email that describes a button that has moved is worse than none, since new users will assume that they’re the ones who made a mistake." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Building an onboarding sequence with AgentSendly",
      blocks: [
        { p: "With AgentSendly, your app reports progress by sending events such as `staff_added` or `schedule_published`. An [automation](/features/automations) can start with sign-up, wait, and then split people into two paths depending on what you know about them. You can also choose the event that ends it early, so someone who publishes a schedule gets no more reminders. Sending requires a paid plan, though you can build the whole sequence on Free first." },
        { p: "The questions in the last sample only work if someone reads the answers. The shared [Inbox](/features/inbox) collects replies to your automations, so the person on support that day can see which email the user was answering." },
      ],
    },
  ],
  faq: [
    ["What’s the difference between a welcome series and an onboarding sequence?", "A welcome series introduces your business to a new subscriber, and everyone usually gets the same emails. An onboarding sequence helps a new user get a product working, so it changes with their progress. A software company with a newsletter may need both, for different people."],
    ["How long should an onboarding email sequence be?", "Plan for as many emails as there are steps where people get stuck, which often means three to six. Most users will receive fewer than that. Two or three weeks is a reasonable limit, because someone who hasn’t started by then needs a different kind of conversation."],
    ["Can I run onboarding emails without tracking what users do?", "Yes, although they’ll be less precise. Write emails that stay useful whatever the reader has finished, for example by answering a common question in each one. Adding even one signal, such as whether the main step is complete, will make a clear difference."],
    ["Who should onboarding emails come from?", "Use the name of someone who’ll really see the replies, such as a founder in a small company or a member of the support team in a larger one. New users often have a question they haven’t asked, and a personal sender makes it easier to write. Make sure that holidays are covered."],
  ],
  close: [
    "As a first step, count how many of last month’s new users reached each stage of your setup. The largest drop shows you which email to write first, and that one message may do more than a full sequence sent without this information.",
    "New users chose your product because they hoped it would help, and a timely word from you can get them there.",
  ],
  related: ["welcome-email-series", "upgrade-email", "saas-email-marketing"],
});
