import { guide } from "../types.ts";

export const post = guide({
  slug: "shared-inbox-best-practices",
  keyword: "shared inbox best practices",
  title: "Shared inbox best practices: how to run one as a team",
  description: "Shared inbox best practices for small teams: clear ownership, simple statuses, response times, handovers and saved answers, with samples to copy.",
  intro: [
    "A shared inbox is one mailbox, such as `support@example.com`, that several people read and answer together. It works well when everyone knows who’s looking after which message. Without that agreement, some customers get two different answers and others get none.",
    "The practices in this guide are meant for teams of two to about fifteen people, with any tool. You’ll set up ownership and statuses, choose a response time you can keep, write answers that others can reuse, and build a short routine that stops messages from being forgotten.",
  ],
  sections: [
    {
      id: "one-owner",
      title: "Give every conversation one owner",
      blocks: [
        { p: "The most important rule is that each message belongs to one named person from the moment someone picks it up until it’s finished. When a message belongs to the whole team, each person can reasonably believe that a colleague has it. Ownership removes that doubt." },
        { p: "Being the owner doesn’t mean knowing the answer. It means making sure that the customer gets one, even when the information has to come from finance or the warehouse. The customer continues to hear from the same person, and they don’t need to tell their story again." },
        {
          table: {
            head: ["Way of assigning", "Works well when", "Watch out for"],
            rows: [
              ["People take the oldest message first", "Two to four people with similar skills", "Hard messages being left for someone else"],
              ["One person sorts and hands out", "More than about 40 new messages a day, or many topics", "Everything waiting if that person is away"],
              ["Topics have fixed owners", "Billing, technical and sales questions need different knowledge", "Uneven workloads, so agree on a deputy for each topic"],
              ["A daily rota", "The inbox is a side task beside other work", "Unfinished messages at the change of day"],
            ],
          },
        },
        { p: "Choose one way and write it down. If you’re unsure, begin with the first, together with one rule: take the message at the top, without picking out the easy ones." },
      ],
    },
    {
      id: "statuses",
      title: "Keep the statuses simple",
      blocks: [
        { p: "A status tells everyone what a message needs next. Four are enough for most teams, and it’s better to have a few that are always correct than ten that nobody keeps up to date." },
        {
          list: [
            "**New:** nobody has taken it yet. This list should be empty, or close to it, at the end of each day.",
            "**Open:** it has an owner, and the next step is yours.",
            "**Waiting:** you’ve answered and need something from the customer or a supplier. Add a date for checking again.",
            "**Done:** the question is settled. If the customer writes again, it should return to Open with the same owner.",
          ],
        },
        { p: "Waiting is the status where messages get lost. An owner might write “I’ll ask our supplier and let you know”, and then no reminder ever appears. A follow-up date solves this, and so does a weekly look at everything that’s been waiting for more than five days." },
        { p: "If your mailbox has no statuses, folders or labels with these names will do the job. Use the same labels for everybody, and avoid personal ones in the shared space, because colleagues can’t tell what they mean." },
      ],
    },
    {
      id: "response-time",
      title: "Agree on a response time you can keep",
      blocks: [
        { p: "People are generally patient when they know how long they’ll wait. Set a target for the first helpful answer, count it in working hours, and choose one that you can meet on an ordinary Monday. You can always shorten it later." },
        {
          table: {
            head: ["Priority", "Examples", "A reasonable first target"],
            rows: [
              ["Urgent", "Can’t sign in, charged twice, delivery is today", "2 working hours"],
              ["Normal", "Order questions, changes, how something works", "1 working day"],
              ["Can wait", "Suggestions, partnership ideas, general feedback", "3 working days"],
            ],
          },
        },
        { p: "Check the target against the time you have. Suppose 45 new messages arrive on a typical day and each takes about 6 minutes, including the follow-ups. That’s 270 minutes, or four and a half hours of work. A team of three would need to reserve an hour and a half each, every day. It helps to put that time in everyone’s calendar, because a target without reserved hours is hard to meet." },
        { p: "When you’re going to miss a target, a short update before the deadline is worth a great deal. Say what you’re doing, and name the time when they’ll hear from you next." },
      ],
    },
    {
      id: "notes-and-handover",
      title: "Leave notes, and hand over with care",
      blocks: [
        { p: "Discuss a customer’s question beside the message itself, with an internal note if your tool has them. When the discussion takes place in a separate chat, the reason for a decision disappears from view, and the next person has to ask again. Before you write a note, check that you’re in the note field, since sending one to a customer by accident is an easy slip in many tools." },
        { p: "A handover note should let a colleague continue without reading 20 emails. Four short parts cover it: what the customer wants, what’s been done, what’s still open, and what you’ve promised. Here’s an example:" },
        { name: "A handover note", code: "Wants:    Refund for the second of two identical charges on 3 March (order 5518)\nDone:     Confirmed the double charge with finance. Apologized to Mr. Okafor\nOpen:     Finance sends the refund today, reference to follow\nPromised: An email with the reference by Thursday, 5 p.m." },
        { p: "Hand over before a day off rather than on the morning of it, and let the customer know if a new person will write to them. One sentence is enough: “My colleague Ines is looking after this from tomorrow, and she has all the details.”" },
      ],
    },
    {
      id: "saved-answers",
      title: "Write saved answers that still sound personal",
      blocks: [
        { p: "Saved answers give customers the same correct information whoever replies. Write them for the questions that come up at least once a week, and start with five to ten. Each needs a spot for a personal sentence at the beginning, because that’s what shows that someone has read the message." },
        { p: "This first one is for a question that needs time. It’s useful because it gives a definite moment for the next message, which prevents most “any news?” emails." },
        {
          email: {
            name: "You need time to find the answer",
            subject: "Re: {{original_subject}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for the photos of the lamp. They show clearly where the cable has come loose.",
              "I’ve asked our workshop whether we can send you a replacement part or should exchange the whole lamp. They’ll need until tomorrow, so I’ll write to you by {{update_day}} at {{update_time}}, even if I’m still waiting for their answer.",
              "Until then, please leave it unplugged.",
              "Kind regards,",
              "{{agent_name}}",
            ],
          },
        },
        { p: "Use the next one when you have to say no. The reason comes with the decision, and the customer is offered something they can do, so the conversation has somewhere to go." },
        {
          email: {
            name: "You can’t do what they asked",
            subject: "Re: {{original_subject}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for explaining what happened with the return. I can see why you hoped for an exception.",
              "I’m sorry, but we can’t refund this order, because it was returned {{days_late}} days after the end of the return period and has been used. What I can offer is a repair at our cost, or store credit of {{credit_amount}}, which stays valid for a year.",
              "If you tell me which you’d prefer, I’ll arrange it today.",
              "Kind regards,",
              "{{agent_name}}",
            ],
          },
        },
        { p: "The last sample is for closing a conversation that has gone silent. It’s friendly, it leaves the door open, and it lets you mark the message as done with a clear conscience." },
        {
          email: {
            name: "You haven’t heard back",
            subject: "Re: {{original_subject}}",
            text: [
              "Hi {{first_name}},",
              "I wanted to check whether the new link to your invoice worked for you. If it did, there’s nothing else you need to do.",
              "I’ll close this request on my side for now. If the problem comes back, answer this email at any time, and it’ll return to me with everything we’ve discussed.",
              "Kind regards,",
              "{{agent_name}}",
            ],
          },
        },
        { p: "Give each saved answer an owner and check them every three months. An old answer with last year’s prices spreads the same mistake through the whole team." },
      ],
    },
    {
      id: "routine",
      title: "Build a short daily and weekly routine",
      blocks: [
        {
          steps: [
            "**In the morning, take ten minutes to sort.** Mark what’s urgent, remove spam, and make sure that every message from the day before has an owner.",
            "**During the day, work in blocks.** Two or three fixed periods are usually better than looking at the inbox all day, unless urgent messages are common in your business.",
            "**Before you finish, check New and Waiting.** Hand over anything that can’t wait until you’re back.",
            "**Once a week, look at the numbers together.** Count new messages, the share answered within your target, and conversations older than five days.",
            "**Choose one cause to fix.** If 12 of 90 messages asked where to find an invoice, add the link to your receipt email, and next week’s inbox will be smaller.",
          ],
        },
        { p: "The last step brings the most lasting benefit. Answering faster helps one customer at a time, while removing the cause of a question helps everyone who would have asked it." },
      ],
    },
    {
      id: "access-and-safety",
      title: "Look after access and privacy",
      blocks: [
        { p: "A shared inbox contains addresses, orders and sometimes documents, so treat it with the same care as your customer database. Give each person their own sign-in where the tool allows it. A shared password can’t show you who sent an answer, and it has to be changed for everybody when one person leaves." },
        { p: "Agree on how to check a sender before you act on a sensitive request. Names and addresses can be forged, so a message that asks for a new bank account or a changed email address deserves a second check. Contact the person through the details you already have, and please don’t rely on the ones in the message." },
        { p: "Finally, decide how long you’ll keep old conversations and who may delete them. Privacy rules in many countries expect you to have an answer to that question." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sharing replies in AgentSendly",
      blocks: [
        { p: "If your messages are mostly answers to emails you send, the [AgentSendly Inbox](/features/inbox) can gather them for your team. You can give a conversation to a teammate, leave a private note, and mark it done, and it opens again when the customer writes back. The email they answered is shown above it, and senders who can’t be verified are marked. It’s included in every plan." },
        { p: "It’s made for replies, so new messages to your own address still go to your present mailbox, and you can’t attach files to an answer yet. For a general support address, a shared mailbox in Google Workspace or Microsoft 365 or a dedicated help desk is a better fit. If your emails still come from an address that refuses answers, the guide to [replacing a no-reply address](/blog/no-reply-email-address) is a good companion to this one." },
      ],
    },
  ],
  faq: [
    ["How many people should share one inbox?", "There’s no fixed limit, but it becomes harder to coordinate beyond about ten to fifteen active people. At that size, it helps to split the work by topic, with a smaller group for each. Everyone should still know how to pass a message to another group."],
    ["What’s the difference between a shared inbox and a help desk?", "A shared inbox is based on ordinary email conversations, and it’s quick to learn. A help desk turns messages into tickets, and usually adds reports, rules and several contact channels. Many teams begin with the first and move on when they need detailed reporting or formal service targets."],
    ["How do we stop two people from answering the same message?", "Assign the message before you start to write, even if you expect to finish in two minutes. If your tool shows who’s viewing or replying, encourage everybody to look at that first. When it happens anyway, send one short message that makes clear which answer is correct."],
    ["Should we sign with our own names or the team’s name?", "Personal names usually work better, because customers know who’s helping them and can mention that person later. Add the team’s name underneath, so it’s clear that others can help as well. If your work is sensitive, first names alone are a reasonable choice."],
  ],
  close: [
    "If you change only one thing this week, agree on ownership. Spend fifteen minutes with your team going through the messages that are open right now, and give each one a name.",
    "The rest can be added over the following weeks, and your customers will notice the difference in the calm, consistent answers they receive.",
  ],
  related: ["no-reply-email-address", "inbound-email-api", "apology-email-to-customer"],
});
