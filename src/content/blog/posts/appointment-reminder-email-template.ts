import { guide } from "../types.ts";

export const post = guide({
  slug: "appointment-reminder-email-template",
  keyword: "appointment reminder email template",
  title: "Appointment reminder email template: how to write reminders",
  description: "Appointment reminder email templates for visits, video calls and missed bookings, with a sensible schedule and wording that makes it easy to confirm or move.",
  intro: [
    "Most missed appointments have an ordinary cause: the person forgot, or something came up and changing the booking looked like too much trouble. A reminder email helps with both. It brings the time back to mind and gives the person an easy way to tell you if they can’t come, so you have a chance to offer the slot to someone else.",
    "In the sections below you’ll find a schedule to start from, the details each reminder should carry, and four complete emails for different bookings. There’s also advice on time zones, private information and the changes that can cause a reminder to go out for an appointment that no longer exists.",
  ],
  sections: [
    {
      id: "schedule",
      title: "Choose when each reminder goes out",
      blocks: [
        { p: "The right timing depends on what the person has to do before they arrive. Someone who needs to arrange childcare or time off benefits from a message several days ahead. For a phone call, a note on the same morning may be all they need. One early reminder and one late reminder is a pattern that suits many businesses." },
        {
          table: {
            head: ["Kind of appointment", "First reminder", "Second reminder", "What the first one should help with"],
            rows: [
              ["Haircut or massage", "2 days before", "Morning of the visit", "Moving the booking while the slot can be refilled"],
              ["Dental or medical visit", "5 to 7 days before", "1 day before", "Arranging time off and bringing the right papers"],
              ["Video consultation", "1 day before", "1 hour before", "Checking the link and the time zone"],
              ["Home repair", "3 days before", "Evening before", "Clearing the space and being at home"],
              ["Annual check or service", "2 weeks before", "2 days before", "Remembering a booking made long ago"],
            ],
          },
        },
        { p: "Let your cancellation policy guide the first reminder. If you ask for 48 hours’ notice, a message that arrives 24 hours before the visit is too late to be fair, because the person can no longer change the booking for free. Sending it at 72 hours gives them a full day to decide." },
        { p: "Then watch how many people miss their appointments before and after a change in timing. If you have 80 bookings a month and 8 are missed, that’s 10%. Comparing the figure over two or three months tells you more than a single week, since small numbers move around a good deal." },
      ],
    },
    {
      id: "details",
      title: "Include the details people look for on the day",
      blocks: [
        { p: "Many people open the reminder twice, once when it arrives and again on the way out the door. The date, time and place should therefore be visible without scrolling, and each one is best written in full." },
        {
          list: [
            "**Day, date and time.** “Sunday 18 April at 2:30 pm” is safer than “18/4,” which some readers will take for a different date format. Add the time zone for calls.",
            "**Place.** Give the full address, along with anything that is hard to find, such as a side entrance or a floor number.",
            "**Person.** The name of the stylist, adviser or technician makes the visit feel familiar, and it helps when someone has several bookings.",
            "**Preparation.** Say what to bring, wear or finish beforehand. Keep this to what is needed, so that the important item stands out.",
            "**A way to change it.** Offer a link or a phone number, and state how late a change can be made.",
          ],
        },
        { p: "Be careful with private information. Emails can appear on a locked phone or a shared computer, so a clinic is wise to write “your appointment with Dr. Osei” and leave the reason for the visit out of the subject and the text. Health providers often have legal duties about how patient details are sent, and a qualified adviser can explain those that apply to you." },
      ],
    },
    {
      id: "templates",
      title: "Four appointment reminder emails to copy",
      blocks: [
        { p: "The first email is for the early reminder. Its purpose is to get an answer while there’s still time to adjust, so the two links come before the practical details." },
        {
          email: {
            name: "A few days before a visit",
            subject: "Your appointment at {{business_name}} on {{day}} at {{time}}",
            text: [
              "Hi {{first_name}},",
              "This is a reminder of your {{service_name}} with {{staff_name}} on {{full_date}} at {{time}}.",
              "Will you be there? Confirm here: {{confirm_link}}",
              "If the time no longer suits you, choose another one here: {{reschedule_link}}. Changes are free until {{change_deadline}}.",
              "You’ll find us at {{address}}. The entrance is on {{entrance_street}}, and there’s parking behind the building.",
              "The appointment takes about {{duration}} minutes. Please come five minutes early if it’s your first visit.",
              "We look forward to seeing you,",
              "{{business_name}}, {{phone}}",
            ],
          },
        },
        { p: "Asking people to confirm is optional. It’s helpful when an empty slot is costly, because it tells you whom to call. If nobody on your team will follow up on missing answers, leave out that line and keep the link for changes." },
        { p: "The day-before email can be shorter, since the reader has made their plans by now. Concentrate on getting them to the right place with the right things." },
        {
          email: {
            name: "The day before",
            subject: "Tomorrow at {{time}}: your visit to {{business_name}}",
            text: [
              "Hello {{first_name}},",
              "We’ll see you tomorrow, {{full_date}}, at {{time}} with {{staff_name}}.",
              "Address: {{address}}",
              "Please bring {{items_to_bring}}.",
              "If you’re running late or can’t come after all, call us on {{phone}}. We open at {{opening_time}}, and a quick call lets us help someone on our waiting list.",
              "Safe travels,",
              "The team at {{business_name}}",
            ],
          },
        },
        { p: "Online meetings have their own difficulties. People lose the link, join from a device with no camera permission, or arrive an hour off because of a time zone. This reminder deals with each of those before the call begins." },
        {
          email: {
            name: "A video consultation",
            subject: "Your call with {{staff_name}} starts at {{time}} ({{time_zone}})",
            text: [
              "Hi {{first_name}},",
              "Your video call with {{staff_name}} is on {{full_date}} at {{time}} ({{time_zone}}), and we’ve set aside {{duration}} minutes for it.",
              "Join here: {{meeting_link}}",
              "It’s a good idea to open the link a few minutes ahead, so your browser can ask for permission to use the camera and microphone.",
              "To make the most of the time, please have {{preparation_item}} at hand and think about the one question you’d most like answered.",
              "If the connection fails, {{staff_name}} will phone you at {{client_phone}}. You can correct that number or pick another time here: {{manage_link}}.",
              "Speak soon,",
              "{{business_name}}",
            ],
          },
        },
        { p: "Sometimes a person doesn’t come even after two reminders. A considerate message on the same day keeps the relationship open, because there may be an illness or an emergency behind it. Ask them to book again before you mention any fee." },
        {
          email: {
            name: "After a missed appointment",
            subject: "We missed you today, {{first_name}}",
            text: [
              "Hi {{first_name}},",
              "We had you down for {{service_name}} at {{time}} today and didn’t manage to see you. I hope everything is all right.",
              "If you’d still like to come in, you can choose a new time here: {{booking_link}}. {{staff_name}} has openings on {{next_openings}}.",
              "Our policy includes a fee of {{fee_amount}} for visits missed without notice. If something unexpected happened, reply and tell us, and we’ll take it into account.",
              "If you’ve decided not to go ahead, that’s fine as well. Let us know and we’ll close the booking.",
              "Best wishes,",
              "{{sender_name}}, {{business_name}}",
            ],
          },
        },
        { p: "Remove the paragraph about the fee if you don’t charge one. If you do, make sure it was mentioned when the person booked and again in the first reminder, so that it never comes as a surprise." },
      ],
    },
    {
      id: "changes",
      title: "Keep reminders in step with your calendar",
      blocks: [
        { p: "A reminder for a canceled visit is confusing, and one with the old time can send a customer across town for nothing. These errors usually happen because the email was prepared when the booking was made and nothing updated it later." },
        {
          steps: [
            "**Give every booking an ID** and store the ID of each scheduled reminder with it. You’ll need that link to find the right email again.",
            "**When a booking moves, cancel the old reminders first** and then schedule new ones. In the other order, a failure halfway through can leave both in place.",
            "**When a booking is canceled, cancel its reminders in the same step.** Doing it later, for example in a nightly job, leaves a gap in which the email may go out.",
            "**Check the time that remains.** If someone books for tomorrow morning, skip the three-day reminder, because its moment has passed.",
          ],
        },
        { p: "Another approach is to run a small job every hour that looks up the appointments due for a reminder and sends them. It always reads the current calendar, so there’s nothing to cancel. The cost is that your job has to run reliably, and it needs to record which reminders have gone so that nobody receives one twice." },
        { p: "Time zones and clock changes deserve a test of their own. Save the appointment with the name of its zone, such as Europe/Madrid, and work out the reminder from that. A fixed difference in hours will be wrong for part of the year in places that move their clocks." },
      ],
    },
    {
      id: "improve",
      title: "Improve the results over time",
      blocks: [
        { p: "If people still miss appointments, look for a pattern before you add more emails. Bookings made months ahead are easily forgotten and may need an earlier reminder. First-time customers might be unsure how to find you, while regular ones may prefer a single message." },
        { p: "Read the replies as well. When several people ask the same question, such as where to park, add the answer to the template. And if the emails aren’t arriving, check the address at the time of booking by reading it back to the customer or by sending an immediate confirmation, which reveals a typing mistake while the person is still with you." },
        { p: "Some customers prefer a text message or a call, particularly for appointments early in the morning. Where you can, ask for the preference on the booking form and use one channel well, because the same reminder in three places soon becomes tiresome." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending appointment reminders with AgentSendly",
      blocks: [
        { p: "AgentSendly can hold a [transactional email](/features/transactional-email) for up to 7 days and send it at the time you set. Your booking app makes one request per reminder, and it can cancel that send if the customer moves the appointment. For a reminder further ahead than a week, have your app make the request once the date comes within range." },
        { p: "It sends email only, with no text messages, and it has no booking calendar. When customers reply to a reminder, the [Inbox](/features/inbox) lets your team read and answer together, as long as the send has replies turned on. If you’d like a calendar with reminders built in, the review of [appointment reminder software](/blog/appointment-reminder-email-software) covers several." },
      ],
    },
  ],
  faq: [
    ["How do you politely remind someone of an appointment?", "State the day, time and place, then offer an easy way to change it. Wording such as “This is a reminder of your visit on Thursday at 2:30 pm” is friendly and clear. There’s no need to mention missed visits in the past unless a fee applies."],
    ["How many reminders are too many?", "Two are enough for most bookings, in addition to the confirmation sent at the start. A third can make sense for appointments that need preparation, such as a medical test. If people begin to ignore the messages or complain about them, reduce the number."],
    ["What is a good subject line for an appointment reminder?", "Put the time and the business name in it, for example “Tomorrow at 10:15: your visit to Alder Dental.” The reader then gets the main facts from the notification alone. Avoid naming a treatment, because others may see the screen."],
    ["Do appointment reminders need consent?", "A reminder about a booking the person made is generally seen as a service message, which is treated differently from marketing. Adding promotions can change that, and the rules for texts are often stricter than those for email. This is general information and isn’t legal advice, so check what applies in your country."],
  ],
  close: [
    "To begin, choose the type of appointment that is missed most often in your business and set up one early reminder for it. Give it a month, compare the number of missed visits, and adjust the timing before you extend it to the rest.",
    "People appreciate being reminded in good time, and a well-kept calendar makes the day calmer for them and for your team.",
  ],
  related: ["appointment-reminder-email-software", "event-reminder-email", "email-service-for-booking-apps"],
});
