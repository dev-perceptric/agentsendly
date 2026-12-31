import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-stop-emails-going-to-spam",
  keyword: "how to stop emails going to spam",
  title: "How to stop emails going to spam: find the cause and fix it",
  description: "Work out why your emails land in spam, then fix the cause in the right order: domain records, complaints, your list, your volume and the message itself.",
  intro: [
    "When your emails land in spam, it’s tempting to start by rewriting the subject line. The wording is rarely the main cause, though. Mailbox providers such as Gmail, Yahoo and Outlook look first at whether they can confirm who you are, and then at how people have reacted to your earlier emails.",
    "This guide takes you through the causes in the order that’s worth checking them, starting with the ones you can confirm in a few minutes. You’ll learn how to read the test results hidden in every email, which numbers to watch, and how to recover if your reputation has already suffered.",
  ],
  sections: [
    {
      id: "narrow-it-down",
      title: "Start by narrowing down the problem",
      blocks: [
        { p: "Before you change anything, find out which emails are affected and where. A problem at one provider usually has a different cause from a problem everywhere, and knowing which one you have saves a good deal of guessing." },
        { p: "Create a free mailbox at two or three large providers, send each one the same email you send your customers, and note where it lands. Your own test accounts are only a small sample, because providers also adapt to each person’s habits. Still, the pattern gives you a useful place to begin." },
        {
          table: {
            head: ["What you see", "The likely cause", "Where to look first"],
            rows: [
              ["Every provider files it as spam", "Missing or broken domain records", "The authentication check below"],
              ["Only one provider does", "Your reputation at that provider", "Complaints and recent volume there"],
              ["Newsletters go to spam, receipts arrive", "People are reporting or ignoring the newsletter", "Your list and how often you write"],
              ["It began on a particular day", "Something changed that week", "New tools, DNS edits, imports or a large send"],
              ["Only colleagues at your own company are affected", "Your company’s own mail filter", "The filter’s settings, with your IT team"],
            ],
          },
        },
        { p: "Gmail’s Promotions tab is a separate matter. It’s part of the inbox, and a marketing email that lands there has been delivered as intended, so it doesn’t need the fixes in this guide." },
      ],
    },
    {
      id: "check-authentication",
      title: "Check that your email proves who you are",
      blocks: [
        { p: "Authentication is the set of checks that tell a provider an email really came from your domain. There are three of them. SPF lists the servers allowed to send for you, DKIM adds a signature that shows the message wasn’t altered, and DMARC ties both to the address people see in the From line." },
        { p: "You can see the results without any special tool. In Gmail on a computer, open the email, choose the menu with three dots beside the reply button, and pick “Show original”. Near the top you’ll find a line for each check. Further down, the same results appear in a header that looks like this:" },
        { name: "A healthy result", code: "Authentication-Results: mx.google.com;\n  dkim=pass header.i=@harborcycles.example header.s=s1;\n  spf=pass smtp.mailfrom=bounce.harborcycles.example;\n  dmarc=pass (p=NONE) header.from=harborcycles.example" },
        { p: "You’re looking for `pass` three times, and for your own domain on the DKIM line. If DKIM shows your email service’s domain in place of yours, the message is signed, but the credit goes to them. If DMARC says `fail` while the other two pass, the domains don’t match, which is known as an alignment problem." },
        { p: "Should any of the three be missing, stop here and correct it before you go on, since nothing else you do will make up for it. The guide on [setting up SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) gives the exact records. Gmail asks every sender for SPF or DKIM, and it asks those who send more than 5,000 messages a day to personal Gmail addresses for all three, as its [sender guidelines](https://support.google.com/a/answer/81126) explain." },
      ],
    },
    {
      id: "spam-complaints",
      title: "Measure how many people report you",
      blocks: [
        { p: "Each time someone presses “Report spam”, their provider counts it against your domain. The share of delivered emails that get reported is your spam rate, and it carries a lot of weight. Gmail asks senders to stay under 0.10% and to avoid ever reaching 0.30%." },
        { p: "Those limits are lower than they look. If 4,000 of your emails reach Gmail inboxes and 4 people report them, you’re at 0.10%. Twelve reports would put you at 0.30%, so a small group of annoyed readers can affect delivery for everybody else." },
        {
          steps: [
            "**Sign up for Google Postmaster Tools.** It’s free, and it shows the spam rate that Gmail itself has recorded for your domain. You prove that you own the domain by adding one TXT record to your DNS.",
            "**Look at the days when the rate rises.** Compare them with your sending calendar to find the email that caused it. Small senders may see gaps, because Gmail shows data only when there’s enough of it.",
            "**Ask why that email was unwelcome.** Common reasons are an old group of contacts, a sender name people didn’t recognize, or an unsubscribe link that was hard to find.",
            "**Make leaving easier than reporting.** Put a clear unsubscribe link in every marketing email, and add the [one-click header](/blog/list-unsubscribe-header) that lets mail apps show their own button.",
          ],
        },
      ],
    },
    {
      id: "list-and-volume",
      title: "Look at who you write to, and how much",
      blocks: [
        { p: "Providers learn from the behavior of your readers. When people open, answer and keep your emails, the next one is more likely to reach the inbox. When most of them are ignored for months, that suggests the opposite, even if nobody complains." },
        {
          list: [
            "**Permission:** write only to people who asked for this kind of email. Someone who bought from you once in 2021 may not remember you, and a purchased list contains nobody who does.",
            "**Freshness:** group your contacts by when they last clicked, replied, bought or signed in. If a large group shows no sign of life for six months or more, stop including it in regular campaigns while you repair things.",
            "**Dead addresses:** remove the ones that bounce permanently. Repeated attempts look like the work of a sender who doesn’t know the people on the list.",
            "**Steadiness:** keep your daily volume fairly even. A domain that normally sends 300 emails a day and suddenly sends 30,000 resembles an account that has been taken over.",
          ],
        },
        { p: "If you’re about to send much more than usual, spread the email over several days and start with your most active readers. For a new domain, follow a proper [warm-up plan](/blog/ip-warming), because providers have no history to judge you by yet." },
      ],
    },
    {
      id: "check-the-message",
      title: "Then check the message itself",
      blocks: [
        { p: "Content does play a part, mostly when it resembles the emails that criminals send. You don’t need to memorize lists of forbidden words. An honest email from a trusted domain can say “free” or “invoice” without trouble. These are the details that more often cause harm:" },
        {
          list: [
            "**Links that hide where they go.** Public link shorteners are popular with spammers, so link to your own domain where you can. Avoid showing one web address as the text and opening another.",
            "**One large picture with no text.** Filters and screen readers can’t learn much from it, and people whose mail app blocks pictures see an empty space.",
            "**A subject line that promises something else.** “Re:” on an email that isn’t an answer, or “Your order” on a promotion, leads to complaints as soon as it’s opened.",
            "**Unexpected attachments.** For anything beyond a small document, a link to a page on your site is usually safer.",
            "**A linked site with problems.** If your website has been hacked or a domain you link to is on a blocklist, your email can suffer for it.",
          ],
        },
        { p: "A practical way to test the content is to send the same mailbox a plain two-line message from the same address and domain. If the plain one arrives and the designed one goes to spam, the design or its links deserve a closer look. If both go to spam, the cause lies with your domain or reputation. A [spam checker](/blog/email-spam-checker) can point out technical slips too, although no score can promise you the inbox." },
      ],
    },
    {
      id: "recover",
      title: "How to recover a damaged reputation",
      blocks: [
        { p: "Once the cause is fixed, providers need to see better results for a while before they change their view. This normally takes several weeks of steady, welcome email. Here’s a plan for a shop that sends a weekly newsletter to 12,000 people and has slipped into spam at Gmail:" },
        {
          table: {
            head: ["Week", "Who gets the newsletter", "About how many", "Go on if"],
            rows: [
              ["1", "People who clicked or bought in the last 30 days", "1,500", "The spam rate stays under 0.10%"],
              ["2", "The last 60 days", "3,000", "It’s still under 0.10%, and bounces are low"],
              ["3", "The last 90 days", "4,500", "Test emails are reaching the inbox again"],
              ["4 and later", "The last 180 days", "7,000", "All of the above holds for two sends in a row"],
            ],
          },
        },
        { p: "The remaining 5,000 people haven’t shown interest for half a year. You could send them one short message asking if they’d still like to hear from you, and remove those who don’t answer. It’s hard to let go of contacts you worked to gain, but writing to them is part of what brought the trouble." },
        { p: "Changing to a fresh domain seldom helps for long. The new one starts with no reputation at all, and if the list and habits stay the same, it’ll soon earn the same result." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Staying out of spam with AgentSendly",
      blocks: [
        { p: "AgentSendly lists the DNS records your domain needs, checks each one and tells you what to correct. Verified domains are checked again every day, and you get an email if a record goes missing. New workspaces start at 1,000 emails a day, and that limit doubles each week until it ends after six weeks." },
        { p: "Sending pauses if hard bounces reach 4% or spam reports reach 0.2%, which gives you time to find the cause. A campaign that goes badly pauses campaigns only, so receipts continue. There’s no built-in spam checker, and no service can guarantee the inbox. The [deliverability page](/features/deliverability) sets out what it does cover." },
      ],
    },
  ],
  faq: [
    ["Why are my emails going to spam all of a sudden?", "A sudden change usually has a recent cause. Check whether a DNS record was removed during a website move, whether a new tool began sending from your domain, and whether you sent to an older or larger group than usual. Compare the day it started with your calendar and your DNS history."],
    ["Can I ask people to mark my email as safe?", "Yes, and it helps for that person’s mailbox. Ask new subscribers to reply or to add your address to their contacts, ideally in the welcome email when they’re most interested. It won’t repair a problem that affects everyone, so keep looking for the cause as well."],
    ["Will a dedicated IP address stop my emails going to spam?", "Usually not by itself. A dedicated IP has only your own sending to build its reputation on, so it suits senders with a large and steady volume. With small or irregular volumes, a well-run shared IP is often the better choice."],
    ["How long does it take to get out of the spam folder?", "A broken domain record can be corrected within a day or two. A reputation problem takes longer, commonly a few weeks, because providers want to see consistent results. Sending less and only to active readers speeds this up."],
  ],
  close: [
    "If you have ten minutes now, send one of your emails to a Gmail address and open “Show original”. Those three results tell you whether to begin with your DNS or with your list, and that decision shapes everything that follows.",
    "Most spam problems come down to one or two causes that can be fixed, and with some patience your emails can find their way back to the people who asked for them.",
  ],
  related: ["how-to-set-up-spf-dkim-and-dmarc", "ip-warming", "email-spam-checker"],
});
