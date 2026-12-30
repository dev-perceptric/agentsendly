import type { PostFile } from "../types.ts";

export const post: PostFile = {
  slug: "mailgun-vs-amazon-ses",
  keyword: "mailgun vs amazon ses",
  title: "Mailgun vs Amazon SES: which one should you pick in 2027?",
  description: "Mailgun vs Amazon SES for technical teams: inbound mail, many domains, regions, HIPAA and the full cost once SES extras like dedicated IPs are added.",
  category: "Comparisons",
  intro: [
    "If you’re weighing Mailgun against Amazon SES, you’re probably past the beginner stage. You may have several domains to manage, incoming mail to process, a compliance form on your desk, or all of these at once. A pretty dashboard isn’t what you’re after.",
    "Both services can do serious work, and both leave plenty of control with you. They charge for it differently. Mailgun bundles its abilities into monthly plans. SES sells each part on its own, very cheaply, and expects you to assemble them.",
    "That makes headline prices misleading here. A fair comparison adds the same parts to both sides, so that’s what this guide does: inbound mail, dedicated IPs, address checks and separate senders, with the sums shown.",
  ],
  before: [
    {
      id: "verdict",
      title: "The verdict for busy readers",
      blocks: [
        {
          list: [
            "**Pick Mailgun** if you want these abilities ready to use, with a support team that knows email and a console your whole team can learn in a morning.",
            "**Pick Amazon SES** if you’re on AWS, you’d rather connect parts than buy a bundle, and your volume makes a price of $0.16 per 1,000 emails hard to ignore.",
            "**Compliance alone won’t separate them.** Mailgun lists HIPAA, and SES is on Amazon’s list of HIPAA-eligible services. Both offer EU regions.",
          ],
        },
        { p: "Under about 50,000 emails a month, Mailgun tends to be the better use of a team’s time. Over 250,000, SES usually wins on cost even after you add the extras. The space in between depends on who’ll be doing the work." },
      ],
    },
    {
      id: "same-job-two-ways",
      title: "The same jobs, done two ways",
      blocks: [
        {
          table: {
            head: ["Job", "Mailgun", "Amazon SES"],
            rows: [
              ["Process incoming mail", "Routes that match, forward or post to your app", "Rules that save to S3 or pass to SNS or Lambda"],
              ["Hear about events", "Signed webhooks to your app", "Published to SNS, EventBridge, Firehose or CloudWatch"],
              ["Check addresses", "$1.20 per 100, or $0.80 on Scale", "$0.01 each"],
              ["Get a dedicated IP", "Included at 100,000, extra ones $59 a month", "$24.95 a month for a standard one"],
              ["Keep customers’ sending apart", "Subaccounts, on contract plans", "Tenants, on Enterprise or as an add-on"],
              ["Choose a region", "US or EU", "More than 30 worldwide"],
              ["Largest message", "25 MB", "40 MB"],
              ["Look up past emails", "1 to 30 days of logs, by plan", "A log you set up yourself"],
            ],
          },
        },
        { p: "Read down the middle column and you’ll see finished features. Read down the right one and you’ll see connections to other AWS services. That’s the choice in miniature." },
      ],
    },
  ],
  listTitle: "Mailgun and Amazon SES, examined",
  listIntro: "What each one does well for a technical team, and what it leaves on your plate.",
  items: [
    {
      tool: "mailgun",
      best: "Technical teams that want advanced email features without assembling them",
      like: "Inbound, validation and sending are designed to work together",
      body: [
        "Compared with SES, Mailgun feels complete. An event arrives at your app already signed, with a clear name and a reason. An incoming message is parsed into fields. An address can be checked with one call. Each of those exists in the AWS world too, but there you’re the one connecting them.",
        "It’s also easier to share. Foundation has unlimited users, so a developer, a support lead and a contractor can each have a login without anyone writing an access policy. Logs are searchable in the console, and stored messages can be opened for a day on Foundation or up to seven on Scale.",
        "Support comes from people who deal with email all day. Tickets are open to everyone, and Scale adds phone and chat. When a mailbox provider suddenly turns your mail away, that kind of experience is worth having on the other end of the line.",
        "You’ll pay for the packaging as you grow. At 100,000 emails, Foundation costs $75 where SES charges $16 for the sending. Some useful parts sit outside the plans as well: inbox placement and reputation monitoring belong to Optimize, a separate product.",
      ],
      features: [
        ["Sending API with signed webhooks", "Free"],
        ["Inbound routing", "Free"],
        ["Customizable dashboard", "Basic, $15 a month"],
        ["Unlimited users", "Foundation, $35 a month"],
        ["Dedicated IP as an extra", "Foundation, $35 a month"],
        ["Dedicated IP pools and phone support", "Scale, $90 a month"],
      ],
      good: ["Advanced features work on the first day", "Colleagues can log in without AWS access", "Support staff specialise in email", "Bounces are labelled temporary or permanent for you"],
      improve: ["Costs several times more than SES per email", "Two regions, so no local storage in Asia or South America", "Separating customers into subaccounts needs a contract"],
      pick: "you want inbound mail, validation and good webhooks this month, and your engineers have a full plate already.",
      skip: "you’re sending over 250,000 emails a month from an AWS setup that somebody maintains well. SES will cost far less.",
      wrap: "Mailgun charges for assembly, and it’s a tidy piece of assembly.",
    },
    {
      tool: "ses",
      best: "AWS teams who like to choose and connect each part themselves",
      like: "You can add one feature at a time and pay only for that one",
      body: [
        "Amazon SES gives you a menu. Under à la carte pricing you pay $0.10 per 1,000 emails, then add what you need: a standard dedicated IP at $24.95 a month, address checks at a cent each, inbound mail at $0.10 per 1,000. Essentials rolls sending and deliverability insights into $0.16.",
        "This suits a team that knows which three features it wants and would resent paying for ten. It also suits unusual shapes of work. You could receive 200,000 emails a month, save each one to storage and run a function on every attachment, and the receiving itself would cost about $20 before storage and data.",
        "For platforms that send on behalf of their own customers, tenants keep each sender’s reputation apart, so one careless customer has less chance of hurting the rest. Mailgun has subaccounts for this, though its information page places them on contract plans.",
        "The effort is real, and it continues after launch. Permissions, event queues, a log, alarms and the approval request for each region are all yours. AWS Support is there if you get stuck, but its help is about AWS, and the finer points of inbox placement will mostly be up to you.",
      ],
      features: [
        ["Sending with no monthly fee", "Essentials, $0.16 per 1,000"],
        ["Event publishing", "Every account"],
        ["Inbound email", "À la carte, $0.10 per 1,000"],
        ["Standard dedicated IP", "À la carte, $24.95 a month"],
        ["Address validation", "Pro, or $0.01 an address"],
        ["Tenants for separate senders", "Enterprise, or as an add-on"],
        ["Email archiving", "Add-on on every plan"],
      ],
      good: ["Pay for exactly the parts you use", "Incoming mail can trigger any AWS service", "Regions on most continents", "Room for messages up to 40 MB"],
      improve: ["Every useful part needs connecting and looking after", "New accounts are held to 200 emails a day until approved", "Working out next month’s cost takes a spreadsheet"],
      pick: "you have solid AWS skills in-house, large or uneven volume, and a clear idea of what you want to build.",
      skip: "you’d like someone else to have solved the common problems already. Mailgun has, and its free plan lets you see how.",
      wrap: "SES is a superb set of parts for people who enjoy building with parts.",
    },
  ],
  afterList: [
    {
      id: "full-cost",
      title: "The full cost with matching features",
      blocks: [
        { p: "Comparing $16 with $75 isn’t quite fair, because the $75 includes more. This table adds one dedicated IP and 1,000 address checks a month to both sides, using SES à la carte prices." },
        {
          table: {
            head: ["100,000 emails a month", "Mailgun Foundation", "Amazon SES"],
            rows: [
              ["Sending", "$75", "$10"],
              ["One dedicated IP", "Included", "$24.95"],
              ["1,000 address checks", "$12", "$10"],
              ["Total", "$87", "$44.95, plus data and other AWS services"],
            ],
          },
        },
        { p: "So the true gap is around $42 a month, a good deal narrower than the first impression. That’s before anyone’s time is counted. If running SES takes even one hour of engineering a month, the two are close to level. The gap opens again as you grow, because SES adds about $10 for each further 100,000 emails at à la carte prices." },
        { p: "At small volumes, the monthly plan is easier to predict. 10,000 emails cost $15 on Mailgun and $1.60 on SES Essentials. At 50,000 it’s $35 and $8. Those look like large ratios, though the sums are small enough that convenience can reasonably win." },
      ],
    },
    {
      id: "incoming",
      title: "Incoming mail: routes or receipt rules?",
      blocks: [
        { p: "With Mailgun, you write a route such as “anything sent to `reply+*@` goes to this URL”, and your app gets the sender, subject, text and attachments as separate fields. Most teams could have it working in a day." },
        { p: "With SES, a receipt rule usually saves the raw message to S3 and tells a Lambda function it has arrived. Your function opens the file and parses it, using a library to deal with attachments and odd encodings. That’s more to write, and in exchange you keep the original message for as long as you like and can process it however you want." },
        { p: "Check your region before you plan around this. Receiving isn’t available in every SES region, and moving later means changing MX records." },
      ],
    },
    {
      id: "many-senders",
      title: "Sending for many customers",
      blocks: [
        { p: "If your product sends email as your customers, from their own domains, the main risk is that one bad sender harms everyone. Ask how each service helps you contain that." },
        { p: "Mailgun’s Foundation plan holds 1,000 domains for $35, and each domain has its own statistics and suppression list. That’s a comfortable base for an agency or a small platform. Fuller separation, with subaccounts, is a conversation with sales." },
        { p: "SES lets you verify many domains in one account, but your account’s bounce and complaint rates are judged as a whole unless you use tenants. They come with Enterprise at $500 a month per region plus usage, or as an add-on. A platform with thousands of customers will find that reasonable. One with 20 may not." },
      ],
    },
    {
      id: "data-rules",
      title: "Regions, health data and audits",
      blocks: [
        { p: "Both can keep email in the EU, which already puts them ahead of many rivals. SES goes wider, with regions across the world and two for US government work. Mailgun keeps it to a choice of two, managed from the same account." },
        { p: "For health data, Mailgun lists HIPAA support and SES is HIPAA-eligible. In each case you’d need the right agreement in place and a careful setup, since eligibility describes what’s possible and your configuration decides what’s true. This isn’t legal advice, so please involve someone who does this for a living." },
        { p: "When an auditor asks who can see customer emails, AWS permissions can answer in fine detail. Mailgun’s single sign-on on Scale helps with the same question, at a broader level." },
      ],
    },
    {
      id: "switch-plan",
      title: "A plan for switching",
      blocks: [
        { p: "Most moves go from Mailgun to SES, as volume grows. These steps assume that direction." },
        {
          steps: [
            "**Pick a region and request production access.** Check that it supports receiving if you need it.",
            "**Verify each domain.** With dozens of them, script it through the SES API and give your customers their new DNS records early.",
            "**Rebuild events.** Send SES notifications through SNS to a new address in your app, and translate them into the names you already store.",
            "**Load suppressions.** Export bounces, complaints and unsubscribes from every Mailgun domain.",
            "**Move outgoing mail domain by domain.** Begin with your own, then the smallest customers.",
            "**Move incoming mail once sending is calm.** Test your parser with a hundred saved messages, including a few ugly ones, before the MX records change.",
          ],
        },
        { p: "Going from SES to Mailgun is mostly subtraction. Set up routes and webhooks first, confirm that your app receives both, and then retire the queues and Lambda functions one at a time. Keep your own event log, since Mailgun’s smaller plans won’t hold history for long." },
      ],
    },
  ],
  faq: [
    ["Is Amazon SES cheaper than Mailgun?", "Yes. 50,000 emails cost about $8 on SES and $35 on Mailgun. Adding a dedicated IP and address checks to SES narrows the gap, but it stays cheaper on the bill itself."],
    ["Does Mailgun use Amazon SES?", "No, Mailgun runs its own sending infrastructure and belongs to Sinch. The two are separate choices, which is why some companies keep one as a backup for the other."],
    ["Which is better for receiving email?", "Mailgun is quicker to set up, since it parses each message and sends it to your app. SES gives you the raw message in your own storage, which is better when you want to keep originals or run several steps on them."],
    ["Can both send from the EU?", "They can. Mailgun offers an EU region from the same account, and SES has several EU regions. SES asks you to request production access in each region you use."],
    ["Does SES have logs like Mailgun?", "It reports events, but doesn’t give you a ready searchable log in the same way. You’d publish events to a store of your choice and build a simple search over it."],
  ],
  close: [
    "To make this concrete, list the three email features you can’t do without and price them on both. Three is usually enough to show whether you want a bundle or a box of parts.",
    "If you’d like something in between, the guides to [Amazon SES alternatives](/blog/amazon-ses-alternatives) and [Mailgun alternatives](/blog/mailgun-alternatives) are worth a look, and [dedicated IP services](/blog/dedicated-ip-email-service) go deeper on that one topic. Whatever you build, build the log first. You’ll thank yourself.",
  ],
};
