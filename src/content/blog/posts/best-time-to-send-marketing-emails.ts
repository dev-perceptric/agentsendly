import { guide } from "../types.ts";

export const post = guide({
  slug: "best-time-to-send-marketing-emails",
  keyword: "best time to send marketing emails",
  title: "How to find the best time to send marketing emails",
  description: "Find the best time to send marketing emails to your own readers: choose a sensible first slot, handle time zones, and run a fair test with simple math.",
  intro: [
    "If you search for the best time to send marketing emails, you’ll find many confident answers that disagree with each other. Each study describes the senders it looked at, and your readers may live quite differently from theirs. The time that works for a restaurant’s Friday menu is unlikely to suit a payroll company.",
    "The good news is that you can find a suitable time for your own list with a little reasoning and one well-planned test. This guide helps you choose a first slot today, set up a comparison you can trust, and decide when to stop testing and move on to things that matter more.",
  ],
  sections: [
    {
      id: "what-timing-can-do",
      title: "What timing can and can’t do for you",
      blocks: [
        { p: "Timing influences whether your email is near the top of the inbox when someone has a moment to read. That’s a real benefit, though usually a modest one. A relevant offer sent at an average hour will nearly always do better than a dull one sent at the ideal hour." },
        { p: "There are cases where the hour matters a great deal. An invitation to tonight’s event, a sale that ends at midnight and a lunch menu all lose their value within hours. For a monthly newsletter that people read when they feel like it, the difference between Tuesday and Thursday may be too small to measure. Knowing which kind of email you send tells you how much effort the question deserves." },
        { p: "Reading time and delivery time are also different things. Many people see an email hours after it arrives, so look at when your readers act as well as when you press Send." },
      ],
    },
    {
      id: "first-slot",
      title: "Choose a first slot from your readers’ day",
      blocks: [
        { p: "Start with a picture of an ordinary weekday for the person you write to. Find a moment when they check email and can also do what you’re asking. Someone may read your message on the bus, but if the next step is a long form, they’ll probably need to be at a desk." },
        { p: "The suggestions below come from reasoning about people’s routines. Consider them first guesses for your own test, since they aren’t based on measured results." },
        {
          table: {
            head: ["Who you write to", "A reasonable first slot", "The thinking behind it"],
            rows: [
              ["Office workers, about their job", "Tuesday to Thursday, mid-morning", "The early rush is over, and they’re at a computer"],
              ["Teachers", "After 16:00, or Sunday late afternoon", "Lessons fill the day, and planning often happens later"],
              ["Restaurant and shop owners", "Mid-afternoon on a slower day", "Mornings go to deliveries, and evenings to customers"],
              ["Parents buying for the home", "Weekday evening, after 20:00", "Children are often asleep, and there’s time to browse"],
              ["People planning a weekend", "Thursday, late morning to early evening", "Plans are still open, but the weekend feels close"],
              ["Software developers", "A weekday, late morning", "Many keep the first hours free for focused work"],
            ],
          },
        },
        { p: "Your own records can improve the guess. Look at the hours when orders come in, when people book, or when the last few campaigns got their clicks. If half of your orders arrive between 19:00 and 22:00, an email at 18:30 is a sound place to begin." },
      ],
    },
    {
      id: "time-zones",
      title: "Take time zones into account",
      blocks: [
        { p: "A perfect hour in one city can be the middle of the night in another. Before you choose a time, find out roughly where your readers live. Shipping addresses, a country field or the visitor report of your website will give you a good enough picture." },
        { p: "Imagine a list with 60% of its readers in New York, 25% in London and 15% in Sydney. In January, 9:00 in New York is 14:00 in London, so one send reaches both during working hours. In Sydney it’s already 1:00 the next morning, so those readers would find the email under everything else that arrived overnight." },
        {
          list: [
            "**If nearly everyone lives within three hours of each other,** use one send and choose the hour for the largest group.",
            "**If a sizable group lives far away,** make a separate segment for it and schedule its email for the same local hour.",
            "**If readers are spread around the world and the email isn’t urgent,** one send is often fine, because no hour suits everybody.",
          ],
        },
        { p: "Clock changes catch many people out. The United States, Europe and Australia change their clocks on different dates, so the gap between two cities can shift for a few weeks. Check scheduled sends in March, April, October and November with particular care." },
      ],
    },
    {
      id: "set-up-a-test",
      title: "Set up a fair test",
      blocks: [
        { p: "Comparing last Tuesday’s campaign with this Thursday’s tells you little, because the subject and the content were different too. A fair test changes the time and keeps everything else the same." },
        {
          steps: [
            "**Write down the question.** For example: “Do our readers click more when the email arrives at 9:00 or at 19:00?” Test hours far apart, since the difference between 9:00 and 10:00 is likely to be tiny.",
            "**Split the list at random.** In a spreadsheet, give each contact a random number, sort by it, and label the first half A and the second half B. Splitting by sign-up date or alphabet can put different kinds of people in each group.",
            "**Send the same email on the same day.** Use the same subject line and sender for both groups, and change only the hour.",
            "**Choose the measure beforehand.** Clicks are a good choice, or orders if you have enough of them. Opens are too uncertain, because some apps load pictures at their own times.",
            "**Wait 72 hours before counting.** The group that received its email later needs an equal chance to respond, so count clicks within three days of each group’s own send.",
            "**Repeat it over four or five campaigns.** Swap the groups each time, so that A gets the morning once and the evening next.",
          ],
        },
        { p: "Avoid holidays, big sales and weeks with unusual news about your company. If you can’t avoid them, run the test one extra time and leave the odd week out." },
      ],
    },
    {
      id: "read-the-result",
      title: "Read the result without fooling yourself",
      blocks: [
        { p: "Small differences appear by chance, even when both groups get the email at the same moment. A quick calculation helps you tell chance from a real pattern. For two groups of equal size, add up the clicks from both, take the square root and double it. If the gap between the groups is larger than that number, it’s probably real." },
        { p: "Chalkline, an invented publisher of lesson plans, sends to 4,000 teachers at 9:00 and to another 4,000 at 19:00. The morning group clicks 104 times and the evening group 124 times. The evening looks better by 20 clicks. The total is 228, its square root is about 15, and doubling that gives 30. A gap of 20 is smaller, so this one test doesn’t settle the matter." },
        {
          table: {
            head: ["After", "Morning clicks", "Evening clicks", "Gap", "Gap needed", "Conclusion"],
            rows: [
              ["1 campaign", "104", "124", "20", "About 30", "Too early to say"],
              ["5 campaigns", "520", "620", "100", "About 68", "Evening is probably better"],
            ],
          },
        },
        { p: "After five campaigns with the same pattern, the evidence is much stronger. This rule is a rough guide that works when only a small share of people click, which is true of most email. Count each person once per campaign, because one enthusiastic reader who clicks nine times would distort a small test." },
        { p: "If the gap stays small after five rounds, that’s a useful answer too. It means both hours suit your readers about equally well, and you can choose the one that’s easier for your team." },
      ],
    },
    {
      id: "small-list",
      title: "What to do when your list is small",
      blocks: [
        { p: "With 300 subscribers, a test like this would need a year or more to show anything. It’s better to choose a sensible slot from your readers’ routine and keep it steady for three months. People get used to a letter that arrives every Thursday, and that habit has a value of its own." },
        { p: "You can also ask. Add one line to an issue, such as “When do you usually read this letter?”, and invite people to reply. Ten answers aren’t a study, but if eight of them mention Sunday morning, you’ve learned something worth trying." },
      ],
    },
    {
      id: "practical-details",
      title: "Small details that make a difference",
      blocks: [
        {
          list: [
            "**Try a few minutes past the hour.** Many campaigns are scheduled for exactly 9:00 or 10:00. Choosing 9:10 may keep yours from arriving in the middle of a crowd.",
            "**Send when someone can respond.** If readers are likely to reply with questions, avoid a Friday evening unless a colleague is there to answer.",
            "**Leave room for a mistake.** A campaign that starts at 10:00 gives you time to check the last details that morning and to react if a link is broken.",
            "**Remember what else you send.** A promotion that lands an hour after an automatic reminder can feel like too much, so look at the whole day.",
          ],
        },
        { p: "How often you write generally affects your results more than the hour does. If you haven’t settled that yet, start with [how to choose your email cadence](/blog/email-cadence)." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Testing send times with AgentSendly",
      blocks: [
        { p: "Save the letter A or B in a field when you import your contacts, and make a [segment](/features/segments) for each. You can then create one campaign per segment, with the same design, and schedule them for different hours. Campaigns need a paid plan and can be scheduled up to 30 days ahead. The same approach works for a country or time zone field." },
        { p: "The results of each campaign show who clicked, and the page on [analytics](/features/analytics) explains how opens and clicks are counted. AgentSendly doesn’t choose a send time for you, so the comparison from this guide is something you’d work out yourself." },
      ],
    },
  ],
  faq: [
    ["What is the best day to send marketing emails?", "There’s no single best day for everyone. For business readers, the middle of the week is a common starting point, because Mondays are often full and Fridays wind down early. Shops and event organizers may do better near the weekend, so test two days with your own list."],
    ["Is it bad to send marketing emails on weekends?", "It depends on what you offer. Weekend emails can suit hobbies, family activities and food, since people have time for them. For work topics they’re more likely to be skipped or buried by Monday, although some managers and teachers do plan on Sunday."],
    ["What time should I send emails to people in different time zones?", "Aim for the same local hour in each region if your list is large enough to divide. If you can only send once, pick the hour that falls within the day for most readers. Emails with a deadline should always name the time zone."],
    ["How often should I test my sending time?", "Once a year is enough for most senders, or when your audience changes a lot, for example after you enter a new country. Between tests, keep the slot steady. Subject lines and content usually offer more room for improvement."],
  ],
  close: [
    "A practical next step is to look at the hours of your last 50 orders or sign-ups and choose one slot that comes shortly before the busiest stretch. Use it for the next four campaigns, and note the clicks for each one.",
    "Your readers will show you what suits them over time, and a steady, reasonable hour will serve you well while you find out.",
  ],
  related: ["email-cadence", "email-subject-line-best-practices", "email-segmentation"],
});
