import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "resend-vs-postmark",
  keyword: "resend vs postmark",
  title: "Resend vs Postmark: which one should you pick in 2027?",
  description: "Resend or Postmark? Compare their sign-up rules, message history, webhooks, inbound email and price, and see which one fits the emails your app sends.",
  category: "Comparisons",
  intro: [
    "You’ve probably narrowed it down already. Resend and Postmark are the two names that come up when a small team wants email done well, and choosing between them is a nice problem to have.",
    "They disagree about something interesting, though: how much a service should ask of you before you send. Resend opens the door as soon as your domain is verified. Postmark has a person look at your account first, then keeps your urgent and bulk email in separate lanes.",
    "Openness gets you moving sooner. Strictness protects the mail you send later. This guide looks at how each approach plays out in setup, delivery, daily support and cost, so you can pick the one that suits your app.",
  ],
  before: [
    {
      id: "quick-pick",
      title: "A quick pick for each situation",
      blocks: [
        {
          list: [
            "**You want to send to real users today:** Resend. There’s no review to wait for.",
            "**You send sign-in codes and receipts that people sit and wait for:** Postmark, for its separate streams and vetted senders.",
            "**You send 50,000 emails or more on a tight budget:** Resend, at $20 a month against $55.",
            "**You send under 10,000 and answer a lot of customer questions:** Postmark, at $15 a month with the full content of each email kept for 45 days.",
            "**You’re giving an AI agent its own inbox:** Resend, which includes three inboxes and a hosted MCP server on the free plan.",
          ],
        },
      ],
    },
    {
      id: "comparison-table",
      title: "How they compare on the details",
      blocks: [
        {
          table: {
            head: ["Detail", "Resend", "Postmark"],
            rows: [
              ["Getting approved", "No review, only a verified domain", "A person checks, usually within 24 hours on weekdays"],
              ["Free plan", "3,000 a month, 100 a day", "100 a month"],
              ["Smallest paid plan", "$20 for 50,000", "$15 for 10,000"],
              ["History", "30 days", "45 days, up to 365 as an add-on"],
              ["Webhooks", "Signed, and you can replay them", "Not signed, retried six times in under an hour"],
              ["Inbound email", "Every plan", "Free and Pro, but missing on Basic"],
              ["Dedicated IP", "$30 a month on Scale, over 3,000 emails a day", "From $50 a month, from 300,000 emails a month"],
              ["Storage", "United States", "United States"],
            ],
          },
        },
        { p: "Notice the last row. Neither one stores data in the EU, even though Resend can send from Ireland. If that’s a firm requirement, look at the [European email services](/blog/european-email-service-provider) guide instead." },
      ],
    },
  ],
  listTitle: "Resend and Postmark up close",
  listIntro: "What each one is like to live with, including the parts their homepages don’t dwell on.",
  items: [
    {
      tool: "resend",
      best: "New products that need to move from idea to first email in a day",
      like: "Nothing stands between a verified domain and your first real customer",
      body: [
        "Resend has built its name on removing steps. You sign up, add DNS records and send, with no form to explain your business and nobody to wait for. For a founder shipping on a Sunday night, that alone can decide it.",
        "It has also grown past plain sending. Inboxes with threads, automations and marketing broadcasts now sit beside the API. Three inboxes are included for free, and an AI agent can be given access to one, so it can read a reply and answer it. Postmark handles inbound mail by passing it to your app as data, which means you build the inbox yourself.",
        "The open door does have a counterpart. Resend watches your numbers after you start, and it can pause sending if bounces pass 4% or spam reports pass 0.08%. A list exported from an old system could trip that on the first day, so clean it before you import it.",
        "At volume it’s the lighter bill by a long way. Where you’ll feel a gap is separation: you’d normally use different subdomains to keep receipts and news apart, a job Postmark’s streams do for you.",
      ],
      features: [
        ["API, SMTP and SDKs for 9 or more languages", "Free"],
        ["Inboxes with threads and agent access", "Free, 3 included"],
        ["Scheduling up to 30 days ahead", "Free"],
        ["Signed webhooks, 1 endpoint", "Free"],
        ["10 domains and 5 webhook endpoints", "Pro, $20 a month"],
        ["200,000 emails", "Scale, $160 a month"],
      ],
      good: ["You can launch without waiting for a review", "50,000 emails cost less than half of Postmark’s price", "Webhooks can be verified and sent again on request", "Room to add broadcasts and automations later"],
      improve: ["Keeping bulk and urgent mail apart is your job", "The next step after Free is $20, even if you send only 4,000 emails", "History can’t be extended without an Enterprise deal"],
      pick: "you’re early, you want to ship this week, and you like having sending, inboxes and automations in one modern dashboard.",
      skip: "you’d happily trade speed of sign-up for longer history and stricter neighbours. That’s Postmark’s whole character.",
      wrap: "Resend is the quicker start and the better price at volume, provided you keep your lists tidy.",
    },
    {
      tool: "postmark",
      best: "Apps with a small number of emails that all matter",
      like: "Urgent and bulk email never share a lane, even on the free plan",
      body: [
        "Postmark’s rules can look fussy when you first meet them. It wants to know what you send. It prefers a company address to a Gmail one. It asks you to put each message in a transactional or a broadcast stream. All of it points at the same goal, which is a shared sending reputation that nobody’s bad week can ruin.",
        "Support is an easily missed strength. Everyone gets email and live chat, Monday to Friday from 9am to 6pm Eastern, whether they pay $15 or $1,500. Resend answers tickets on every plan and saves its shared Slack channel for customers on Scale.",
        "Its history helps on both sides of a support desk. The full message is kept for 45 days, and Pro customers can extend that to a year from $5 a month. For a business that has to show what a customer was told in the spring, that add-on is good value.",
        "Developers will find it a little more old-fashioned. Webhooks aren’t signed, the MCP server runs on your own computer, and there’s no React-first workflow, though HTML made with React Email works fine here.",
      ],
      features: [
        ["Transactional and broadcast message streams", "Free"],
        ["Full content history for 45 days", "Free"],
        ["Webhooks and tracking", "Free"],
        ["10,000 emails, 5 domains and 4 users", "Basic, $15 a month"],
        ["Inbound email on a paid plan", "Pro, $16.50 a month"],
        ["DMARC monitoring", "Add-on from $14 a month per domain"],
      ],
      good: ["Streams protect sign-in codes from a newsletter’s mistakes", "Live chat for every customer on weekdays", "History can stretch to 365 days", "Its open-source MCP server has 24 tools, including search and diagnosis"],
      improve: ["New accounts wait for approval, longer over a weekend", "100 free emails a month only covers testing", "50,000 emails start at $55"],
      pick: "you send fewer than 20,000 emails a month, each one matters, and you value a calm support desk over the lowest price.",
      skip: "you’re sending in volume, or you need a real free plan while you find your first customers. Resend is kinder on both.",
      wrap: "Postmark asks for a little patience at the start and pays it back whenever an email really has to arrive.",
    },
  ],
  afterList: [
    {
      id: "first-day",
      title: "Your first day with each",
      blocks: [
        { p: "With Resend, the slowest part of day one is DNS. Once the records for your domain are recognised, you can write to anyone. You could sign up after breakfast and have password resets running by lunch." },
        { p: "With Postmark, sending to your own verified domains works right away, so you can build and test everything while you wait. Real customers come after the review. Apply on a Tuesday and you’ll probably be approved on Wednesday. Apply on a Friday evening and it may be Monday." },
        { p: "If your launch date is close, this matters more than any feature. A sensible plan is to send in the Postmark request at the start of the project, while there’s still plenty of code to write." },
      ],
    },
    {
      id: "monthly-cost",
      title: "Monthly cost at small, middle and large volume",
      blocks: [
        {
          table: {
            head: ["Emails a month", "Resend", "Postmark Basic", "Postmark Pro"],
            rows: [
              ["2,000", "Free, up to 100 a day", "$15", "$16.50"],
              ["10,000", "$20", "$15", "$16.50"],
              ["50,000", "$20", "$55", "$60.50"],
              ["100,000", "$35", "$115", "$126.50"],
            ],
          },
        },
        { p: "Postmark’s figures in the last row are for its 125,000 tier, the first one that fits. Received emails count toward the total with both services, so include replies in your estimate if your app takes them." },
        { p: "There’s a narrow band, from about 3,000 to 12,000 emails a month, where Postmark is the cheaper option. Outside it, Resend is. If you sit inside the band today and expect to double within the year, compare the prices at next year’s volume, since moving twice costs more than either plan." },
      ],
    },
    {
      id: "separation",
      title: "Do you need separate streams?",
      blocks: [
        { p: "Streams are the feature people mention most when they recommend Postmark, so it’s fair to ask whether you’d use them. Think about who else in your company sends email, or soon will." },
        { p: "If the answer is nobody, and your app sends only receipts and codes, Resend with one well-kept subdomain gives you much the same protection. All your traffic is wanted mail, and there’s nothing to separate it from." },
        { p: "If you also send announcements, digests or anything with an unsubscribe link, the picture changes. On Resend you’d set up something like `news.yourapp.com` for those and `account.yourapp.com` for sign-in email, then make sure every developer remembers which is which. Postmark builds that decision into each send, so a new colleague is less likely to mix them up. For a team where people come and go, that small bit of structure is worth something." },
      ],
    },
    {
      id: "webhooks-and-replies",
      title: "Webhooks and incoming mail",
      blocks: [
        { p: "Here Resend is ahead on engineering. Its events are signed, so a stranger who finds your address can’t fake a bounce. Failed calls are tried again over roughly a day, and you can resend one from the dashboard. Postmark tries six more times over 51 minutes, so an outage on your side that lasts a couple of hours could lose events. It’s worth checking its history afterwards to fill the holes." },
        { p: "For incoming mail the picture is kinder to Postmark. It turns each message into tidy JSON, accepts up to 35 MB and keeps trying your app for around 10.5 hours. If you want parsed replies fed into your own system, it’s a dependable choice on Pro. If you’d like a ready-made inbox with threads, Resend already has one." },
      ],
    },
    {
      id: "making-the-switch",
      title: "Making the switch in either direction",
      blocks: [
        {
          steps: [
            "**Check volume and streams first.** Write down how many emails you send of each type. Going to Postmark, that list becomes your streams. Going to Resend, it tells you which subdomains to set up.",
            "**Get access before you write code.** Add the domain on Resend, or request approval on Postmark.",
            "**Render your templates to HTML.** React Email output works with both. Postmark’s own templates use placeholders that Resend won’t fill in for you, so move that logic into your code.",
            "**Swap the webhook check.** Resend’s signature headers replace Postmark’s username and password, or the other way round.",
            "**Copy suppressed addresses.** Remember that Postmark keeps them per stream, so export each one.",
            "**Run both for two weeks.** Send new sign-ups through the new service and leave everyone else on the old one, then compare bounces.",
          ],
        },
        { p: "Postmark also has a migration guide written for people coming from Resend, which covers the differences between the two APIs. Keep the old account open for at least a month after the last email leaves it, since customers often write in about something they received weeks ago." },
      ],
    },
  ],
  faq: [
    ["Is Resend or Postmark better for password resets?", "Postmark has the edge, since its transactional stream is kept apart from bulk mail and its senders are vetted. Resend handles them well too, especially if you send resets from a subdomain that never carries marketing."],
    ["Does Postmark work with React Email?", "Yes. React Email produces standard HTML, which you can pass to Postmark’s API as the body of the message. You’ll do the rendering step in your own code."],
    ["Why did Postmark reject or delay my account?", "Every new account is read by a person, and a free email address or a vague description makes that harder. Reply with a clear note about what you send and how people signed up, and it often moves along."],
    ["Can Resend and Postmark both receive email?", "They can. Resend includes it on every plan. Postmark offers it on Free, Pro and Platform, while the Basic plan leaves it out."],
    ["Which is better for a startup?", "Resend suits most early startups because it’s quick to open and free up to 3,000 emails a month. Postmark becomes attractive once customers depend on your emails and someone is answering support questions daily."],
    ["Do either of them support HIPAA?", "Postmark says it isn’t HIPAA compliant and doesn’t sign the agreement you’d need. Resend’s position wasn’t clear from its public pages. This isn’t legal advice, so please check with a specialist before sending health information."],
  ],
  close: [
    "If you’re still undecided, request a Postmark account today and set up Resend while you wait. By the time the approval arrives, you’ll have a feel for one of them and can compare it with the other on your own emails.",
    "More choices are waiting in the [Resend alternatives](/blog/resend-alternatives) and [Postmark alternatives](/blog/postmark-alternatives) guides. You’re choosing between two good services here, so go with the one that lets you worry less.",
  ],
};
