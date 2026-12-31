import { guide } from "../types.ts";

export const post = guide({
  slug: "email-cadence",
  keyword: "email cadence",
  title: "How to choose your email cadence",
  description: "Choose an email cadence your readers welcome and your team can keep: starting points, a weekly limit, sample emails for a change and signs to watch.",
  intro: [
    "Your email cadence is the rhythm of the messages people receive from you: how often they come, how they’re spaced, and how the different kinds fit together. A good rhythm keeps you in readers’ minds without wearing out their patience, and it’s one your team can keep up in a busy month.",
    "There isn’t one correct number for everyone. In this guide, you’ll work out a sensible starting point from your readers and your resources, set a limit that covers all your emails together, and learn how to change the pace without surprising anyone.",
  ],
  sections: [
    {
      id: "count-everything",
      title: "First, count what people receive now",
      blocks: [
        { p: "Many companies think of cadence as the newsletter schedule. A customer sees much more than that, including order updates, reminders, automatic follow-ups and product news. Before you decide on a number, find out what a real person received from you last month." },
        { p: "Choose three contacts: a new subscriber, a regular customer and someone who hasn’t bought for a long time. Look up each one in your email logs and write down every message with its date. Halden Coffee, a fictional roaster, did this and found that a new customer had received 11 emails in 16 days. No single email was a mistake, but the welcome series, a promotion, two review requests and the weekly letter had all arrived together." },
        { p: "Sort what you find into expected messages, such as receipts, and those you choose to send. People rarely mind the first kind. Your cadence decisions concern the second." },
      ],
    },
    {
      id: "starting-point",
      title: "Find a starting point",
      blocks: [
        { p: "The right pace follows from how often something useful happens for the reader. People buy bread every few days and a mattress every ten years, so a bakery has more reasons to write than a bed shop. Here are some reasonable starting points, based on that thinking, which you can adjust once you see your own results." },
        {
          table: {
            head: ["Kind of sender", "Starting cadence", "Reason to go higher", "Reason to go lower"],
            rows: [
              ["Shop with frequent purchases", "Once a week", "New products or stock every few days", "The same offers keep returning"],
              ["Shop with rare purchases", "Once or twice a month", "Useful advice for owners between purchases", "Most readers have only recently bought"],
              ["Software company", "Once or twice a month, plus onboarding", "Frequent releases that change daily work", "Users already get many notifications"],
              ["Consultant or local service", "Once a month", "Regular insight people reply to", "Little time to write"],
              ["Publisher or creator", "Weekly", "Readers signed up for daily news", "Quality falls under the pressure"],
              ["Nonprofit", "Monthly, and more often during an appeal", "An urgent campaign with real news", "Every message asks for money"],
            ],
          },
        },
        { p: "Next, consider your own capacity. Estimate the hours one good email takes, including design and checking, and compare that with the time you have. If an issue takes five hours and you can spare six in a month, monthly is the honest answer, even if your readers would welcome more." },
        { p: "Finally, compare the result with what you promised at sign-up. If the form said “monthly,” keep to it until you’ve asked or told people otherwise." },
      ],
    },
    {
      id: "set-a-limit",
      title: "Set a limit that covers all your emails",
      blocks: [
        { p: "Once several people or automations send email, each one can seem reasonable while the total becomes too much. A shared limit solves this. It says how many optional emails one person may get in a week and which ones go first when there’s a conflict." },
        {
          steps: [
            "**Choose the limit.** Two optional emails in any seven days is a cautious start for a sender with a weekly newsletter. Receipts, security notices and other messages people need don’t count.",
            "**Rank your emails.** Halden Coffee puts messages about a person’s own activity first, such as a subscription that’s about to renew. Its weekly letter comes second, and promotions come last.",
            "**Protect new subscribers.** Leave people out of regular campaigns while they’re in your welcome series, so they meet you through one conversation.",
            "**Keep one shared calendar.** Every planned email goes in it with its date and audience, and each automation has a line describing when it sends.",
            "**Name a person who decides.** When marketing and support both want Thursday, somebody has to choose, and it’s easier if everyone knows who that is.",
          ],
        },
        { p: "Some tools enforce such a limit for you. If yours doesn’t, a segment that leaves out people who were emailed in the last two or three days achieves much of the same effect." },
      ],
    },
    {
      id: "spacing-series",
      title: "Space the emails in a series",
      blocks: [
        { p: "Automatic series need their own rhythm, since the reader’s interest changes quickly after they do something. It’s usually strongest on the first day, so messages can be closer together at the beginning and further apart later. For a welcome series, the first email might go out at once, with others on days 2, 5 and 10." },
        { p: "Tie the spacing to what the reader needs to do between two emails. If the first one asks someone to import a file, a second email the next morning may arrive before they’ve had a chance to do it. Also let people leave the series when they reach its goal. The guides to [welcome series](/blog/welcome-email-series) and [drip campaigns](/blog/drip-campaign) explain this step by step." },
      ],
    },
    {
      id: "change-the-pace",
      title: "Change the pace without surprising people",
      blocks: [
        { p: "If you want to write more often, tell readers beforehand and give them a choice. This matters most when the change is large, such as going from monthly to weekly." },
        {
          email: {
            name: "Announcing a more frequent newsletter",
            subject: "Our coffee letter goes weekly in April",
            text: [
              "Hi {{first_name}},",
              "Until now, you’ve heard from us once a month. From Thursday 1 April, we’ll send a shorter letter each week, with one brewing tip and the beans we’re roasting.",
              "If once a month suits you better, choose it here and you’ll get a summary at the end of each month: {{monthly_link}}",
              "If weekly sounds good, you’re all set, and the first one arrives on Thursday.",
              "Thank you for reading,\nSigne, Halden Coffee",
            ],
          },
        },
        { p: "The monthly choice keeps people who would otherwise unsubscribe. Offer it only if you’ll really prepare that version, for example by joining four short tips into one email." },
        { p: "Before a busy period, such as the weeks before the holidays, it also helps to let people skip a topic while they stay on the list:" },
        {
          email: {
            name: "Offering a pause before a busy season",
            subject: "Would you like to skip our holiday emails?",
            text: [
              "Hi {{first_name}},",
              "Between 22 November and 20 December, we’ll write more often than usual, about twice a week, because gift boxes sell out and delivery dates get tight.",
              "If you’d rather not receive those, press this link: {{skip_link}}. You’ll still get our regular letter on Thursdays, and everything returns to normal in January.",
              "Warm wishes,\nSigne, Halden Coffee",
            ],
          },
        },
        { p: "After a long silence, reintroduce yourself before you return to a regular schedule. A short note reminds people why they’re on your list:" },
        {
          email: {
            name: "Returning after several months",
            subject: "The Halden Coffee letter is back",
            text: [
              "Hi {{first_name}},",
              "You signed up for our letter a while ago, and we haven’t written since last summer. We moved the roastery to a larger building, and that took all of our attention.",
              "We’re settled now and plan to write once a month, on the first Thursday. The next letter compares three ways to make iced coffee.",
              "If you’re no longer interested, you can unsubscribe here, and we’ll understand: {{unsubscribe_link}}",
              "It’s good to be writing to you again,\nSigne",
            ],
          },
        },
        { p: "Send a message like this to your most recent subscribers first and watch for bounces, because some older addresses will have closed in the meantime." },
      ],
    },
    {
      id: "weigh-the-numbers",
      title: "Weigh what more email brings and costs",
      blocks: [
        { p: "More emails nearly always produce more clicks in total, which can make a higher cadence look like an easy win. The cost appears more slowly, as people leave or stop paying attention. Put both on one page before you decide." },
        {
          table: {
            head: ["In one month, 5,000 subscribers", "Monthly", "Weekly"],
            rows: [
              ["Emails per person", "1", "4"],
              ["Clicks per email", "150", "90"],
              ["Clicks in total", "150", "360"],
              ["Unsubscribes in total", "10", "60"],
              ["Hours of work", "5", "12"],
            ],
          },
        },
        { p: "In this example, weekly email brings 210 more clicks for 50 more unsubscribes and seven more hours. If Halden Coffee gains 100 new subscribers a month, the list still grows and the change may be worth it. If it gains only 30, the list shrinks every month, and a pace of twice a month might be the better balance." },
        { p: "Run a new cadence for at least two or three months before you judge it. The first weeks often look worse than what follows, because people who were ready to leave do so at the first change." },
      ],
    },
    {
      id: "signs",
      title: "Signs that the rhythm needs adjusting",
      blocks: [
        {
          list: [
            "**Unsubscribes rise with every email, and clicks fall.** You’re probably writing too often or repeating yourself. Reduce the pace for a month and compare.",
            "**People mention frequency when they leave.** Add a “less often” choice to the unsubscribe page if your tool allows it.",
            "**Spam reports increase after a campaign.** Readers may have forgotten you. This can come from too many emails, and also from long gaps between them.",
            "**You’re struggling to fill each issue.** Readers can usually tell. Moving from weekly to every other week often improves the content enough to make up for the smaller number.",
          ],
        },
        { p: "Your most loyal readers may enjoy more email while others want less. Once you have enough data, you can send at two speeds: active readers get everything, and people who haven’t clicked for a few months get only the best of it." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Keeping a steady cadence with AgentSendly",
      blocks: [
        { p: "On a paid plan, you can schedule [campaigns](/features/campaigns) up to 30 days ahead, so a month of regular emails can be ready before it starts. AgentSendly doesn’t apply a weekly limit for each person automatically. You can come close by making a [segment](/features/segments) of people who were sent something in the last few days and leaving it out of a campaign." },
        { p: "The page for each contact shows the last 50 emails you sent them, which makes the count at the beginning of this guide quick to do. For a monthly option, keep a separate list and add the people who ask for it." },
      ],
    },
  ],
  faq: [
    ["How often should I send marketing emails?", "Once or twice a month is a safe start for most small businesses, and weekly suits those with regular news or frequent purchases. Begin at the lower end and increase when you have more to say. It’s easier to add emails later than to win back people who left."],
    ["Is it better to send too many or too few emails?", "Both have a cost. Too many lead to unsubscribes and complaints, while long gaps cause people to forget that they signed up. If you’re uncertain, a modest schedule that you can keep all year is the more forgiving choice."],
    ["Should every subscriber get the same number of emails?", "They don’t have to. New subscribers, active customers and people who’ve lost interest have different needs, so a different pace for each can make sense. Start with one schedule for everyone and split it once you can see clear differences."],
    ["What’s the difference between email cadence and frequency?", "Frequency is the number of emails in a period, such as four a month. Cadence also covers their spacing, order and combination. Four emails spread over four Thursdays and four emails in one week have the same frequency but a very different effect on the reader."],
  ],
  close: [
    "To begin, look up one customer and list every email they received from you in the past 30 days. Read the list from their side, and note which messages you’d have been happy to do without.",
    "From there, small adjustments are enough. A rhythm that respects people’s time gives them a good reason to stay with you.",
  ],
  related: ["best-time-to-send-marketing-emails", "email-segmentation", "how-to-create-a-newsletter"],
});
