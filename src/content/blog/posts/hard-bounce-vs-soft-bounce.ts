import { guide } from "../types.ts";

export const post = guide({
  slug: "hard-bounce-vs-soft-bounce",
  keyword: "hard bounce vs soft bounce",
  title: "Hard bounce vs soft bounce: how to handle both",
  description: "Learn what separates a hard bounce from a soft bounce, how to read the codes behind them, and a routine that keeps your sender reputation healthy.",
  intro: [
    "A bounce is an email that comes back because the receiving server didn’t accept it. Every sender sees some of them, and in small numbers they do no lasting harm. What matters is how you respond, because mailbox providers such as Gmail and Outlook watch how often you write to addresses that don’t exist.",
    "This guide explains the difference between a hard and a soft bounce, shows you how to read the reply a server sends back, and gives you a routine for dealing with each kind. By the end, you’ll know which addresses to stop writing to, which ones deserve another attempt, and when a bounce points to a problem on your side.",
  ],
  sections: [
    {
      id: "the-difference",
      title: "What separates a hard bounce from a soft bounce",
      blocks: [
        { p: "A **hard bounce** is a permanent failure. The most common cause is an address that doesn’t exist, either because it was mistyped or because the person left the company and the mailbox was closed. Sending again will give you the same result, so the right response is to stop." },
        { p: "A **soft bounce** is a temporary failure. The address may be perfectly good, but something prevented delivery at that moment. The mailbox could be full, the server could be down for maintenance, or the provider could be asking you to slow down. Sending systems usually try these again by themselves for several hours or days before they give up." },
        {
          table: {
            head: ["", "Hard bounce", "Soft bounce"],
            rows: [
              ["How long it lasts", "Permanent", "Temporary"],
              ["Usual causes", "The address or domain doesn’t exist", "Full mailbox, busy server, sending too fast"],
              ["Reply code starts with", "5", "4"],
              ["Should you send again?", "No", "Yes, and your email service normally does it for you"],
              ["What to do with the address", "Stop writing to it straight away", "Keep it, and review it if the problem repeats"],
            ],
          },
        },
        { p: "The line between the two isn’t always clean. Some providers answer with a permanent code when they’re blocking a sender, even though the address itself is fine. That’s why it helps to read the reason along with the label." },
      ],
    },
    {
      id: "read-the-code",
      title: "How to read a bounce message",
      blocks: [
        { p: "When a server refuses an email, it replies with a short line of text. It usually holds two codes and a sentence written for people. Here’s a typical example:" },
        { name: "A reply from the receiving server", code: "550 5.1.1 <ana@example.com>: Recipient address rejected: User unknown" },
        { p: "The first number, `550`, is the basic reply code. If it begins with 5, the server considers the failure permanent, and if it begins with 4, the server is telling you to try later. The second number, `5.1.1`, is called an enhanced status code, and it says more about the reason. These are the ones you’ll meet most often:" },
        {
          table: {
            head: ["Code", "What it means", "What to do"],
            rows: [
              ["5.1.1", "The mailbox doesn’t exist", "Remove the address"],
              ["5.1.2", "The domain doesn’t exist or can’t receive email", "Check for a typo, then remove it"],
              ["5.7.1", "The server refused the message for policy reasons", "Look at your own setup before you blame the address"],
              ["4.2.2", "The mailbox is full", "Let your email service try again"],
              ["4.4.1", "The server didn’t answer", "Let your email service try again"],
              ["4.7.0", "The provider is slowing you down or has a security concern", "Send more slowly and check your authentication"],
            ],
          },
        },
        { p: "Providers don’t follow the codes in exactly the same way, so treat them as strong hints. The sentence after the code is often the most useful part, and many providers include a link to a page that explains their reason." },
      ],
    },
    {
      id: "handle-hard-bounces",
      title: "How to handle hard bounces",
      blocks: [
        { p: "The goal here is to make sure an address that failed permanently never gets another email from you, whichever part of your business is sending." },
        {
          steps: [
            "**Stop sending to the address at once.** Most email services keep a suppression list, which is a list of addresses they refuse to send to. Check that yours adds hard bounces automatically, because doing this by hand is easy to forget.",
            "**Share the list between systems.** If your newsletter tool and your app send separately, each one has its own list. Copy hard bounces across from time to time, so an address that failed in one place isn’t tried in the other.",
            "**Tell the person when you can.** If a customer’s receipt bounced, show a message the next time they sign in and ask them to check their address. They probably want that email, and they may have no idea that it isn’t arriving.",
            "**Look for the source.** When several bounces come from the same sign-up form, import or campaign, fix that source. One form without a confirmation step can produce bad addresses every day.",
          ],
        },
        { p: "Try not to remove an address from the suppression list unless you have a clear reason, such as the customer telling you that their mailbox is working again. Each new attempt at a dead address counts against you." },
      ],
    },
    {
      id: "handle-soft-bounces",
      title: "How to handle soft bounces",
      blocks: [
        { p: "Soft bounces need more patience. Your email service will usually keep trying in the background, so a single one calls for no action from you. The useful question is whether the same address keeps failing over time." },
        {
          list: [
            "**One soft bounce:** leave it alone. The next email will most likely arrive.",
            "**Several in a row over a few weeks:** treat the address as inactive and pause marketing email to it. A mailbox that has been full for a month usually has nobody reading it.",
            "**Many addresses at the same provider on the same day:** the cause is probably your sending. You may have sent more than that provider is comfortable with, so slow down and look at your authentication records.",
          ],
        },
        { p: "A good rule is to pause an address after three to five soft bounces in a row across separate campaigns. The exact number matters less than having one, because a written rule is applied the same way every time." },
      ],
    },
    {
      id: "bounce-rate",
      title: "What a healthy bounce rate looks like",
      blocks: [
        { p: "Your bounce rate is the number of bounced emails divided by the number you sent. If you send 2,000 emails and 30 come back, your bounce rate is 1.5%. Many senders aim to stay under 2%, and a list that’s built from confirmed sign-ups is often well below that." },
        { p: "It helps to look at hard bounces on their own, because they’re the clearest sign of list quality. A sudden rise nearly always has a specific cause, such as an old list that was imported, a form that’s being filled in by bots, or a change to your domain’s records. Compare the date of the rise with what changed that week, and you’ll usually find it." },
      ],
    },
    {
      id: "prevent-bounces",
      title: "How to prevent bounces in the first place",
      blocks: [
        {
          list: [
            "**Confirm new addresses.** Sending one email with a confirmation link catches typos before they join your list. It adds a step for the reader, so explain on the form why you ask.",
            "**Check the address as it’s typed.** A form that notices “gmial.com” and suggests “gmail.com” saves both of you some trouble.",
            "**Keep in touch regularly.** People change jobs, and their old addresses close. A list that hears from you every month reveals those changes gradually, while one that has been silent for two years reveals them all at once.",
            "**Never buy a list.** Purchased addresses bounce at high rates, and the people behind the working ones didn’t ask to hear from you.",
            "**Set up authentication.** SPF, DKIM and DMARC are records on your domain that prove an email is yours. Without them, some providers refuse messages, and those refusals look like bounces.",
          ],
        },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Handling bounces with AgentSendly",
      blocks: [
        { p: "AgentSendly keeps a Blocked list for each workspace. An address that bounces for good is added to it, and later emails to that address are skipped, whether they come from a campaign, an automation or your app. You can look up any address in Logs to see what happened to each email it was sent." },
        { p: "If you’d like your own systems to know as well, you can [receive bounces as webhooks](/features/webhooks), which are messages sent to your server when something happens. That makes it possible to mark the address in your database or show the customer a note. The page on [deliverability](/features/deliverability) describes the domain records that help prevent policy bounces." },
      ],
    },
  ],
  faq: [
    ["Does a hard bounce hurt my sender reputation?", "One or two won’t cause a noticeable problem. Repeated attempts at addresses that don’t exist will, because that pattern is typical of senders who bought their list. Removing them promptly is the best protection."],
    ["How long will an email service keep trying after a soft bounce?", "It varies by service, and it can be anywhere from a few hours to several days. Urgent messages such as sign-in codes are often given a shorter period, because they’re of no use once they’re late."],
    ["Is a blocked email the same as a bounce?", "It’s usually reported as one, but the cause is different. A block means the provider doesn’t trust the message or the sender, so the address may be fine. Check your domain records and your recent sending before you remove anyone."],
    ["Should I use a service that verifies addresses?", "It can help with an old list that you have permission to use, since it finds many dead addresses before you send. It isn’t a substitute for permission, and it can’t tell you whether someone wants your email."],
  ],
  close: [
    "A sensible first step is to open your last month of sending and sort the bounces by reason. You’ll probably find that a handful of causes explain most of them, and fixing the largest one will do more good than any general cleanup.",
    "Handled this way, bounces become a useful signal about your list, and the people who want your email will keep receiving it.",
  ],
  related: ["email-deliverability-tools", "email-list-cleaning", "email-webhooks-service"],
});
