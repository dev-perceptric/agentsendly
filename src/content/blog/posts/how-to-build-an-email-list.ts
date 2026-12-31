import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-build-an-email-list",
  keyword: "how to build an email list",
  title: "How to build an email list from zero",
  description: "Learn how to build an email list with permission: a reason to join, a clear form, personal invitations to copy and a plan for your first 100 subscribers.",
  intro: [
    "An email list is a group of people who’ve given you permission to write to them. You can take it with you if you change tools, and you can reach those people without depending on a social network’s rules. Building one from zero is slow in the first weeks, and it becomes easier once a few regular sources are in place.",
    "This guide helps you find your first 100 subscribers in a way that you can continue afterward. It follows Saltmarsh Walks, an imaginary company that offers guided coastal walks and has no list at all, from its first idea to a plan for eight weeks.",
  ],
  sections: [
    {
      id: "reason-to-join",
      title: "Give people a clear reason to join",
      blocks: [
        { p: "“Subscribe to our newsletter” asks for something and offers little in return. People share an address when they can picture what they’ll receive and why it’s useful to them. So your first task is to decide on that benefit, before you think about forms or tools." },
        { p: "Look for something your visitors already want from you. Guests of Saltmarsh Walks often ask which paths are dry enough to walk this week, so the owner decides to send a short path report every Friday. It’s useful even to people who never book a tour, and it only takes her half an hour, because she walks those paths anyway." },
        { p: "A free extra, such as a checklist or a discount, can raise the number of sign-ups. It works best when it’s closely related to your emails. A printed map of local paths attracts walkers, whereas a prize draw for a tablet attracts people who want a tablet, and most of them will leave or ignore you later." },
      ],
    },
    {
      id: "make-the-form",
      title: "Write a form that answers people’s doubts",
      blocks: [
        { p: "Someone about to type their address usually wonders what will arrive, how often, and whether it’s hard to stop. A good form answers these within two lines. Compare a typical form with an improved version:" },
        {
          table: {
            head: ["Part of the form", "First draft", "Improved version"],
            rows: [
              ["Heading", "Sign up for our newsletter", "Which coast paths are dry this weekend?"],
              ["Text", "Stay up to date with news and offers", "A short report every Friday, with one walk we recommend. Now and then we mention our tours."],
              ["Fields", "First name, last name, email, phone, birthday", "Email"],
              ["Button", "Submit", "Send me Friday’s report"],
              ["Under the button", "Nothing", "You can unsubscribe in any email. We don’t share your address."],
            ],
          },
        },
        { p: "Mentioning the tours is honest, and it prevents surprise when an offer arrives. Leave any consent box empty so that people tick it themselves, and link to your privacy policy. The rules for consent differ between countries, so treat this as general guidance and seek legal advice if you’re unsure." },
      ],
    },
    {
      id: "confirm",
      title: "Confirm each address with one email",
      blocks: [
        { p: "Ask new subscribers to click a link before you add them, which is known as double opt-in. It catches mistyped addresses and stops people from signing up someone else. You’ll lose a few who never click, and in exchange nearly every address on your list belongs to a person who wants to be there." },
        {
          email: {
            name: "A confirmation email",
            subject: "Please confirm your address for Friday’s path report",
            text: [
              "Hello,",
              "Someone, hopefully you, asked to receive the weekly path report from Saltmarsh Walks at this address.",
              "Please confirm, and you’ll get the next one on Friday: {{confirm_link}}",
              "If you didn’t ask for this, you can ignore this message. We won’t write again unless the link is used.",
              "Nell Ashby, Saltmarsh Walks",
            ],
          },
        },
        { p: "Keep this message short and free of offers, because its only job is to get one click. On the page that people see after signing up, tell them to look for the email and mention the sender name, since many confirmations are missed for lack of that hint." },
      ],
    },
    {
      id: "first-people",
      title: "Invite your first 30 people personally",
      blocks: [
        { p: "A form on a website with few visitors won’t fill itself. In the first two weeks, direct invitations will bring more people than anything else. Make a list of former customers, partners and acquaintances who’d have a real use for your emails, and write to each of them individually." },
        {
          email: {
            name: "A personal invitation to someone you know",
            subject: "Path conditions every Friday",
            text: [
              "Hi Martin,",
              "When you joined the harbor walk in September, you asked how to find out which paths are flooded. I’ve now started a short report that answers exactly that, and it goes out every Friday morning.",
              "If it sounds useful, you can sign up here: {{signup_link}}",
              "I haven’t added you, so there’s nothing to cancel if it isn’t for you. How did your new boots hold up?",
              "Best wishes,\nNell",
            ],
          },
        },
        { p: "This works because it refers to a real conversation and leaves the decision to Martin. Please avoid sending the same text to a hundred people at once, since a mass message from a personal mailbox can look like spam and may be limited by your provider." },
        { p: "For partners, ask for a small favor that also serves their own audience:" },
        {
          email: {
            name: "A request to a partner",
            subject: "A free path report for your guests",
            text: [
              "Hi Oona,",
              "Your guests at the Lantern Inn often ask our guides where they can walk safely after heavy rain. I now write a free report about this every Friday.",
              "Would you be willing to put a small card with the sign-up address in your breakfast room? I’ll print the cards and bring them over, and I’d be glad to recommend your Sunday breakfast in a coming issue.",
              "If you’d like to read one first, here’s last week’s: {{sample_link}}",
              "Kind regards,\nNell Ashby",
            ],
          },
        },
        { p: "A sample issue helps Oona judge the quality before she recommends it. The guests sign up themselves, so permission stays clear, and no list of names passes between the two companies." },
      ],
    },
    {
      id: "regular-sources",
      title: "Add sources that keep working",
      blocks: [
        { p: "After the first wave, you need places where new people come across the offer every week. Choose two or three from this table and set them up well." },
        {
          table: {
            head: ["Source", "How to do it", "Suits you when"],
            rows: [
              ["Your most visited pages", "Place the form in the text, close to a related passage", "You already have some visitors"],
              ["Checkout or booking", "Offer an unticked box with a line about the benefit", "You sell online"],
              ["In person", "Use a QR code on a card, or type addresses in on a tablet", "You meet customers face to face"],
              ["Your everyday email signature", "Add one line with a link", "You write many emails yourself"],
              ["Public past issues", "Put good issues on your site with a form below", "Your content answers things people search for"],
              ["Talks and workshops", "Offer the slides or notes by email", "You speak to groups"],
            ],
          },
        },
        { p: "Keep a note of the source for each new contact. It takes one hidden field in a form or a different link on each card, and later it shows you which places bring readers who stay. Collecting names on paper is possible as well, but handwriting leads to many wrong addresses, so confirm those with particular care." },
      ],
    },
    {
      id: "eight-week-plan",
      title: "A plan for the first eight weeks",
      blocks: [
        { p: "Here’s how the numbers might add up for Saltmarsh Walks. They’re an illustration, and yours will depend on how many people you meet and how many visit your site." },
        {
          table: {
            head: ["Weeks", "Main task", "New subscribers", "Total"],
            rows: [
              ["1 and 2", "Write the form and one sample issue, then send 40 personal invitations", "22", "22"],
              ["3 and 4", "Hand out cards at four walks with 12 guests each", "19", "41"],
              ["5 and 6", "Ask three partners, and add the form to the two busiest pages", "27", "68"],
              ["7 and 8", "Continue the walks and pages, and invite readers to forward an issue", "34", "102"],
            ],
          },
        },
        { p: "The website adds fewer people than many beginners expect. If 400 people visit each month and 2 in 100 sign up, that’s 8 subscribers. Moving the form to a better place might raise it to 12, but meeting guests on a walk brings more for now. When your site grows, the balance will change." },
        { p: "Start sending from the first week, even if only a handful of people receive it. If you wait until the list reaches 100, the earliest subscribers will have forgotten who you are." },
      ],
    },
    {
      id: "keep-them",
      title: "Look after the people who join",
      blocks: [
        { p: "Growth depends as much on keeping readers as on finding them. A list that gains 30 people a month and loses 25 grows very slowly. Send a welcome message on the day someone joins, keep to the schedule you promised, and write issues that match the reason they signed up. The guide to building a [welcome email series](/blog/welcome-email-series) shows how to plan those first days." },
        { p: "If growth stalls, find out where. Few visitors to the form means you need better places for it. Many visitors and few sign-ups points to the offer or the wording. When people join and leave within a month, the emails probably differ from what the form described." },
        { p: "It can be tempting to buy a list when progress feels slow. The people on it never agreed to hear from you, so they’re likely to complain, and that damages delivery for the subscribers you worked for. Ten people who said yes are a better foundation than ten thousand who didn’t." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Keeping your list in AgentSendly",
      blocks: [
        { p: "AgentSendly stores your [contacts and lists](/features/contact-lists), and you can add people by hand, from a CSV file or from your app. It asks where each import came from, which you can use in segments later. Bought or rented lists are refused." },
        { p: "There are no sign-up forms, so you’d use the form on your website and have your app add each confirmed person through the [API](/features/email-api). If you don’t have a developer and want forms included, a newsletter tool that has them, such as MailerLite or Kit, may be a more convenient place to begin." },
      ],
    },
  ],
  faq: [
    ["How long does it take to build an email list?", "Reaching the first 100 people often takes one to three months of regular effort, though it varies widely. A business that meets customers in person or has a busy website can go faster. After that, growth depends mainly on how many new people see your offer each week."],
    ["Can I add my existing customers to my email list?", "You can always send them messages about their orders. Marketing email is a separate matter, and whether you may send it without asking depends on the country and the circumstances. Asking them to opt in is the safest course, and it also tells you who’s interested."],
    ["Is double opt-in required?", "Few laws name it directly, but in some countries it’s the usual way to prove that a person agreed. It also protects your form against fake addresses. Unless you have a strong reason to skip it, it’s a good habit from the first day."],
    ["Do I need a website to build an email list?", "No, a single sign-up page is enough, and many newsletter services provide one. You can share its address in person, on cards or in your social profiles. A website helps later, when you want people to find you through search."],
  ],
  close: [
    "For today, write the two lines that will stand above your form and send them to one person who fits your audience. Ask what they think they’d receive, and adjust the words until their answer matches your plan.",
    "Then invite the first few people you know. A small list of readers who are glad to hear from you is already something worth having.",
  ],
  related: ["how-to-create-a-newsletter", "welcome-email-series", "email-list-cleaning"],
});
