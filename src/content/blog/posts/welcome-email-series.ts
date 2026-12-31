import { guide } from "../types.ts";

export const post = guide({
  slug: "welcome-email-series",
  keyword: "welcome email series",
  title: "How to build a welcome email series for new subscribers",
  description: "Plan a welcome email series that keeps your sign-up promise and introduces your business well. Includes four sample emails, timing and what to measure.",
  intro: [
    "The days after someone subscribes are when they’re most curious about you. They remember signing up, they know why they did it, and they expect to hear from you. A welcome email series uses that attention well by delivering what you promised, showing people your best work, and helping them get used to seeing your name in their inbox.",
    "This guide covers a series of four emails for new subscribers to a newsletter or a shop’s mailing list. You’ll plan the purpose of each one, see complete examples from an invented seed company, and learn how to handle details such as discounts and regular newsletters. If your new people are users of a software product, the [onboarding sequence guide](/blog/onboarding-email-sequence) will suit you better, because it’s about helping them set something up.",
  ],
  sections: [
    {
      id: "sign-up-promise",
      title: "Begin with the promise on your sign-up form",
      blocks: [
        { p: "Read your own form as a stranger would. It might say “Get 10% off your first order” or “Monthly growing advice”, and that line is the reason people gave you their address. The first email has to keep that promise before it does anything else. When a person signs up for advice and receives a sales message, they learn that your emails aren’t what they expected, and that’s hard to change afterward." },
        { p: "This is also a good moment to improve the form. If it says how often you write and what about, the welcome series only needs to confirm it. If it says “Join our newsletter” and nothing more, add a few words on what subscribers get." },
        { p: "Some businesses ask new subscribers to confirm their address by clicking a link. In that case, start the series after the confirmation. The confirmation message itself should stay very short, with one button and a sentence that explains it, because everything else depends on that click." },
      ],
    },
    {
      id: "plan-four",
      title: "Plan four emails, each with its own purpose",
      blocks: [
        { p: "Four emails over about ten days work well for many small businesses. That’s enough to make an introduction, and it’s short enough that people don’t tire of you before your regular mail begins. The plan below is for Northfold Seeds, a made-up company that sells vegetable seeds and sends a monthly letter." },
        {
          table: {
            head: ["Email", "When", "Purpose", "The one thing to do"],
            rows: [
              ["First", "Within minutes", "Deliver the promise and set expectations", "Use the sowing calendar"],
              ["Second", "Day 2", "Show your most helpful work", "Read one guide"],
              ["Third", "Day 5", "Learn what this person needs", "Answer one question"],
              ["Fourth", "Day 9", "Make a first purchase easier", "Look at a starter set"],
            ],
          },
        },
        { p: "The order has a reason behind it. You give twice before you ask for anything, and the question in the third email costs the reader only a click. By the time you mention products, the subscriber has seen that your advice is worth having." },
        { p: "Fewer emails are fine as well. If you don’t have four things worth saying, send two good ones. A single welcome email that arrives at once and keeps its promise is already better than a first contact three weeks later, when people have forgotten that they signed up." },
      ],
    },
    {
      id: "first-two",
      title: "Write the first two emails",
      blocks: [
        { p: "The first email arrives while the subscriber may still have your website open. Put the thing they came for near the top, tell them how often you’ll write, and invite a reply. Asking people to add your address to their contacts is reasonable too, provided it comes after the useful part." },
        {
          email: {
            name: "Email 1: keep the promise",
            subject: "Your sowing calendar is here",
            text: [
              "Hello {{first_name}},",
              "Welcome to Northfold Seeds. Here’s the sowing calendar you signed up for:",
              "[Open the calendar]",
              "Choose your region at the top, and it’ll show what can go in the ground this month. It prints on one page, in case you’d like to pin it up in the shed.",
              "You’ll get three more short emails from us over the next ten days, and then one letter on the first Sunday of each month. If that turns out to be more than you want, there’s a link at the bottom of every email to stop them.",
              "What are you hoping to grow this year? Reply and tell us. We read every answer, and it helps us decide what to write about.",
              "Petra and Olli, Northfold Seeds",
            ],
          },
        },
        { p: "For the second email, choose the page or article that customers have thanked you for most often. One strong recommendation is easier to act on than a list of ten links. Explain what problem it solves, and give away a useful part of the answer in the email itself, so that people who don’t click still gain something." },
        {
          email: {
            name: "Email 2: share your best advice",
            subject: "Why seedlings grow tall and thin",
            text: [
              "Hello {{first_name}},",
              "The question we hear most in spring is why young tomato plants grow tall and pale and then fall over. The cause is nearly always too little light combined with too much warmth.",
              "A windowsill gives light from one side only, so the plant stretches toward it. Moving the pots to a cooler room of about 16°C and turning them every day makes a visible difference within a week.",
              "Our full guide has photos of each stage, and it explains how to save seedlings that have already stretched:",
              "[Read the seedling guide]",
              "Later this week, we’ll ask you one quick question so that our letters fit the garden you have.",
              "Petra and Olli",
            ],
          },
        },
      ],
    },
    {
      id: "last-two",
      title: "Use the last two to learn and to offer",
      blocks: [
        { p: "The third email asks a question whose answer will change what you send later. Limit it to a few choices that a person can click, and only ask if you’re going to act on it. Northfold wants to know where people grow, because advice for a balcony is of little use to someone with a large plot. The guide to [segmenting your list](/blog/email-segmentation) shows what to do with the answers." },
        {
          email: {
            name: "Email 3: ask one question",
            subject: "Where do you grow your vegetables?",
            text: [
              "Hello {{first_name}},",
              "We’d like to send you advice that suits your space. Which of these is closest to yours? One click is all we need.",
              "[A balcony or windowsill]",
              "[A small garden]",
              "[A large plot or allotment]",
              "[I haven’t started yet]",
              "From next month, the first part of our letter will match your answer. If you skip the question, you’ll get the general version, which has something for everyone.",
              "Petra and Olli",
            ],
          },
        },
        { p: "The last email introduces what you sell. Help the reader choose by naming the product that suits a beginner and saying who it isn’t for. That honesty makes the recommendation more believable, and it prevents returns." },
        {
          email: {
            name: "Email 4: suggest a first purchase",
            subject: "Five vegetables that are kind to beginners",
            text: [
              "Hello {{first_name}},",
              "If you’re choosing seeds for a first season, we’d suggest radishes, lettuce, bush beans, zucchini and chard. They sprout quickly, forgive an irregular watering schedule, and give you something to eat within two or three months.",
              "We sell the five together as a starter set for $14, with a card that explains when to sow each one:",
              "[See the starter set]",
              "If you’ve grown vegetables for years, you’ll probably find it too basic. In that case, the page of older tomato varieties may interest you more.",
              "This is the last of our welcome emails. The next monthly letter comes on {{next_letter_date}}, and you can write to us at any time before then.",
              "Petra and Olli, Northfold Seeds",
            ],
          },
        },
      ],
    },
    {
      id: "details",
      title: "Handle discounts, buyers and newsletters",
      blocks: [
        { p: "A few practical questions come up as soon as the series meets real subscribers. It’s worth settling them before launch, since each one affects what people receive." },
        {
          list: [
            "**If you promised a discount,** put the code in the first email in plain text, with its end date and any limits. When it’s close to expiring, one reminder is fair, and it can replace the fourth email.",
            "**If someone buys during the series,** stop suggesting a first purchase. Move them to the messages you send to customers, or let them finish the helpful emails and skip the last one.",
            "**If your newsletter goes out in the same week,** leave new subscribers out until their series ends. Otherwise they might get the monthly letter an hour after the first welcome.",
            "**If someone was already a subscriber,** don’t welcome them again. Check that filling in the form a second time doesn’t restart the series.",
            "**If you only have an email address,** begin with “Hello” on its own. Asking for a name on the form is optional, and a shorter form is easier to complete.",
          ],
        },
        { p: "Choose the sender with care too. The name that appears in the inbox should be the one people saw on your website. If you’d like to use a person’s name, combine the two, as in “Petra at Northfold Seeds”, so that nobody wonders who’s writing." },
      ],
    },
    {
      id: "measure-welcome",
      title: "See if the series is doing its job",
      blocks: [
        { p: "Measure the series by what subscribers do during their first month, because that shows more than the figures for a single message. Take everyone who joined in March and count how many clicked at least once by the end of April, how many bought something, and how many left. Then compare the March group with later ones as you make changes." },
        { p: "As an example, imagine that 250 people joined, 95 clicked something, 20 placed an order and 12 unsubscribed. If you rewrite the second email in April and the number who click rises to 115 out of 250, the change is probably worth keeping. With small groups like these, a difference of a few people can be chance, so give each version time before you judge it." },
        { p: "Opens are only a rough guide, since some mail apps load pictures whether or not anyone reads the message. Clicks and replies tell you more, and the replies to your first email are especially valuable because people describe what they want in their own words." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Building a welcome email series with AgentSendly",
      blocks: [
        { p: "AgentSendly includes a ready-made welcome series among its [automations](/features/automations), so you can replace the text with your own and adjust the waits. It starts when someone joins a list you choose. A person goes through it once by default, and people who joined before it went live won’t be sent a late welcome." },
        { p: "A link in the third email can start another automation for the people who click it, which is one way to act on their answer. Going live needs a paid plan, and because there’s no sign-up form included, your website would add new subscribers through the API. To weigh other options first, you can read the comparison of [welcome email software](/blog/welcome-email-software)." },
      ],
    },
  ],
  faq: [
    ["How soon should the first welcome email arrive?", "Within a few minutes, if your tool allows it. The person may be waiting for a code or a download, and they’re most likely to recognize you right after signing up. The other emails can follow at intervals of two to four days."],
    ["Should a welcome series include a discount?", "Only if it suits your business. A discount can encourage a first order, but it also attracts some people who never buy at full price. If you offer one, state it on the form and send the code at once, so nobody has to go looking for it."],
    ["Can I send a welcome series to people who joined months ago?", "It’s better not to, because the wording assumes that they’ve only now subscribed. Write them one email that reminds them who you are and why they’re on the list, and make leaving easy. After that, they can join your regular newsletter."],
    ["What should I write in the subject line of a welcome email?", "Name what the person asked for, such as “Your sowing calendar is here”. It’s easy to recognize in a busy inbox, and it confirms that the sign-up worked. A plain “Welcome to Northfold Seeds” is a good choice when there’s nothing to deliver."],
  ],
  close: [
    "A good place to start is the first email, because everyone on your list will receive it. Write it today using the promise on your sign-up form, and add the other three over the coming weeks.",
    "New subscribers have shown some trust by giving you their address, and a warm, useful welcome is a fine way to thank them.",
  ],
  related: ["onboarding-email-sequence", "welcome-email-software", "how-to-build-an-email-list"],
});
