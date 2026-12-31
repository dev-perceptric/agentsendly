import { guide } from "../types.ts";

export const post = guide({
  slug: "event-reminder-email",
  keyword: "event reminder email",
  title: "Event reminder email: how to write one that fills seats",
  description: "Plan your event reminder emails from sign-up to the last hour, with four samples for webinars, conferences and small gatherings, and advice on time zones.",
  intro: [
    "People sign up for events with good intentions, often weeks before the date. By the time the day comes, the calendar has filled up and the reason they registered has faded a little. Reminder emails bring that reason back, and they give each guest the practical details they need to arrive on time.",
    "This guide will help you plan a small series that runs from registration to the final hour. It includes four complete emails for different kinds of events, along with a way to estimate attendance and a plan for the day when something has to change.",
  ],
  sections: [
    {
      id: "plan-the-series",
      title: "Plan the whole series before you write",
      blocks: [
        { p: "Each email in the series should have a purpose of its own. If all of them say “don’t forget,” guests will stop opening them, and they may miss the one that contains the joining link. Begin with the date of the event and work backward." },
        {
          table: {
            head: ["When", "Purpose", "Online event", "In-person event"],
            rows: [
              ["Right after sign-up", "Confirm the place", "Calendar file and time zone", "Calendar file, address and ticket"],
              ["1 to 2 weeks before", "Renew interest", "A question to think about", "Travel, hotel and program"],
              ["1 to 2 days before", "Give practical details", "Joining link and equipment", "Entrance, parking and what to bring"],
              ["1 hour before", "Help people join", "The link and little else", "Usually not needed"],
            ],
          },
        },
        { p: "For a free webinar that people joined three days ago, the confirmation and two short reminders are enough. A paid conference with travel involved deserves an email a month ahead as well, because guests need time to book trains and rooms. When you’re unsure about an extra message, ask what a guest could do after reading it that they couldn’t do before." },
      ],
    },
    {
      id: "essential-details",
      title: "Put the essential details in every email",
      blocks: [
        { p: "Guests rarely search for your earlier messages. They open the latest one and expect it to have everything, so repeat the date, time and place or link each time, near the top and in the same order." },
        {
          list: [
            "**The time with its zone.** For an audience in several countries, show two or three relevant zones and link to a page that converts the time for the visitor.",
            "**The link or address as text.** A button is convenient, but a plain address below it can be copied to another device.",
            "**A calendar file.** An `.ics` file adds the event to most calendar apps, so the guest’s phone will remind them too.",
            "**One line about the value.** Mention what the guest will be able to do afterward, or who they’ll meet.",
            "**A way to cancel.** For events with limited places, this lets you invite someone from the waiting list.",
          ],
        },
        { p: "If you attach a calendar file, remember that the copy in the guest’s calendar may not change when you move the event. An email that announces a new time should ask people to delete the old entry and add the new one." },
      ],
    },
    {
      id: "templates",
      title: "Four event reminder emails to copy",
      blocks: [
        { p: "The first sample goes out about a week ahead. Its task is to remind guests why they signed up, so it describes one part of the event in some detail and invites a reply. Questions that arrive this way are useful to the speaker as well." },
        {
          email: {
            name: "One week before a webinar",
            subject: "Next {{day}}: {{event_name}} with {{speaker_name}}",
            text: [
              "Hi {{first_name}},",
              "In a week’s time, {{speaker_name}} will show how a two-person shop cut its returns by rewriting its size guide. You have a place at the live session, and this note is to help you get the most from it.",
              "Date: {{full_date}}, {{time}} {{time_zone}}",
              "Length: 40 minutes, followed by 15 minutes for questions",
              "Your joining link: {{join_link}}",
              "If you’d like an answer about your own shop, reply with your question by {{question_deadline}}. {{speaker_name}} will choose several to work through on screen.",
              "Can’t make it any more? Let us know here: {{cancel_link}}, and we’ll send you the recording instead.",
              "See you there,",
              "{{host_name}}, {{company_name}}",
            ],
          },
        },
        { p: "Replace the sentence about the size guide with a concrete detail from your own event. A specific example tells the reader more than a general promise of tips, and it’s often the reason they decide to keep the time free." },
        { p: "The second sample is for the day before an in-person event. Guests will probably look at it on a phone while they travel, so the arrival details come first." },
        {
          email: {
            name: "The day before a conference",
            subject: "Tomorrow: how to get to {{event_name}}",
            text: [
              "Hello {{first_name}},",
              "We open the doors tomorrow at {{doors_time}}, and the first talk begins at {{start_time}}. Here is what you’ll need for the morning.",
              "Venue: {{venue_name}}, {{venue_address}}. Please use the entrance on {{entrance_street}}.",
              "Getting there: {{station_name}} station is a six-minute walk away. Parking is limited, so public transport is the easier choice.",
              "Your ticket: {{ticket_link}}. Have it ready on your phone, or bring a printed copy.",
              "Coffee is served from {{doors_time}} and lunch is included. If you told us about an allergy, a labeled meal will be waiting at the information desk.",
              "The venue has step-free access, and our team in green shirts can help with anything on the day. You can also call {{event_phone}}.",
              "We’re glad you’re coming,",
              "The {{event_name}} team",
            ],
          },
        },
        { p: "The next one is sent an hour before an online session starts. Someone who opens it wants the link, so it comes right after the greeting, and the rest of the message is limited to help with joining." },
        {
          email: {
            name: "One hour before an online session",
            subject: "{{event_name}} starts at {{time}}: here’s your link",
            text: [
              "Hi {{first_name}},",
              "We begin in an hour, at {{time}} {{time_zone}}. Join here: {{join_link}}",
              "The room opens ten minutes early, so you can check your sound. If your browser gives you trouble, you can listen by phone on {{dial_in_number}} with the code {{dial_in_code}}.",
              "We’ll record the session and email it to you by {{recording_date}}.",
              "{{host_name}}",
            ],
          },
        },
        { p: "Small gatherings need a different style. For a workshop with twelve places or a customer dinner, write as one person to another, and ask for a firm answer because every empty seat is noticeable." },
        {
          email: {
            name: "A small workshop or dinner",
            subject: "Are you still able to join us on {{day}}?",
            text: [
              "Dear {{first_name}},",
              "I’m preparing the table for our {{event_name}} on {{full_date}} and wanted to check that you can still come. We’ll be twelve people, so I’d like to get the numbers right.",
              "We meet at {{venue_name}}, {{venue_address}}, at {{time}} and expect to finish around {{end_time}}.",
              "Could you reply with a yes or no by {{reply_deadline}}? If your plans have changed, there’s no need to explain, and I’ll offer your seat to someone who is waiting.",
              "You’ll be sitting near {{guest_name}}, who runs a similar team and mentioned that she’d like to compare notes on hiring.",
              "I look forward to seeing you,",
              "{{host_name}}",
            ],
          },
        },
        { p: "Before you name another guest, make sure they’re comfortable with that. If you haven’t asked, describe the group in general terms instead." },
      ],
    },
    {
      id: "audience",
      title: "Send each reminder to the right people",
      blocks: [
        { p: "A reminder should reach everyone who has a place and nobody who doesn’t. This is easy to get wrong when the list was exported a week earlier, because people register and cancel right up to the last day." },
        {
          steps: [
            "**Keep one list of confirmed guests** and let registrations and cancellations update it. Avoid sending from an old export.",
            "**Leave out people who canceled.** If they receive “see you tomorrow,” they’ll wonder whether their message was ever read.",
            "**Think about late registrations.** Someone who signs up two hours before the start has missed the earlier reminders, so the confirmation needs to include the joining link and all the details.",
            "**Separate online and in-person guests** at a hybrid event. Directions to the building are of little use to a person who is watching from another country.",
          ],
        },
        { p: "People who were invited and haven’t registered are a separate audience. An invitation to them is marketing, and it needs the permission and the unsubscribe link that go with it. Reminders to registered guests are closer to a service message, although the line is less clear once you add offers. The guide to [transactional and marketing email](/blog/transactional-vs-marketing-email) explains the difference." },
      ],
    },
    {
      id: "estimate-attendance",
      title: "Estimate attendance and learn from it",
      blocks: [
        { p: "Attendance is the number of people who came divided by the number who registered. If 120 people signed up for a webinar and 54 joined, attendance was 45%. Free online events usually see a larger gap than paid ones, because nothing is lost by staying away. Your own history is the best basis for a forecast." },
        { p: "Keep a simple record for each event with registrations, cancellations, guests who came and the reminders you sent. After four or five events, you’ll see whether an additional reminder made a difference or whether the day of the week matters more. Clicks on the joining link are worth recording too, since they show real intent, while opens are only a rough guide." },
        { p: "Afterward, write to everyone who registered. Those who came will appreciate the slides and a short survey, and those who couldn’t attend can receive the recording. The guide to [survey emails](/blog/survey-email) can help you ask for feedback in a way that gets answers." },
      ],
    },
    {
      id: "changes",
      title: "Prepare for a change of plan",
      blocks: [
        { p: "Speakers fall ill and venues close, so it’s wise to have a message ready. Send it as soon as the decision is final, and put the change in the subject: “New date for Thursday’s workshop: 22 May” is understood without opening the email. In the text, say what has changed, what stays the same, and what the guest needs to do about tickets or travel." },
        { p: "Stop the reminders that are already scheduled before you send that announcement. Otherwise, guests may read the new date in the morning and receive a cheerful note about the old one in the afternoon. If the event is only a few hours away, call the guests who are traveling, because they may not check their email in time." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending event reminders with AgentSendly",
      blocks: [
        { p: "On a paid plan, an [automation](/features/automations) can start when someone joins your guest list or when your app reports a registration. It can send the confirmation at once and follow it with further emails after waits that you choose. An event such as a cancellation can end the series for that person." },
        { p: "For reminders tied to a fixed date, scheduled [campaigns](/features/campaigns) are often the easier choice. You can set them up to 30 days ahead, send them to a list or segment of guests, and people who join the segment before the send are included. AgentSendly has no registration form or ticketing, so you’ll need a separate tool for sign-ups. The review of [email services for event companies](/blog/email-service-for-event-companies) looks at some options." },
      ],
    },
  ],
  faq: [
    ["How many reminder emails should I send for an event?", "Two or three after the confirmation suit most events. A common pattern is one a week ahead, one the day before and, for online events, one in the last hour. Longer or more expensive events can justify an extra email about travel."],
    ["When is the best time to send an event reminder?", "Let the guest’s needs decide. Travel details should arrive while there’s still time to book, and the joining link is most useful shortly before the start. For the day-before email, the morning works well because it leaves time for questions."],
    ["What should the subject line of an event reminder say?", "Include the event’s name and when it takes place, such as “Tomorrow at 2 pm: Pricing for Beginners.” For the last email, mention that the link is inside. Guests will search for these words when they’re trying to join."],
    ["Should I send a reminder to people who didn’t open the last one?", "Opens aren’t reliable enough to decide this, since some mail apps load pictures by themselves and others block them. It’s safer to send the practical reminders to every registered guest. Each one contains details they’ll need in any case."],
  ],
  close: [
    "Your next step could be to take the date of your upcoming event and fill in the table with a purpose for each email. If you find a row where you have nothing useful to tell your guests, leave that message out.",
    "Guests who arrive knowing where to go and what to expect are more relaxed, and that gives your event a good start.",
  ],
  related: ["appointment-reminder-email-template", "email-service-for-event-companies", "survey-email"],
});
