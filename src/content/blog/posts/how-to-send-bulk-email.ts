import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-send-bulk-email",
  keyword: "how to send bulk email",
  title: "How to send bulk email without landing in spam",
  description: "Learn how to send bulk email that reaches the inbox: prepare your domain and list, build up volume at a safe pace, and read the results afterward.",
  intro: [
    "Bulk email means sending one message to many people at once, such as a newsletter to 8,000 subscribers or a policy change to every customer. The writing is often the easier part. Whether the message reaches the inbox depends mostly on work you do before you press Send, and that work can be learned in an afternoon.",
    "This guide takes you through it in order. You’ll check who you may write to, prepare your domain, plan how many emails to send each day, and learn what to watch while a campaign is going out. It also covers what to do if your messages have already started to land in spam.",
  ],
  sections: [
    {
      id: "who-you-can-email",
      title: "Start with the people who agreed to hear from you",
      blocks: [
        { p: "Mailbox providers learn from their users. When many people report a message as spam, the provider becomes more cautious with the next one from the same domain, and that caution can spread to your receipts and password resets. For this reason, permission has more influence on delivery than any choice of wording." },
        { p: "Go through your list by source before anything else. For each group, ask whether the person would recognize your name and expect this kind of message." },
        {
          table: {
            head: ["Where the addresses came from", "Should you include them?", "Why"],
            rows: [
              ["A newsletter form on your site", "Yes", "They asked for this exact thing"],
              ["Customers from the past year", "Usually, if local law allows it", "They know you, though they may expect only order updates"],
              ["Contacts from an old system, silent for two years", "Hold them back for now", "Many addresses will have closed, and few people will remember you"],
              ["Attendees shared by an event partner", "Only if they agreed to hear from you by name", "Agreeing to the event’s email doesn’t cover yours"],
              ["A list you bought or collected from websites", "No", "Nobody on it asked, so complaints and bounces are likely"],
            ],
          },
        },
        { p: "The law matters here as well. In the United States, [CAN-SPAM](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) asks for a valid postal address and a working way to opt out, which you must honor within 10 business days. European and UK rules ask for consent in most cases. This is general information and doesn’t replace legal advice, so check the rules for the countries you write to." },
      ],
    },
    {
      id: "choose-a-service",
      title: "Use a service made for sending to many people",
      blocks: [
        { p: "It’s natural to think of your normal mailbox first, with everyone in the BCC field. That works for a dozen people you know. For a real list it causes trouble, because personal mailboxes have daily sending limits, there’s no unsubscribe link, and you can’t see which addresses failed." },
        { p: "An email service handles those parts for you. When you compare a few, check that the service adds unsubscribe links, keeps a list of blocked addresses, signs messages with your own domain and shows results for each person. Our comparison of [bulk email services](/blog/bulk-email-service) covers prices and limits if you haven’t chosen one yet." },
      ],
    },
    {
      id: "prepare-your-domain",
      title: "Prepare your domain",
      blocks: [
        { p: "Providers want proof that a message claiming to be from your company really is. You give that proof with three DNS records, which are small text entries kept where your domain is managed. SPF lists the servers that may send for you, DKIM adds a signature to each message, and DMARC says what should happen to messages that fail both checks." },
        { p: "Gmail asks for all three from anyone who sends more than 5,000 messages a day to personal Gmail addresses, along with one-click unsubscribe for marketing mail. The full list is on [Google’s page for senders](https://support.google.com/a/answer/81126), and [Yahoo’s requirements](https://senders.yahooinc.com/best-practices/) are similar. It’s worth meeting these standards even when your list is small, because they help at every size." },
        {
          steps: [
            "**Pick the sending address.** A subdomain such as news.example.com keeps the reputation of your campaigns somewhat separate from your everyday company mail.",
            "**Add the records your service gives you.** Copy them exactly, since one missing character is enough to make a check fail. The guide to [setting up SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) explains each one.",
            "**Wait until every record shows as verified.** This often takes minutes, although DNS changes can need a day or two.",
            "**Send yourself a test at Gmail.** Open the message, choose “Show original” from its menu, and look for the word PASS beside SPF, DKIM and DMARC.",
          ],
        },
      ],
    },
    {
      id: "plan-the-volume",
      title: "Build up your volume step by step",
      blocks: [
        { p: "A domain that sent 40 emails yesterday and 30,000 today looks like an account that was taken over. Providers respond by delaying messages or filtering them. A gradual increase gives them time to see that people open your mail and rarely complain." },
        { p: "Begin with the readers most likely to be pleased to hear from you, such as people who clicked something in the last month. Here’s an example of how a company with 15,000 subscribers and a new sending domain might spread its first campaign over nine days:" },
        {
          table: {
            head: ["Day", "Emails that day", "Who receives it"],
            rows: [
              ["Day 1", "500", "People who clicked in the last 30 days"],
              ["Day 2", "750", "The rest of the recent clickers"],
              ["Day 3", "1,000", "New subscribers from the last 60 days"],
              ["Day 5", "2,250", "People who clicked in the last six months"],
              ["Day 7", "4,000", "Subscribers with some activity this year"],
              ["Day 9", "6,500", "Everyone else who is still a good match"],
            ],
          },
        },
        { p: "Treat these figures as a starting point and let the results set the pace. If bounces or complaints rise on day 5, stay at that level or go lower until you know the cause. The message can stay the same throughout, provided the news in it doesn’t expire within the nine days." },
      ],
    },
    {
      id: "prepare-the-message",
      title: "Prepare a message people recognize",
      blocks: [
        { p: "Readers decide within moments whether a message belongs in their inbox, and most of that decision rests on the sender name and subject line. Use the name they signed up with. If your legal company is Harrow Holdings and your shop is called Pine & Pantry, the sender should be Pine & Pantry." },
        {
          email: {
            name: "A bulk email about a change that affects everyone",
            subject: "Our delivery days change on 1 March",
            text: [
              "Hi {{first_name}},",
              "From Monday 1 March, Pine & Pantry will deliver on Tuesdays and Fridays. Until then, your deliveries arrive on Mondays and Thursdays as usual.",
              "If you have a standing order, we’ll move it to the next delivery day for you. You can choose a different day in your account until Friday 26 February.",
              "Check my delivery day: {{account_link}}",
              "If neither day suits you, reply to this email and we’ll look for an answer together.",
              "Marta at Pine & Pantry",
              "You’re receiving this because you’re subscribed to Pine & Pantry news. Unsubscribe: {{unsubscribe_link}}. Pine & Pantry, 18 Mill Lane, Portland, OR 97209",
            ],
          },
        },
        { p: "This example works at scale because the subject says what’s changing, the first paragraph holds the full news, and there’s one clear action. The footer reminds people why they got it and lets them leave easily, which lowers the chance that they reach for the spam button." },
        { p: "Before the real send, test the email on a phone and a computer, click each link, and check what appears when a first name is missing. A common slip is a greeting that reads “Hi ,” for part of the list, so set a fallback such as “there.”" },
      ],
    },
    {
      id: "watch-the-results",
      title: "Watch the first hour, then the first week",
      blocks: [
        { p: "Most problems show themselves early. Stay near your computer after you start, and know in advance which numbers would make you pause the campaign." },
        {
          list: [
            "**Hard bounces above 2%:** pause and find which source the bad addresses came from. A single old import is often responsible.",
            "**Spam reports near 0.1%:** slow down. Gmail advises staying under 0.10% and never reaching 0.30%. On 5,000 delivered emails, that’s 5 reports for the first figure and 15 for the second.",
            "**Many delays from one provider:** you’re probably sending faster than that provider likes. Reduce the volume for its addresses over the next few days.",
            "**More unsubscribes than usual:** the message may have reached a group that didn’t expect it. Compare the rate for each source before you write to them again.",
          ],
        },
        { p: "Your email service won’t see every Gmail complaint, because Gmail doesn’t report them one by one. Google’s free Postmaster Tools shows the spam rate for your domain, so it’s a good idea to add your domain there before the first large send." },
      ],
    },
    {
      id: "if-you-land-in-spam",
      title: "What to do if you’re already in spam",
      blocks: [
        { p: "Sending the same campaign again tends to make things worse. Stop bulk sending for a few days and work through the likely causes in order: failed domain records first, then list sources, then sudden jumps in volume. The content comes last, since it’s seldom the main reason." },
        { p: "Once you’ve fixed the cause, start again with a small group of your most active readers and increase slowly, as you would with a new domain. Recovery usually takes weeks of steady, wanted email. The guide on [how to stop emails going to spam](/blog/how-to-stop-emails-going-to-spam) goes through the diagnosis in more detail." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending bulk email with AgentSendly",
      blocks: [
        { p: "In AgentSendly, bulk email is sent as a [campaign](/features/campaigns), which is available on any paid plan. You choose lists or segments, design the email, and a checklist shows what’s still missing before Send becomes available. You’ll need a verified domain and a postal address. Each campaign carries an unsubscribe link, and people who left, bounced or reported you are skipped." },
        { p: "New workspaces can send 1,000 emails on the first day, and that limit doubles each week until it ends after six weeks. If you have to reach a large list this week from a brand-new account, plan around that limit. Sending pauses if too many emails bounce or get reported, so you have time to find the cause." },
      ],
    },
  ],
  faq: [
    ["How many emails can I send at once?", "Your email plan sets one limit, and your reputation sets another. An established domain with an engaged list can send tens of thousands in a day, while a new domain should begin with a few hundred or a thousand. Increase the number as long as bounces and complaints stay low."],
    ["Can I send bulk email from Gmail?", "Gmail suits small groups of people you know, but it limits how many messages an account can send in a day. It also isn’t designed to handle bounces and unsubscribes for a large list. For regular mailings, a dedicated email service on your own domain is a better fit."],
    ["Is it legal to send bulk email?", "It’s legal in most places when you follow the local rules, and those differ by country. The United States lets companies send marketing email with an opt-out and a postal address, while the EU and UK generally ask for consent first. Ask a lawyer if you’re unsure about a particular list."],
    ["Should I send everything at once or in batches?", "Batches are safer when your domain is new, the list hasn’t been used for some time, or the campaign is much larger than your usual ones. They let you notice a problem while most of the list is still untouched. Once your sending is regular and healthy, one send is fine."],
  ],
  close: [
    "A useful step for today is to sort your list by where each address came from and set aside any group you can’t explain. You can do that before you’ve chosen a service or written a word, and it removes the most common cause of trouble.",
    "After that, steady sending to people who want your email does most of the work, and each campaign becomes a little easier than the one before.",
  ],
  related: ["how-to-stop-emails-going-to-spam", "ip-warming", "bulk-email-service"],
});
