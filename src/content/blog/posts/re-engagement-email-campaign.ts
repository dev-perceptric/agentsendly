import { guide } from "../types.ts";

export const post = guide({
  slug: "re-engagement-email-campaign",
  keyword: "re-engagement email campaign",
  title: "Re-engagement email campaign: how to win back subscribers",
  description: "Find the subscribers who’ve gone quiet, send them three considerate emails, and decide who stays on your list. With samples and a worked example.",
  intro: [
    "Every mailing list has people who stopped paying attention some time ago. They may have changed jobs, lost interest in the topic or started using another address. A re-engagement email campaign asks these quiet subscribers whether they’d still like to hear from you, and it lets you say goodbye to those who don’t answer.",
    "Doing this has two benefits. You’ll win back some readers who had drifted away, and the rest of your mail goes to people who want it, which mailbox providers take into account when they decide where your messages land. This guide helps you define “quiet” for your own list, write three emails, and handle what comes after.",
  ],
  sections: [
    {
      id: "define-quiet",
      title: "Decide what “quiet” means for your list",
      blocks: [
        { p: "The right definition depends on how often you write. Somebody who has ignored 25 weekly newsletters has made a choice, while somebody who missed two quarterly ones may have been on holiday. Think in terms of missed emails as well as months." },
        {
          table: {
            head: ["How often you send", "Consider people quiet after", "Emails they’ll have missed"],
            rows: [
              ["Daily", "2 to 3 months", "60 to 90"],
              ["Weekly", "4 to 6 months", "About 17 to 26"],
              ["Monthly", "9 to 12 months", "9 to 12"],
              ["A few times a year", "18 months or more", "4 or more"],
            ],
          },
        },
        { p: "These are starting points that you can adjust for your business. A company that sells mattresses can expect customers to be silent for years, so a purchase or a visit in that time should count as much as a click." },
        { p: "Choose the signals with care too. Opens are unreliable in both directions, because Apple’s mail app can load pictures for messages nobody reads, and other apps block the pictures for people who read every word. Clicks, replies, purchases and sign-ins are firmer evidence. If a person has done any of these recently, leave them out, even if they never seem to open an email." },
      ],
    },
    {
      id: "before-sending",
      title: "Check a few things before you write to them",
      blocks: [
        { p: "Quiet subscribers are the riskiest part of a list. Some addresses have been closed, and some people have forgotten who you are and may press the spam button. A little preparation keeps those risks small." },
        {
          steps: [
            "**Rule out a delivery problem.** If the whole group stopped responding in the same week, or most of them use one mailbox provider, your emails may be landing in spam. In that case, [fix the delivery](/blog/how-to-stop-emails-going-to-spam) first, because these people haven’t lost interest at all.",
            "**Remove the addresses you shouldn’t write to.** Take out anyone who unsubscribed, complained or bounced for good. The guide to [cleaning your email list](/blog/email-list-cleaning) covers this step.",
            "**Leave out people you haven’t contacted in years.** If the list has been silent for two or three years, many people won’t remember giving permission. Consider letting those addresses go.",
            "**Divide a large group.** Send to the people who became quiet most recently, and work backward from there. If you have 9,000 names, batches of 1,000 a day let you stop early if bounces or complaints rise.",
          ],
        },
        { p: "Google asks senders to keep the spam rate shown in Postmaster Tools below 0.10% and to avoid ever reaching 0.30%, according to its [sender guidelines](https://support.google.com/a/answer/81126). A quiet group can push you toward that limit faster than your regular readers would, which is why smaller batches are wise." },
      ],
    },
    {
      id: "find-reason",
      title: "Think about why they went quiet",
      blocks: [
        { p: "An email that says “We miss you” tells the reader about your feelings, though they’re more interested in what’s in it for them. You’ll write a better message if you have some idea of why people drifted away. Look at when they joined, what they signed up for and what they last clicked." },
        { p: "You’ll often find a few recognizable groups. Some came for a single discount or download and had no further plans. Others were interested in one topic that you no longer cover much. A third group liked your emails but received too many of them, and these people are the easiest to win back because you can offer a lower frequency." },
        { p: "If your list is large enough, write a slightly different first email for the two biggest groups. With a smaller list, one version is fine, as long as it offers a choice that covers the likely reasons." },
      ],
    },
    {
      id: "three-emails",
      title: "Write three emails over about three weeks",
      blocks: [
        { p: "The examples are from Tern & Tide, an imaginary magazine about coastal walks with a weekly newsletter. The first email offers something worth coming back for. It sums up what the reader missed and mentions the choice of a monthly edition." },
        {
          email: {
            name: "Email 1: show what they’ve missed",
            subject: "The five walks our readers liked most this year",
            text: [
              "Hi {{first_name}},",
              "It’s been a while since you last looked at one of our letters, so here are the five routes that readers saved most often this year. They run from a flat hour beside an estuary to a full day on the cliffs, and each has a map you can print.",
              "[See the five walks]",
              "If a letter every week is more than you have time for, you can switch to one a month. It has the best route and the tide tables, and nothing else:",
              "[Send me the monthly letter instead]",
              "You don’t need to do anything if you’re happy with things as they are, though a click helps us know that you’re still reading.",
              "Nuala, editor of Tern & Tide",
            ],
          },
        },
        { p: "The second email goes out about a week later to those who didn’t respond. It asks the question directly and makes each answer a single click. A plain design without large pictures suits it, because the message is a personal question." },
        {
          email: {
            name: "Email 2: ask directly",
            subject: "Would you still like our letters?",
            text: [
              "Hi {{first_name}},",
              "You joined our list in {{signup_month}}, and we haven’t seen a click from you in some months. That’s perfectly all right, and we’d like to send you only what you want. Which of these fits best?",
              "[Keep sending me the weekly letter]",
              "[Once a month is enough]",
              "[Please take me off the list]",
              "If something about the letters stopped being useful to you, I’d be grateful to hear what it was. You can reply to this email, and your answer will come to me.",
              "Nuala",
            ],
          },
        },
        { p: "The third email arrives ten days or so after the second. It says that the letters will stop, gives a date, and offers a way to stay. Avoid making anyone feel guilty here, since a reader who leaves on good terms may well return." },
        {
          email: {
            name: "Email 3: say goodbye politely",
            subject: "We’ll stop our letters to you on {{end_date}}",
            text: [
              "Hi {{first_name}},",
              "We haven’t heard from you, so we’ll take this address off our list on {{end_date}}. You won’t need to do anything.",
              "If you’d rather stay, this button keeps your letters coming:",
              "[Keep me on the list]",
              "All our routes remain free to read on the website, and you can sign up again there whenever you like. Thank you for reading, and we wish you many good walks.",
              "Nuala and everyone at Tern & Tide",
            ],
          },
        },
      ],
    },
    {
      id: "after-the-campaign",
      title: "Follow through on what people chose",
      blocks: [
        { p: "The campaign only helps if you act on the result. Anyone who clicked a link to stay goes back to the regular list, and anyone who asked for the monthly letter should get exactly that from the next issue onward. Give returning readers something good soon, because one more dull month could lose them for a second time." },
        { p: "Those who didn’t respond should stop receiving your marketing. This can feel uncomfortable when you’ve worked hard to grow the list, but these addresses have cost you money and attention without giving anything back. Mark them as inactive instead of deleting the record completely, so that a later import doesn’t add them again by accident. If your privacy policy says that you erase data after a certain time, follow that." },
        { p: "Remember that these people may still be customers. Receipts, security notices and other messages they need should continue as before, since you’ve only ended the marketing." },
      ],
    },
    {
      id: "count-results",
      title: "Judge the result with realistic numbers",
      blocks: [
        { p: "Count the people who came back and stayed active, because a single click during the campaign may be curiosity. Suppose Tern & Tide writes to 2,000 quiet subscribers. Over the three emails, 130 click to stay, 90 choose the monthly letter and 160 unsubscribe. The other 1,620 don’t respond and are taken off the list." },
        { p: "That’s 220 readers won back, or 11%. Three months later, the editor checks how many of the 220 have clicked something since, and finds 140. This second figure is the one to compare when the campaign runs again, since it shows whether people found a reason to stay." },
        { p: "Your list will be smaller afterward, and the percentages in your reports will rise because the total has fallen. To see the true effect, follow the plain number of people who click each month. That number should hold steady or grow." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Running a re-engagement campaign with AgentSendly",
      blocks: [
        { p: "In AgentSendly, a [segment](/features/segments) can find people who haven’t opened or clicked anything in a period you set, and it stays up to date on its own. You can send your first email to that segment as a campaign, and exclude anyone who bought recently if you store that in a field. Contacts don’t affect the price, so there’s no rush to remove people for reasons of cost." },
        { p: "For the follow-ups, a click on one of your links can start an [automation](/features/automations), such as a short thank-you to people who decide to stay. Both campaigns and automations need a paid plan for sending. Anyone who unsubscribes is skipped from then on, even if the same address appears in a later import." },
      ],
    },
  ],
  faq: [
    ["How often should I run a re-engagement campaign?", "Once or twice a year is enough for most lists. If you send several times a week, you could turn it into an automatic process that starts when a person has been quiet for a set time. That way the group stays small, and you never face thousands of silent addresses at once."],
    ["Is it better to delete inactive subscribers or keep them?", "Stop sending them marketing, and keep a minimal record that marks the address as inactive. Continuing to write to people who never respond can harm your reputation with mailbox providers. A record prevents them from being added again, but keep only what your privacy policy allows."],
    ["Should I offer a discount to win people back?", "It can work for a shop, particularly for people who’ve bought before. Try the first email without one, since some readers return because the content is useful. If you do use an offer, see whether those customers buy again later at the normal price."],
    ["What’s a good result for a re-engagement campaign?", "It depends on how long people have been quiet and how you define it, so a general figure wouldn’t tell you much. Use your first campaign as the baseline and try to improve on it. Even when few people return, the cleaner list is a worthwhile result."],
  ],
  close: [
    "You can begin today by counting how many people on your list haven’t clicked, replied or bought anything in the past six months. That number will tell you whether you need a campaign now or can plan one for later in the year.",
    "Some readers will come back and others will leave, and both outcomes bring you closer to a list of people who are glad to hear from you.",
  ],
  related: ["email-list-cleaning", "email-segmentation", "how-to-stop-emails-going-to-spam"],
});
