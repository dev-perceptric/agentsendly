import { guide } from "../types.ts";

export const post = guide({
  slug: "triggered-emails",
  keyword: "triggered emails",
  title: "How to set up triggered emails that arrive on cue",
  description: "Learn to choose events for triggered emails, pass the right data, prevent duplicates and late sends, and test everything. With samples and working code.",
  intro: [
    "Triggered emails are sent to one person because of something that person did, or because something changed for them. A report finishes, a rental is almost over, a teammate accepts an invitation, and a message follows within moments. Since the email relates to something fresh in the reader’s mind, it’s often among the most useful mail a company sends.",
    "The writing is usually short, so most of the work lies in the event behind the email. This guide shows you how to pick good events, decide what data travels with them, add checks that prevent duplicate or outdated messages, and test the result. It’s written for the person who plans the emails and the developer who connects them, because both make better decisions when they share a plan.",
  ],
  sections: [
    {
      id: "good-events",
      title: "Choose events that deserve an email",
      blocks: [
        { p: "An event is a record that something happened at a certain time, such as “export finished” or “booking changed”. Your app produces hundreds of these, and only a few of them call for an email. A useful test is to imagine the reader away from your product and ask what they’d want to be told." },
        { p: "Three kinds of events tend to pass that test. Some report that a wait is over, some warn of something that’s about to happen, and others tell a person that somebody else has done something that affects them. An action the reader just completed on screen usually needs no email, unless they’ll want a record of it later." },
        {
          table: {
            head: ["Event", "Email it?", "Reason"],
            rows: [
              ["A long export is ready", "Yes", "The person closed the page and is waiting"],
              ["A bike rental ends tomorrow", "Yes", "They can still extend it and avoid a fee"],
              ["A colleague commented on a file", "Yes, with a way to turn it off", "It matters to some people, and it can happen often"],
              ["The person changed their profile photo", "No", "They saw the result on screen"],
              ["The person’s password changed", "Yes, always", "If they didn’t do it, they need to know"],
              ["Someone looked at a pricing page once", "Usually no", "The signal is weak, and the email can feel intrusive"],
            ],
          },
        },
        { p: "If you’re planning messages that teach something over several weeks, a [drip campaign](/blog/drip-campaign) is a better structure, because its value comes from the order and there’s no exact moment to catch." },
      ],
    },
    {
      id: "event-plan",
      title: "Write a one-page plan for each event",
      blocks: [
        { p: "Before anyone writes code, agree on a short description of the email. Five lines are enough, and they settle questions that otherwise come up after launch. Here’s one for Pedalry, a made-up bike rental company." },
        {
          list: [
            "**Event:** `rental_ending`, sent 24 hours before the return time.",
            "**Who gets it:** the person who booked, even if someone else is riding.",
            "**Purpose:** help them return the bike on time or extend the rental.",
            "**Do not send if:** the bike is back already, the rental was extended, or the whole rental is shorter than a day.",
            "**How often:** once for each return time. A new return time allows one new email.",
          ],
        },
        { p: "The fourth line is the one people tend to forget. Every triggered email has situations in which it would be wrong or annoying, and they’re far easier to list calmly at the start than to discover from a customer’s complaint." },
        { p: "Choose event names that say what happened, in the past or present tense, and keep the style the same throughout. A name like `rental_ending` still makes sense when you use the event for something else, while `send_reminder_email_2` ties it to a single message." },
      ],
    },
    {
      id: "event-data",
      title: "Send the data the email will need",
      blocks: [
        { p: "Along with the name, an event carries details that fill in the email. Try to include everything the message uses, so that the email tool doesn’t have to ask your app for more. The Pedalry event could look like this:" },
        {
          name: "An event with its data",
          code: `{
  "name": "rental_ending",
  "email": "ana@example.com",
  "properties": {
    "rental_id": "R-20418",
    "bike_name": "City 3",
    "return_time": "Monday, June 14 at 5:00 PM",
    "return_place": "Harbor Street station",
    "late_fee": "$12",
    "extend_url": "https://pedalry.example/rentals/R-20418/extend"
  }
}`,
        },
        { p: "Two choices here save trouble. The return time has already been written out in the customer’s own time zone, because your app knows the zone and the email tool may not. The link goes straight to this rental, so the reader doesn’t need to search for it." },
        { p: "Leave out anything the email won’t use, especially private details. Event data often ends up in logs, and information that was never sent can’t be exposed there. Decide what should happen when a value is missing, too. For a first name, a fallback such as “there” is fine, but an email without its return time shouldn’t go out at all." },
      ],
    },
    {
      id: "safety-checks",
      title: "Add checks before each send",
      blocks: [
        { p: "Events can arrive twice, arrive late or describe something that’s no longer true. This is normal in software, because a server that gets no answer will often repeat its request. Four checks catch most of the problems." },
        {
          steps: [
            "**Has this email gone out already?** Give each message a key made from the event and the thing it’s about, and refuse a second send with the same key. The guide to the [idempotency key](/blog/idempotency-key) covers this in detail.",
            "**Is it still true?** If there’s a delay between the event and the email, look up the current state right before sending.",
            "**Is it still useful?** Set an age limit. A reminder that was stuck in a queue until after the return time will only confuse people.",
            "**Has this person had enough email today?** For busy events such as comments, collect them for 15 minutes or an hour and send one summary.",
          ],
        },
        { p: "In code, the first three can live in one small function. This JavaScript example runs as shown in Node, and you can replace the `Set` with a table in your database." },
        {
          name: "check-send.mjs",
          code: `const sent = new Set();

function shouldSend(rental, now = new Date()) {
  const key = \`rental_ending:\${rental.id}:\${rental.returnsAt}\`;
  if (sent.has(key)) return { ok: false, reason: "already sent" };
  if (rental.returned) return { ok: false, reason: "bike is back" };
  if (now >= new Date(rental.returnsAt)) return { ok: false, reason: "too late" };
  sent.add(key);
  return { ok: true, key };
}

const rental = { id: "R-20418", returnsAt: "2027-06-14T17:00:00Z", returned: false };
const now = new Date("2027-06-13T17:00:00Z");

console.log(shouldSend(rental, now)); // ok: true
console.log(shouldSend(rental, now)); // ok: false, "already sent"`,
        },
        { p: "Because the key includes the return time, an extended rental gets a new reminder while a repeated event doesn’t. In a real system, save the key in the same step that places the email in your queue. Otherwise, a crash between the two could lose the message or send it again." },
      ],
    },
    {
      id: "write-it",
      title: "Write the email around the event",
      blocks: [
        { p: "Readers of a triggered email want to know what happened and whether they need to do anything. Put both in the first two sentences, and use the subject line to name the actual thing. These samples show three common situations." },
        { p: "The first one warns of something that’s coming. It gives the time and place at the top, and it states the fee as plain information." },
        {
          email: {
            name: "Something is about to happen",
            subject: "Your bike is due back tomorrow at 5:00 PM",
            text: [
              "Hi {{first_name}},",
              "Your {{bike_name}} is due at {{return_place}} on {{return_time}}.",
              "Need it for longer? You can extend the rental until an hour before it ends:",
              "[Extend my rental]",
              "Bikes that come back late are charged {{late_fee}} a day. If something has gone wrong with the bike, call us on the number printed on the frame and we’ll sort it out together.",
              "Pedalry",
            ],
          },
        },
        { p: "The second one tells a person that their wait is over. The expiry date matters, because someone who finds this email next month should understand why the link no longer works." },
        {
          email: {
            name: "Something you asked for is ready",
            subject: "Your sales export is ready",
            text: [
              "Hi {{first_name}},",
              "The export you started at {{requested_time}} has finished. It has {{row_count}} rows and covers January 1 to March 31.",
              "[Download the file]",
              "The link works until {{expiry_date}}, and you’ll need to be signed in to use it. After that date, you can create the same export again from the Reports page.",
              "If you didn’t ask for this file, reply and tell us, so we can check who did.",
              "The Marlow Reports team",
            ],
          },
        },
        { p: "The third one reports what somebody else did. It names the person and shows enough of the content for the reader to decide if it can wait. Since this kind of event is frequent, it includes a link to the notification settings." },
        {
          email: {
            name: "Someone else did something",
            subject: "{{commenter_name}} commented on {{file_name}}",
            text: [
              "Hi {{first_name}},",
              "{{commenter_name}} left a comment on page {{page_number}} of {{file_name}}:",
              "“{{comment_text}}”",
              "[Reply to the comment]",
              "You’re getting this because you own the file. You can choose a daily summary instead in your [notification settings].",
            ],
          },
        },
      ],
    },
    {
      id: "test-and-watch",
      title: "Test the paths and keep watching",
      blocks: [
        { p: "Test more than the case where everything goes well. Fire the event twice and confirm that one email arrives. Leave out a value on purpose, use a very long name, and complete the action during the delay to see that the email is held back. A colleague who hasn’t seen the plan is a good final reader, because they’ll notice if the message is unclear without the background." },
        { p: "After launch, compare two counts each week: how many times the event happened, and how many emails were sent for it. If 1,200 rentals ended and 1,130 reminders went out, you should be able to explain the missing 70 with your rules, such as bikes that were returned early. A gap that you can’t explain is often the first sign of a broken connection, since an email that never leaves produces no error for anyone to notice." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Setting up triggered emails with AgentSendly",
      blocks: [
        { p: "AgentSendly can start an [automation](/features/automations) when your app sends an event. The values in `properties` fill the emails and can decide which path a person takes. The `Idempotency-Key` header makes a repeated request safe for 30 days, so the call below can be retried without starting anything twice. Live automations need a paid plan." },
        {
          name: "Send the event",
          code: `curl https://agentsendly.com/api/v1/events \\
  -H "Authorization: Bearer $AGENTSENDLY_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: rental_ending-R-20418-2027-06-14" \\
  -d '{
    "name": "rental_ending",
    "email": "ana@example.com",
    "properties": { "bike_name": "City 3", "return_place": "Harbor Street station" }
  }'`,
        },
        { p: "Automations add an unsubscribe link and skip people who have unsubscribed, so they’re suited to helpful extras. For messages that everyone must receive, such as a password notice, send a single [transactional email](/features/transactional-email) through the API. The [API guide](/docs) describes both requests." },
      ],
    },
  ],
  faq: [
    ["Are triggered emails the same as transactional emails?", "They overlap, but the words describe different things. “Triggered” says how the email starts, and “transactional” says what it’s for. A receipt is both, while a message suggesting a feature after someone’s third visit is triggered and still counts as marketing in most places."],
    ["How fast should a triggered email arrive?", "If someone is waiting for it, aim for a few seconds. Reminders and suggestions can wait minutes or hours, and a short delay is often helpful because the person may finish the task on their own. Write the acceptable delay in your plan, so you can tell when something is slow."],
    ["Do triggered emails need an unsubscribe link?", "Those that promote something generally do. A message the person needs in order to use what they bought, such as a receipt or a security notice, usually doesn’t. When an email mixes the two it’s safer to include the link, and it’s wise to check the law where your readers live."],
    ["Can I set up triggered emails without a developer?", "Partly. Many tools can start from things they already see, such as a person joining a list or clicking a link in an email. For events inside your own app, somebody has to add a request to the code, but once it’s in place you can usually edit the emails yourself."],
  ],
  close: [
    "To begin, choose one event that people already ask your support team about, such as “Is my export done?”, and write its five-line plan. A single email that answers a common question will show you how the whole process works.",
    "After that, each new event is a smaller step, and your readers will come to trust that a message from you means something they need to know.",
  ],
  related: ["idempotency-key", "how-to-send-automated-emails", "drip-campaign"],
});
