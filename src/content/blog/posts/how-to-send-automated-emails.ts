import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-send-automated-emails",
  keyword: "how to send automated emails",
  title: "How to send automated emails: a guide for beginners",
  description: "Learn how to send automated emails: pick the first one worth setting up, prepare your domain and list, build it in seven steps and keep it accurate.",
  intro: [
    "If you’ve typed nearly the same email ten times this month, it’s a good candidate for automation. An automated email is one you write once and connect to a signal, such as a new booking or a date on the calendar. From then on, it goes out by itself each time that signal appears, including on the days when you’re busy or away.",
    "This guide is for someone setting up their first automated emails, with or without a developer. You’ll see which signals you can use, how to choose the email that will save the most time, and how to build and test it. The last part covers upkeep, because an email that sends itself still needs somebody to look after it.",
  ],
  sections: [
    {
      id: "starting-signals",
      title: "Understand what can start an automated email",
      blocks: [
        { p: "Every automated email answers the question “When should this go out?” in one of a few ways. Knowing which one applies to you makes it much easier to pick a tool, because some tools handle only one or two of them." },
        {
          table: {
            head: ["What starts it", "Example", "Where to read more"],
            rows: [
              ["A person joins a list", "A short series that introduces your shop to new subscribers", "[Welcome email series](/blog/welcome-email-series)"],
              ["A person does something", "A confirmation after a booking", "[Triggered emails](/blog/triggered-emails)"],
              ["Time passes", "Lessons sent every few days to people considering a course", "[Drip campaigns](/blog/drip-campaign)"],
              ["A date arrives", "A reminder the day before an appointment", "[Appointment reminders](/blog/appointment-reminder-email-template)"],
              ["Nothing happens for a while", "A note to subscribers who haven’t clicked in months", "[Re-engagement campaigns](/blog/re-engagement-email-campaign)"],
            ],
          },
        },
        { p: "Many useful automations combine two of these. A yoga studio might send a thank-you after a first class, which is an action, and then an invitation to a second class five days later, which is time passing. You don’t need to plan such combinations now, since you can add a second step whenever the first one has proved itself." },
      ],
    },
    {
      id: "choose-first",
      title: "Choose the one to set up first",
      blocks: [
        { p: "It’s tempting to draw a large map of every email you could automate. Starting with one gives you a result this week, and it teaches you how your tool behaves while the stakes are low. To choose it, list the emails you write by hand and estimate the time they take." },
        { p: "Here’s how that might look for Clay Lane, an invented pottery studio with two employees:" },
        {
          table: {
            head: ["Email written by hand", "Times a month", "Minutes each", "Hours a month"],
            rows: [
              ["What to bring to your first class", "45", "4", "3.0"],
              ["Your pots are fired and ready to collect", "60", "2", "2.0"],
              ["Answer to a question about group bookings", "12", "10", "2.0"],
              ["Reminder about an unpaid invoice", "4", "5", "0.3"],
            ],
          },
        },
        { p: "The first row is the clear choice. It happens most weeks, it takes the most time, and every student needs the same information. Group bookings also take two hours, but each answer is different, so a saved template that a person edits will serve customers better there." },
        { p: "Besides time, consider what happens when the email is forgotten. A student who arrives without old clothes has a worse first class, and that adds weight to automating the message even if it took only a minute to write." },
      ],
    },
    {
      id: "prepare",
      title: "Prepare your tool, domain and permission",
      blocks: [
        { p: "You may already own something that can do the job. Booking systems, online shops and form builders often include basic automatic emails, and using those is reasonable when you need one or two plain messages. A dedicated email service becomes worthwhile when you want several emails connected in a series, a consistent design, or a record of what each person received." },
        { p: "Whichever you use, a little preparation prevents problems later:" },
        {
          list: [
            "**Send from your own domain.** An address like hello@claylane.example looks trustworthy, and it lets you add the records that prove the mail is yours. The guide to [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) explains how to set them up.",
            "**Check that you have permission.** People expect a confirmation of something they booked. For news and offers, you should have their agreement, and in many countries the law requires it.",
            "**Include what the law asks for.** In the United States, marketing emails need a postal address and a working way to opt out, as the [FTC’s guide to CAN-SPAM](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) sets out. Other countries have their own rules, and this isn’t legal advice.",
            "**Tidy the data you’ll use.** If the email greets people by name, look through your list for entries such as “TEST” or names in capital letters.",
          ],
        },
      ],
    },
    {
      id: "build",
      title: "Build your first automated email in seven steps",
      blocks: [
        { p: "The names of the buttons vary between tools, but the order below works in nearly all of them." },
        {
          steps: [
            "**Write down the rule in one sentence.** For Clay Lane it’s “When someone books a first class, send them the preparation email right away.” If you can’t write the rule clearly, the tool won’t be able to follow it either.",
            "**Choose the starting signal.** Pick the list, form or event that matches your sentence. Check that it includes only the people you mean, since returning students don’t need advice for beginners.",
            "**Write the email.** Start from the best version you’ve sent by hand. Replace the parts that change, such as the name and the date, with fields like {{first_name}}, and give each one a fallback in case the information is missing.",
            "**Set the timing.** Confirmations should leave at once. For anything else, consider when the reader can use the information, which is often a day or two before an event and rarely in the middle of the night.",
            "**Add a condition for stopping.** Decide who shouldn’t receive it. A canceled booking is the most common case, and it’s easily overlooked.",
            "**Test it as a customer.** Make a real booking with your own address. Read the email on a phone, press every link, and then cancel the booking to see that nothing more arrives.",
            "**Turn it on and check the first ten.** Look at the first few that go to real people, and compare them with the bookings. After that, a short monthly check is usually enough.",
          ],
        },
        { p: "Keep the old, handwritten version for a few weeks. If something goes wrong with the automation, you can pause it and send the email yourself while you look for the cause." },
      ],
    },
    {
      id: "examples",
      title: "Two automated emails that still sound personal",
      blocks: [
        { p: "An automated email doesn’t need to pretend that someone typed it a minute ago. It feels personal when the content fits the reader’s situation and a real person will read the reply. The first example is Clay Lane’s preparation email. It answers the questions that students used to ask by phone, in the order in which they come up." },
        {
          email: {
            name: "After a first booking",
            subject: "Your first pottery class on {{class_date}}",
            text: [
              "Hi {{first_name}},",
              "You’re booked for {{class_name}} on {{class_date}} at {{class_time}}. We’re at 8 Clay Lane, and the entrance is through the green gate beside the bakery.",
              "Please wear clothes that can get dirty, and tie back long hair. Short fingernails make it easier to shape the clay. We’ll lend you an apron and all the tools.",
              "The class lasts two hours, and you’ll make two small bowls. They need about three weeks to dry and be fired, and we’ll email you when they’re ready to collect.",
              "If you can’t come, you can [move or cancel your booking] until 24 hours before. For any other question, reply to this email. Jo or Samir will answer, usually on the same day.",
              "See you soon,",
              "Clay Lane Studio",
            ],
          },
        },
        { p: "The second example goes out when a visitor fills in the group booking form. The full answer still comes from a person, so the automated part tells the visitor what will happen and collects the details that Jo needs. That shortens the exchange for both sides." },
        {
          email: {
            name: "After an inquiry form",
            subject: "We’ve received your group booking request",
            text: [
              "Hi {{first_name}},",
              "Thank you for asking about a class for {{group_size}} people. Jo looks after group bookings, and she’ll write to you by the end of the next working day with dates and a price.",
              "Two details would help her prepare a better answer. Do you have a date in mind, or a day of the week that suits everyone? And will there be any children under 12, who need lower tables?",
              "You can reply to this message with the answers. If you have no preference yet, that’s fine, and Jo will suggest a few options.",
              "Clay Lane Studio",
            ],
          },
        },
      ],
    },
    {
      id: "upkeep",
      title: "Keep your automated emails accurate",
      blocks: [
        { p: "Automated emails go out of date without anyone noticing, because the people who wrote them rarely receive them. The class might move to a new address while the email still describes the green gate. A small register prevents this. For each automation, note its name, what starts it, who looks after it, the facts in it that could change, and the date of the last review." },
        { p: "Go through the register every three months, and also whenever your prices, opening hours or policies change. During the review, look at the number of emails sent. A figure that has dropped to zero usually means the signal has broken, for instance because someone renamed a form. A figure that has doubled may mean that people are receiving the message more than once." },
        { p: "Read the replies as well. If three students ask where to park, the answer belongs in the email. Over time, this makes the message better than anything you could have planned on the first day." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending automated emails with AgentSendly",
      blocks: [
        { p: "With AgentSendly, you can begin from one of eight ready-made [automations](/features/automations) or put together your own. An automation can start when a person joins a list, when they click a link in one of your emails, or when your app reports an event. You can build and test on the Free plan, and sending to your contacts starts with any paid plan." },
        { p: "There are no sign-up or booking forms in it, so you’d keep the form you have and let your website add each person through the [API](/features/email-api). If your data lives in a spreadsheet, the article on [email services for Google Sheets](/blog/email-service-for-google-sheets) compares ways to connect it." },
      ],
    },
  ],
  faq: [
    ["Can I send automated emails from Gmail?", "Gmail can help with small needs, such as scheduling a single message or sending an automatic reply while you’re away. It isn’t designed for a series that starts at a different time for each person, and it has daily sending limits. Once you need that, an email service is the better place."],
    ["How much does it cost to automate emails?", "Prices usually depend on how many contacts you have or how many emails you send, and several services include some automation in a lower plan. Before you compare, estimate both numbers for the coming year. Two tools with the same starting price can cost very different amounts as your list grows."],
    ["Will automated emails go to spam?", "The fact that an email is automated doesn’t cause that. What counts is whether your domain is set up properly and whether people want the message. Relevant emails to people who expect them, sent from an authenticated domain, have a good chance of arriving."],
    ["How many automated emails are too many?", "Look at it from the point of view of one person. Write down everything a new customer could receive from you in their first two weeks, including receipts and newsletters. If several messages land on the same day, combine some or move them apart."],
  ],
  close: [
    "For a useful first step, look in your sent folder for the email you’ve written most often this month. Turn that one into an automation, and let it run for a few weeks before you add another.",
    "The time you get back can go to the conversations that really need you, and your customers will still hear from you when it matters.",
  ],
  related: ["triggered-emails", "drip-campaign", "scheduled-email-service"],
});
