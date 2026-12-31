import { guide } from "../types.ts";

export const post = guide({
  slug: "no-reply-email-address",
  keyword: "no reply email address",
  title: "How to replace your no-reply email address",
  description: "Replace your no-reply email address with one people can answer: where replies should go, how to handle the volume, and wording you can copy.",
  intro: [
    "A no-reply email address, such as `noreply@example.com`, tells customers that nobody will read their answer. Businesses usually choose one for a sensible reason, which is the fear of a flooded mailbox. The cost is harder to see, because the questions, corrections and complaints that people tried to send never reach you.",
    "This guide helps you change to an address that people can answer without giving your team an unmanageable amount of work. You’ll decide where replies should go, filter out the automatic ones, and find sample wording for your emails and for the acknowledgment that people receive.",
  ],
  sections: [
    {
      id: "what-it-costs",
      title: "What a no-reply address costs you",
      blocks: [
        { p: "Pressing Reply is the most natural way to respond to an email. A customer who sees the wrong delivery address on a confirmation will often answer that message, and many won’t notice the word “noreply” until an error comes back, if one does. Some will then look for your contact page. Others will assume that they’ve told you." },
        {
          list: [
            "**You lose early warnings.** A reply saying “the link doesn’t work” can reach you an hour before anybody opens a support ticket.",
            "**You may get more spam reports.** Some people answer a newsletter to ask you to stop. If that fails, the spam button is their next choice.",
            "**You miss a good signal.** When people write back to you, it suggests to mailbox providers that your email is wanted.",
            "**You sound distant.** An email that asks for a favor or gives bad news feels colder when it comes from an address that refuses an answer.",
          ],
        },
        { p: "There’s also a legal side in some places. Privacy laws such as the GDPR give people the right to contact you about their data, and a request may arrive as an answer to any email. An address that discards messages makes it easy to miss one. This isn’t legal advice, so please check the rules for your own country." },
      ],
    },
    {
      id: "estimate-replies",
      title: "Estimate how many replies you’ll get",
      blocks: [
        { p: "The number is usually smaller than people fear, and it’s easy to find out for your own case. Choose one kind of email, let it accept replies for two weeks, and count what comes in. You can then make a plan based on your figures." },
        { p: "Here’s an example calculation. Suppose a furniture shop sends 6,000 order emails a month, and its two-week trial brings 60 replies to 3,000 emails. That’s 2%. Of those 60, 35 are out-of-office notes, 10 are short thanks, and 15 need an answer. For a full month, that means about 30 real conversations. At five minutes each, it’s two and a half hours of work, and some of those people would have called anyway." },
        { p: "A newsletter behaves differently, since most of its replies arrive within a day or two of sending. If you write to 50,000 people, turn on replies for one segment first, so you can see how much to expect before everyone receives it." },
      ],
    },
    {
      id: "choose-address",
      title: "Choose the new address and where replies go",
      blocks: [
        { p: "There are two separate decisions here. The From address is the name people see, and the Reply-To address is where their answer is delivered. They can be the same, or the second can point to a mailbox that your team already reads." },
        {
          table: {
            head: ["Kind of email", "A friendly From address", "Who should get the replies"],
            rows: [
              ["Order and delivery emails", "orders@example.com", "Customer support"],
              ["Invoices and receipts", "billing@example.com", "Whoever looks after accounts"],
              ["Newsletter", "nora@example.com, with a real person’s name", "The writer, or a shared mailbox"],
              ["Product alerts and summaries", "notifications@example.com", "Support, with a filter for automatic answers"],
              ["Sign-in codes and password resets", "security@example.com", "Support, because people who are locked out do reply"],
            ],
          },
        },
        { p: "In the email’s headers, the two lines look like this. Most email tools have a field for each, so you won’t need to write them by hand:" },
        { name: "From and Reply-To", code: "From: Alder & Co Orders <orders@mail.example.com>\nReply-To: support@example.com" },
        { p: "Before you use an address, send a message to it from outside your company. It’s easy to create a From address that can send and has no mailbox behind it, which would be a no-reply address with a nicer name." },
      ],
    },
    {
      id: "make-the-change",
      title: "Make the change step by step",
      blocks: [
        {
          steps: [
            "**Find every no-reply address you use.** Search your own inbox for “noreply” and “no-reply”, and look through the settings of your shop, app, calendar and billing system. Different tools often have their own.",
            "**Create the mailbox and name an owner.** One person should be responsible for making sure it’s read each working day, even if several people answer.",
            "**Set up filters for automatic answers.** The next section gives you the details. Do this before the first email goes out.",
            "**Change one kind of email.** Order confirmations are a good first choice, because the replies are useful and easy to answer.",
            "**Update the wording.** Remove lines such as “Please do not reply to this message”, which tend to survive in a footer long after the address has changed.",
            "**Keep the old address working for a while.** People will answer old emails for months, so forward `noreply@` to the new mailbox and look at what arrives.",
            "**Review after a month.** Note the most common questions, and answer them in the email itself. That reduces the number of replies while helping everyone.",
          ],
        },
        { p: "If the new address is on a different domain or subdomain, set up its DNS records first, because email from an unverified domain may be refused. The guide to [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) covers that. It also helps to mention a new sender address in one or two emails before you change it, for readers who have saved the old one." },
      ],
    },
    {
      id: "automatic-replies",
      title: "Keep automatic replies out of the way",
      blocks: [
        { p: "Out-of-office notes make up a large share of what comes back, particularly in holiday periods. Well-behaved systems mark them with a header that a filter can recognize:" },
        { name: "Headers that mark an automatic answer", code: "Auto-Submitted: auto-replied\nPrecedence: bulk\nX-Autoreply: yes" },
        { p: "The first one is the standard, and the others are older habits that you’ll still meet. If your mailbox can filter by header, move any message where `Auto-Submitted` has a value other than `no` to a separate folder. If it can only filter by words, use phrases such as “out of office” and “automatic reply” in the subject line, and check the folder now and then for mistakes." },
        { p: "Consider an automatic acknowledgment of your own if you can’t answer within a day. Limit it to one message per person every few days and never send it in response to another automatic email, because two systems can otherwise answer each other without end. Mark yours with the `Auto-Submitted` header as well, so other systems leave it alone." },
      ],
    },
    {
      id: "wording",
      title: "Wording you can copy",
      blocks: [
        { p: "The first sample is for an ordinary notification. It invites a reply in one sentence and says when to expect an answer, so people know that the offer is meant and how long they might wait." },
        {
          email: {
            name: "An order update that welcomes a reply",
            subject: "Your armchair is booked for delivery on {{delivery_date}}",
            text: [
              "Hi {{first_name}},",
              "Your armchair will be delivered on {{delivery_date}}, between {{time_from}} and {{time_to}}. Our driver will call {{phone}} about half an hour before arriving.",
              "If the day doesn’t suit you or the number has changed, answer this email before noon the day before. Our delivery team reads every reply, and they’ll arrange another time with you.",
              "Kind regards,",
              "The delivery team at Alder & Co",
            ],
          },
        },
        { p: "The next one is an acknowledgment for a busy mailbox. It confirms that the message arrived, gives an honest time, and points to a quicker route for anything urgent." },
        {
          email: {
            name: "An automatic acknowledgment",
            subject: "We’ve received your message",
            text: [
              "Hello,",
              "Thank you for writing to Alder & Co. This is an automatic note to let you know that your message has arrived. Someone from our team will answer it within one working day.",
              "If your delivery is today, please call us at {{support_phone}}, and we can speak to the driver for you.",
              "There’s no need to write again in the meantime, as we answer messages in the order they come in.",
              "The support team at Alder & Co",
            ],
          },
        },
        { p: "Finally, some systems truly can’t receive email, for example because a supplier controls the address. In that case, say so politely and give people a route that works. This is far more helpful than a warning in small print." },
        {
          email: {
            name: "When the address really can’t accept answers",
            subject: "Your statement for {{month}} is ready",
            text: [
              "Hi {{first_name}},",
              "Your statement for {{month}} is ready to view in your account: {{statement_url}}",
              "This message comes from a system that can’t receive email. If you have a question about your statement, please write to {{billing_email}} and include your customer number, {{customer_number}}, so we can find it quickly.",
              "Kind regards,",
              "The accounts team at Alder & Co",
            ],
          },
        },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Receiving replies with AgentSendly",
      blocks: [
        { p: "AgentSendly has a shared [Inbox](/features/inbox) on every plan. Once it’s turned on, answers to new campaigns and automations arrive there, and your app’s emails can join in if you add `replies: true` to the request. Your team sees the original email beside each answer, and out-of-office notes don’t open a conversation." },
        { p: "It covers replies to emails that you send with AgentSendly. A new message that someone writes to your own address still goes to your usual mailbox. If you’d like everything in that mailbox, set it as the reply address, and answers will be delivered there directly." },
      ],
    },
  ],
  faq: [
    ["Is it illegal to use a no-reply address?", "In general it isn’t banned as such, but it can make other duties harder to meet. Marketing emails need a working way to opt out, and people may contact you about their personal data. If you do use one, make sure those routes work and are easy to find."],
    ["Does a no-reply address hurt deliverability?", "The word itself isn’t known to be a direct cause of filtering. The effects around it can matter, since you receive no replies and frustrated readers may report you. An address with a mailbox behind it avoids both problems."],
    ["What’s a good alternative to noreply@?", "Choose a word that describes the email or the team, such as orders@, billing@ or hello@. For newsletters, a person’s first name often works well if that person really writes it or reads the answers. Make sure that it can receive messages before you use it."],
    ["What if we get too many replies to answer?", "Start with the reasons people write, because a few questions often make up most of the volume. Add those answers to the email, and send automatic notes to a separate folder. After that, an acknowledgment with an honest response time gives your team some room."],
  ],
  close: [
    "To make a start, choose the one automated email that your customers ask about most, and let it accept replies for two weeks. What people write will show you whether to extend the change, and it’ll probably help you improve that email too.",
    "Customers who can answer you tend to feel that someone is there, and often a short, friendly reply is all they were hoping for.",
  ],
  related: ["shared-inbox-best-practices", "inbound-email-api", "order-confirmation-email-template"],
});
