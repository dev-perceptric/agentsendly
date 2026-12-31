import { guide } from "../types.ts";

export const post = guide({
  slug: "email-segmentation",
  keyword: "email segmentation",
  title: "Email segmentation: how to segment your email list",
  description: "Learn email segmentation with data you already have: four segments to start with, clear rules to write, sample emails and a fair way to check the results.",
  intro: [
    "Email segmentation means dividing your contacts into groups so that each group receives the messages that fit it. A language school, for example, can tell beginners about its first Spanish course and tell advanced students about its conversation evenings. Each person gets fewer emails, and more of them are relevant.",
    "You can start with very little data. This guide shows you how to choose a first segment, turn it into a precise rule, and write to it in a way that makes the difference worthwhile. Most of the examples come from a made-up school called Avenida, with 3,200 contacts and one person looking after its email.",
  ],
  sections: [
    {
      id: "start-with-the-message",
      title: "Begin with a message, then find its audience",
      blocks: [
        { p: "It’s easy to begin by listing everything you know about your contacts and creating a group for each detail. That often ends in dozens of segments that nobody uses. A more practical order is to look at the emails you plan to send in the next two months and ask, for each one, who would be bothered by it or have no use for it." },
        { p: "Avenida plans to announce a beginner course, a price change for current students and a summer party. The party is for everyone, so it needs no segment. The price change concerns only current students, and the beginner course is of little use to someone who already speaks good Spanish. Two of the three emails call for a segment, and that gives the school a clear place to begin." },
      ],
    },
    {
      id: "data-you-have",
      title: "List the information you can use",
      blocks: [
        { p: "Segments are built from three broad kinds of information: what people told you, what they did, and where they are in their relationship with you. You probably hold some of each already, even if it’s spread over several systems." },
        {
          table: {
            head: ["Information", "Where it usually is", "How reliable it is", "Example of use"],
            rows: [
              ["Interests chosen at sign-up", "Your form", "High at first, and it fades as people change", "Send only the topics someone picked"],
              ["Purchases or plan", "Shop, billing or booking system", "High", "Separate customers from people who haven’t bought"],
              ["Clicks in your emails", "Your email service", "Good", "Follow up with people who looked at a course page"],
              ["Opens in your emails", "Your email service", "Low, since some apps load pictures automatically", "A rough hint, used beside other signs"],
              ["Sign-up date", "Your email service", "High", "Treat new subscribers more gently"],
              ["City or country", "Orders, or a question on your form", "High when the person gave it", "Announce a local event"],
            ],
          },
        },
        { p: "Collect only what you’ll use. Each extra question on a form gives people a reason to stop, and personal data brings duties under privacy laws. Avoid building groups around sensitive matters such as health or beliefs unless you’ve taken advice, and ask yourself whether a reader would be comfortable knowing why they received the email." },
      ],
    },
    {
      id: "four-first-segments",
      title: "Four segments that suit most senders",
      blocks: [
        { p: "If you don’t know where to start, these four groups cover many everyday needs. You can create them from a sign-up date, a record of purchases and clicks." },
        {
          list: [
            "**New subscribers, who joined in the last 30 days.** They’re still learning who you are, so give them an introduction and keep them out of heavy promotions for the first week or two.",
            "**Engaged people who haven’t bought.** They click but haven’t become customers. Answers to common doubts, such as how a trial lesson works, tend to help them more than another announcement.",
            "**Current customers.** They need practical information and news about what they already have. A discount meant for newcomers can annoy them, so leave them out of it or offer them something of their own.",
            "**People who’ve gone silent.** They’ve shown no activity for six months or so. Write to them less often, and ask at some point whether they’d like to stay.",
          ],
        },
        { p: "Some contacts will fit two of these at once, such as a customer who joined last week. Decide which group takes priority, because otherwise that person receives both emails. A simple order is customer first, then new subscriber, then the others." },
      ],
    },
    {
      id: "write-the-rule",
      title: "Turn an idea into a precise rule",
      blocks: [
        { p: "A phrase like “interested beginners” means something slightly different to each person on your team. A rule removes the doubt, since anyone can check whether a contact fits it. Here’s how Avenida builds its rule for the beginner course." },
        {
          steps: [
            "**Write the group as a sentence.** “People who may want to start Spanish and aren’t studying with us now.”",
            "**Replace each vague word with a fact.** “May want to start” becomes “chose Beginner on the form, or clicked the beginner page in the last 90 days.” “Aren’t studying with us” becomes “current_student is no.”",
            "**Decide between all and any.** A contact needs to meet either condition about interest, and must also meet the one about not being a student. Mixing these up is the most common error, so read the finished rule aloud.",
            "**Look at the count and at ten people.** Avenida’s rule finds 640 contacts. The owner opens ten at random and discovers a teacher among them, so she adds a condition that leaves out staff.",
          ],
        },
        { p: "Check the size before you spend time on a special version of an email. A group of 25 people may be better served by a few personal messages. If the count is surprisingly small, a field is often empty for most contacts, so look at how many people have any value in it." },
      ],
    },
    {
      id: "change-the-email",
      title: "Change the email to fit the group",
      blocks: [
        { p: "A segment has value only when the message differs. The two emails below share one piece of news, that Avenida has a new teacher, but they answer different questions." },
        {
          email: {
            name: "For people who haven’t taken a course",
            subject: "Start Spanish with Lucía this April",
            text: [
              "Hi {{first_name}},",
              "If you’ve been thinking about learning Spanish, our new beginner course may be a good time to start. Lucía Ortega teaches it on Tuesdays at 18:30, and you don’t need to know a single word beforehand.",
              "There are ten places in the group, so everyone gets to speak in each lesson. The first evening is a free trial, and you can decide afterward whether to continue.",
              "Reserve a trial place: {{trial_link}}",
              "Best wishes,\nSofia at Avenida",
            ],
          },
        },
        { p: "Newcomers tend to worry about their level and about committing too early, so this version deals with both. Current students already know how the lessons work, and they need something else:" },
        {
          email: {
            name: "For current students",
            subject: "A new teacher, and an extra conversation hour",
            text: [
              "Hi {{first_name}},",
              "Lucía Ortega joins our team in April. Your own course and teacher stay the same, so there’s nothing you need to change.",
              "Lucía will also lead a conversation hour on Thursdays at 19:00. It’s included in your course fee, and it’s a relaxed way to practice what you’ve covered in class.",
              "See the topics for April: {{topics_link}}",
              "See you in class,\nSofia at Avenida",
            ],
          },
        },
        { p: "Students would first wonder whether they’re losing their teacher, so the email answers that at once. When you have little time, change the subject line, the first paragraph and the button, and leave the rest alone. Those parts carry most of the meaning." },
      ],
    },
    {
      id: "check-the-results",
      title: "Check whether the segment helped",
      blocks: [
        { p: "Smaller groups often show higher rates, and that alone doesn’t prove anything. The people in them were more interested to begin with. Look at the total number of useful actions as well, together with what it cost you in unsubscribes." },
        { p: "Suppose Avenida’s last course announcement went to all 3,200 contacts and brought 32 trial bookings and 19 unsubscribes. This time, 640 people in the segment receive it, which leads to 29 bookings and 1 unsubscribe. The school has slightly fewer bookings from one-fifth of the emails, and 2,560 people were spared a message that had little to do with them. Over a year, that protects the attention of the whole list." },
        { p: "If total bookings had dropped to 12, the rule would probably be too narrow. In that case, loosen one condition, for example by extending 90 days to 180, and compare again with the next course." },
      ],
    },
    {
      id: "common-problems",
      title: "Problems to watch for",
      blocks: [
        {
          list: [
            "**Too many segments.** Every group needs its own content, and most small teams can look after three to six. Remove those you haven’t used in the past three months.",
            "**Old information.** Someone who chose Beginner two years ago may be fluent by now. Give interests an age limit in your rule, or invite people to update their preferences once a year.",
            "**Groups that go stale.** A copied list stays as it was on the day you made it. Where your tool offers segments that update themselves, use them for anything that changes.",
            "**People who receive nothing.** After several months of segmenting, look for contacts who belong to no group. They may have missed even your general news.",
          ],
        },
        { p: "Segments also depend on tidy contacts. If the same person appears twice with different details, they may land in two opposite groups, so it helps to [clean your list](/blog/email-list-cleaning) first." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Segmenting contacts in AgentSendly",
      blocks: [
        { p: "In AgentSendly, a [segment](/features/segments) is a rule with up to 20 conditions, and it can require all of them or at least one. You can use what people opened, clicked or were sent, the lists they’re on, and any field of your own, such as a level or a city. The app shows who fits before you send, and segments are part of every plan." },
        { p: "When you send a [campaign](/features/campaigns) on a paid plan, you can include some segments and leave others out, and membership is worked out when the campaign starts. Purchases aren’t collected automatically, so your app would save them as a field through the API, or you could import them in a CSV file." },
      ],
    },
  ],
  faq: [
    ["What’s the difference between a segment and a list?", "A list usually holds people who were added to it, for example through a form for one newsletter. A segment is a rule that picks people by their details or activity, and in many tools its members change by themselves. Lists suit choices people made, and segments suit facts that change."],
    ["How big should a list be before I segment it?", "There’s no fixed minimum, since separating customers from non-customers can help with a few hundred contacts. The better test is whether you have different things to say to each group. With fewer than about 200 people, one good email to everyone is often a fair use of your time."],
    ["How many segments should I have?", "Begin with one or two and add another when an email you’ve planned calls for it. Small teams often manage well with three to six. If you can’t remember what a segment is for, it can probably go."],
    ["Can I segment without tracking opens?", "Yes, and the result may be more dependable. Purchases, form answers, sign-up dates and clicks all come from something the person did on purpose. Opens are affected by mail apps that load pictures automatically, so they shouldn’t decide much by themselves."],
  ],
  close: [
    "A good next step is to take the email you plan to send next and name one group that has no use for it. Leave that group out this time, and you’ve made your first segment without any new data.",
    "Your readers may never notice what you spared them, but over time they’ll find that your emails tend to be worth opening.",
  ],
  related: ["email-list-cleaning", "saas-email-marketing", "email-cadence"],
});
