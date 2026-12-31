import { guide } from "../types.ts";

export const post = guide({
  slug: "ip-warming",
  keyword: "ip warming",
  title: "IP warming: how to warm up a new domain or IP address",
  description: "A practical IP warming plan for new domains and addresses: who to write to first, a day-by-day schedule to copy, and what to do when results slip.",
  intro: [
    "IP warming means raising the amount of email you send from a new address little by little, so mailbox providers have time to learn that people want it. The same approach applies to a new domain, and for most senders today the domain is the part that needs it.",
    "In this guide you’ll work out what you need to warm up, prepare the right groups of readers, and follow a schedule for a list of 40,000 people that you can scale to your own. You’ll also find clear signs for when to continue, when to hold and when to step back.",
  ],
  sections: [
    {
      id: "ip-or-domain",
      title: "Work out what you’re warming up",
      blocks: [
        { p: "Every email arrives with two identities. The **IP address** is the numeric address of the server that sent it, and the **domain** is the name in your From address and signature. Providers keep an opinion about each of them. A new one has no history, so a large first send looks risky even when the content is perfectly good." },
        { p: "Whether the IP matters to you depends on who else uses it. On a **shared IP**, your email service sends for many customers from the same addresses, so there’s already a steady flow and the service looks after it. On a **dedicated IP**, all the email is yours, and its reputation begins at nothing." },
        {
          table: {
            head: ["What’s changing", "Warm up the IP?", "Warm up the domain?"],
            rows: [
              ["New domain or subdomain, shared IP", "No, your service handles it", "Yes"],
              ["Same domain, new dedicated IP", "Yes", "It has a history, so go gradually and watch it"],
              ["New domain and new dedicated IP", "Yes", "Yes, one schedule covers both"],
              ["Same domain, moving to another service with shared IPs", "No", "A short, gentle move over one to two weeks is wise"],
              ["Same setup after several months of silence", "Yes, if it’s dedicated", "Yes, treat it almost like a new one"],
            ],
          },
        },
        { p: "If you send fewer than a few hundred emails a day, you probably don’t need a formal schedule. Start with real, wanted email, let it grow with your business, and avoid one sudden large send early on." },
      ],
    },
    {
      id: "prepare",
      title: "Prepare before the first email",
      blocks: [
        { p: "Warming up shows providers how people react to you, so weaknesses in your setup become part of the first impression. Spend a day on these preparations before you begin." },
        {
          steps: [
            "**Finish your domain records.** SPF, DKIM and DMARC should all pass on a test message. Without them, providers can’t connect your good results to your name. If they’re not in place yet, begin with [this guide to the three records](/blog/how-to-set-up-spf-dkim-and-dmarc).",
            "**Clean the list.** Take out addresses that have bounced for good, people who unsubscribed in your old tool, and contacts whose permission you can’t explain. The article on [cleaning an email list](/blog/email-list-cleaning) covers how to do that.",
            "**Sort people by recent activity.** Use clicks, replies, purchases or sign-ins. Opens are only a rough guide, because some mail apps load pictures without anybody reading.",
            "**Plan emails people will welcome.** Choose your most useful regular content for the first weeks, and save the hard sell for later.",
            "**Set up your measurements.** Add the domain to Google Postmaster Tools now, so its data starts collecting from the first day.",
          ],
        },
      ],
    },
    {
      id: "group-readers",
      title: "Decide who hears from you first",
      blocks: [
        { p: "The order matters more than the exact numbers. People who clicked last week are likely to do so again, and those early reactions form the reputation that later emails depend on. Google’s own [advice to senders](https://support.google.com/a/answer/81126) is to begin with your most engaged people and increase slowly." },
        { p: "Suppose an online plant shop, Moss and Stem, is moving its newsletter to `news.mossandstem.example`. It has 40,000 subscribers, and it sorts them into these groups:" },
        {
          table: {
            head: ["Group", "Last click, reply or purchase", "People"],
            rows: [
              ["A", "Within 30 days", "7,000"],
              ["B", "31 to 90 days ago", "13,000"],
              ["C", "91 to 180 days ago", "9,000"],
              ["D", "More than 180 days ago", "11,000"],
            ],
          },
        },
        { p: "Within each group, mix the providers. If your list is sorted alphabetically or by sign-up source, one batch may contain mostly Gmail addresses and give you a distorted picture. A random selection from the group avoids this." },
      ],
    },
    {
      id: "schedule",
      title: "Follow a warm-up schedule",
      blocks: [
        { p: "The shop sends on three days a week, Monday, Wednesday and Friday. Each batch goes to people who haven’t received that edition yet, so nobody gets the same email twice. The volume never more than doubles from one batch to the next." },
        {
          table: {
            head: ["Batch", "Emails that day", "Reached so far", "Taken from"],
            rows: [
              ["1 (week 1)", "500", "500", "Group A"],
              ["2 (week 1)", "1,000", "1,500", "Group A"],
              ["3 (week 1)", "2,000", "3,500", "Group A"],
              ["4 (week 2)", "3,500", "7,000", "The rest of group A"],
              ["5 (week 2)", "5,500", "12,500", "Group B"],
              ["6 (week 2)", "7,500", "20,000", "The rest of group B"],
              ["7 (week 3)", "9,000", "29,000", "Group C"],
              ["8 (week 3)", "11,000", "40,000", "Group D, if all is well"],
            ],
          },
        },
        { p: "To adapt it, keep the shape and change the scale. Start at around 1% of your list, up to a ceiling of 500 to 1,000 on the first day. Then grow by half to double each time, and slow down as the numbers get larger. A list of 5,000 may be done in about seven batches, while several hundred thousand can take six weeks or more." },
        { p: "These figures are a careful starting point and carry no official approval. Providers don’t publish a schedule, so your own results should always decide the next step. Some services also have a daily limit for new accounts, and it’s worth checking that before you plan the dates." },
        { p: "During this period, keep your old setup running for everyone you haven’t moved. Those readers continue to get their newsletter as usual, and you’re under no pressure to hurry." },
      ],
    },
    {
      id: "watch-results",
      title: "Read the results before each increase",
      blocks: [
        { p: "Look at the previous batch before you send the next one, and give it at least a full day. Three questions are enough to decide: did it arrive, did people complain, and did they respond much as they normally do?" },
        {
          table: {
            head: ["Signal", "Go on", "Repeat the same volume", "Step back"],
            rows: [
              ["Spam reports", "Under 0.10%", "0.10% to 0.20%", "Above 0.20%"],
              ["Permanent bounces", "Under 1%", "1% to 2%", "Above 2%"],
              ["Temporary refusals", "A few, delivered later", "A clear rise at one provider", "Many, and still waiting the next day"],
              ["Clicks", "Close to your usual rate", "Somewhat lower", "Far lower at one provider"],
            ],
          },
        },
        { p: "The middle limits are cautious on purpose, since they sit well below the 0.30% that Gmail tells senders never to reach. Look at each large provider separately where you can. An average across all of them can hide the fact that everything is fine at Gmail and going wrong at Outlook." },
        { p: "Small batches make percentages jumpy. One report among 500 emails is already 0.20%, so with the first two batches it’s fairer to look at the actual count and at what the person received." },
      ],
    },
    {
      id: "when-it-goes-wrong",
      title: "What to do when results slip",
      blocks: [
        { p: "Setbacks are common in a warm-up, and most are easy to correct when they’re noticed early. The worst response is to push through in the hope that the next batch goes better." },
        {
          list: [
            "**You see temporary refusals** with codes such as `421` or `4.7.0`. The provider wants you to slow down. Your service will retry by itself, and you can halve the next batch for that provider.",
            "**Test emails land in spam at one provider.** Go back to group A for that provider only, hold there for a week, and carry on with the others as planned.",
            "**Complaints rise.** Look at where those people came from. If they share a source, such as an old competition, leave that source out altogether.",
            "**Permanent bounces rise.** Stop and examine the list, because a batch full of dead addresses usually comes from an old import.",
          ],
        },
        { p: "When you resume, start from the last volume that went well. A lost week matters little next to months of repairing a reputation. If results don’t recover at all, the cause probably lies outside the schedule, and the guide on [keeping email out of spam](/blog/how-to-stop-emails-going-to-spam) can help you find it." },
      ],
    },
    {
      id: "app-email",
      title: "Warming up with receipts and other app email",
      blocks: [
        { p: "Receipts, sign-in codes and alerts are helpful in a warm-up, because people expect them and rarely complain. The difficulty is that you can’t choose the most engaged readers, as each email goes to whoever triggered it." },
        { p: "You can move this kind of email by share. Send 10% of it through the new setup for a few days, then 25%, 50% and finally all of it. Another way is to move one type at a time, beginning with something useful but not urgent, such as weekly summaries. Leave password resets and codes until last, because a delay there locks someone out." },
        { p: "Be wary of services that promise to warm up your domain by exchanging automatic emails between accounts. Those messages don’t come from people who chose to hear from you, and providers have every reason to discount or penalize them." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Warming up with AgentSendly",
      blocks: [
        { p: "AgentSendly has part of this plan in place already. A new workspace can send 1,000 emails on its first day, the daily limit doubles each week, and it ends after six weeks. For a list like the one above, you’d spread the later batches over more days to stay within it. You can use [segments](/features/segments) to choose your most active contacts, then send each campaign to one group at a time. Campaigns need a paid plan." },
        { p: "It doesn’t offer dedicated IP addresses, so what you warm up is your own domain. If you need a dedicated one, this list of [services with dedicated IPs](/blog/dedicated-ip-email-service) is a better place to look. The [deliverability page](/features/deliverability) gives the exact limits and the points at which sending pauses." },
      ],
    },
  ],
  faq: [
    ["How long does IP warming take?", "For most lists it takes between two and six weeks. A small, active list can be finished sooner, while a very large one or a list with many inactive people needs longer. Your complaint and bounce figures are a better guide than the calendar."],
    ["Do I need to warm up a shared IP?", "No, because the address already carries regular email from other customers, and your email service manages it. Your own domain is still new to the providers, though. A gradual start is worthwhile for that reason."],
    ["Can I skip days during a warm-up?", "Yes, an ordinary gap such as a weekend does no harm. Longer breaks weaken the pattern you’re building, because providers mostly judge recent behavior. If you’ve paused for more than two or three weeks, resume a couple of steps lower."],
    ["What happens if I send to everyone on the first day?", "Some of it will probably arrive, and much of the rest may be delayed, refused or filed as spam. The first impression then includes all your least interested readers at once. Recovering from that normally takes longer than the warm-up would have."],
  ],
  close: [
    "To begin, export your contacts with the date of their last click or purchase and count how many fall into each of the four groups. Once you have those numbers, you can fill in your own version of the schedule in about half an hour.",
    "The process rewards patience, and by the end of it you’ll have a sending address that providers know and readers are glad to see.",
  ],
  related: ["how-to-stop-emails-going-to-spam", "email-subdomain", "dedicated-ip-email-service"],
});
