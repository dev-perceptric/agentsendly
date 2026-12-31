import { guide } from "../types.ts";

export const post = guide({
  slug: "idempotency-key",
  keyword: "idempotency key",
  title: "How to use an idempotency key so no email goes out twice",
  description: "Learn how an idempotency key stops duplicate emails, how to choose a good one, and how to retry safely, with working examples in Node and Python.",
  intro: [
    "Most duplicate emails start with a retry that was meant to help. Your app asks an email service to send a receipt, the connection drops before the answer arrives, and your code tries again because it can’t tell whether the first request worked. If it did, the customer now has two receipts and may wonder whether they were charged twice.",
    "An idempotency key solves this by giving each email a name that stays the same on every attempt. This guide shows you how to choose that name, how to write a retry that uses it correctly, and what to do when the service you send through doesn’t support keys. You’ll need a little experience with code, and the examples are in Node and Python.",
  ],
  sections: [
    {
      id: "what-it-does",
      title: "What an idempotency key does",
      blocks: [
        { p: "An operation is **idempotent** when doing it several times has the same effect as doing it once. Pressing the button for a lift is a familiar example, because a second press doesn’t call a second lift. Sending an email doesn’t work that way by default, since each request normally produces another message." },
        { p: "An **idempotency key** is a short piece of text you attach to a request, usually in a header called `Idempotency-Key`. The first time the service sees a key, it does the work and remembers the answer. When the same key arrives again, it returns the remembered answer and skips the work. Here’s how that plays out for a shop called Alder & Pine, where the network fails at the worst moment:" },
        {
          table: {
            head: ["Moment", "Without a key", "With the key receipt-1042"],
            rows: [
              ["The shop asks for the receipt to be sent", "The service sends it", "The service sends it and remembers the key"],
              ["The answer gets lost on the way back", "The shop sees a timeout", "The shop sees a timeout"],
              ["The shop tries again", "The service sends a second receipt", "The service recognizes the key and repeats its first answer"],
              ["What the customer receives", "Two receipts", "One receipt"],
            ],
          },
        },
        { p: "The header is described in an [IETF draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), which means it’s widely used but isn’t a finished standard yet. Services differ in how long they remember a key and in what they do when the content changes, so it’s worth reading that part of the documentation for the one you use." },
      ],
    },
    {
      id: "choose-a-key",
      title: "How to choose a good key",
      blocks: [
        { p: "A good key describes the one event that should lead to one email. Try finishing the sentence “this customer should get exactly one of these for each…”, and the last word usually tells you what belongs in the key. For a receipt it’s the order, and for a weekly report it’s the account together with the week." },
        {
          table: {
            head: ["Email", "Key that works", "Key that causes trouble"],
            rows: [
              ["Order receipt", "`receipt-1042`", "`1042`, because the shipping email for the same order would clash with it"],
              ["Password reset", "`reset-` and the ID of the reset request", "`reset-` and the user’s ID, because a second honest request that day gets no email"],
              ["Weekly report", "`report-acct88-2027-w06`", "`report-acct88`, because the next report could be treated as a repeat"],
              ["Failed payment notice", "`payment-failed-` and the ID of the payment attempt", "The current time, because it’s different on every retry"],
              ["Comment notification", "`comment-5519-to-user-73`", "`comment-5519`, because only the first of several readers would be told"],
            ],
          },
        },
        { p: "A random ID works well too, provided you create it once and save it before the first attempt. A common slip is to generate the ID inside the function that sends the request. Each retry then gets a new key, and the service has no way to know that the requests belong together." },
        { p: "It’s best to keep personal details such as email addresses out of keys, because keys tend to end up in logs. Keep them reasonably short as well. Stripe, for example, accepts [up to 255 characters](https://docs.stripe.com/api/idempotent_requests), and other services may set a lower limit." },
      ],
    },
    {
      id: "retry-safely",
      title: "How to retry with the same key",
      blocks: [
        { p: "Once each email has a key, a retry becomes safe to repeat. The function below works with any email service that takes JSON and an `Idempotency-Key` header. It needs Node 18 or later and has no packages to install. You pass it the message and a key you’ve already chosen, and it tries up to five times." },
        {
          name: "send-once.mjs",
          code: `const RETRY = new Set([408, 409, 429, 500, 502, 503, 504]);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

export async function sendOnce(message, key, tries = 5) {
  for (let attempt = 1; ; attempt++) {
    let res, body;
    try {
      res = await fetch(process.env.EMAIL_API_URL, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.EMAIL_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": key, // the same on every attempt
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(10_000),
      });
      body = await res.text();
    } catch {
      res = undefined; // no full answer, so we can't know if it was sent
    }

    if (res?.ok) return JSON.parse(body);
    if (res && !RETRY.has(res.status)) {
      throw new Error("Email refused: " + res.status + " " + body);
    }
    if (attempt >= tries) {
      throw new Error("No confirmed answer for " + key);
    }

    const asked = Number(res?.headers.get("retry-after"));
    const wait = asked > 0 ? asked * 1000 : 500 * 2 ** attempt;
    await sleep(Math.min(wait, 60_000) + Math.random() * 500);
  }
}`,
        },
        { p: "The list of status codes at the top matters. Codes such as 503 describe a temporary problem, so another attempt has a fair chance. A 400 or 403 means the request itself was refused, and repeating it would only bring back the same refusal. A 409 often means that the first request is still being processed, which is why the code waits and asks again. Some services use 409 and 429 for lasting problems as well, such as a monthly limit, so check the error in the body if you see all five attempts fail." },
        { p: "The waits grow longer each time and include a small random part. That keeps a hundred stuck workers from all retrying in the same instant when the service comes back. If every attempt fails, put the job back in your queue with its original key, so a later attempt is protected as well." },
      ],
    },
    {
      id: "without-support",
      title: "What to do when a service has no keys",
      blocks: [
        { p: "SMTP, the older protocol for sending email, has no idempotency key, and neither do some APIs. In that case you can keep a record yourself in a table that’s often called an outbox. Your app writes a row for each email it wants to send, and a separate worker sends the rows that are still waiting." },
        { p: "This example uses SQLite because it comes with Python, and the same statements work in PostgreSQL with small changes to the placeholders. Two details do the protecting. The primary key refuses a second row for the same event, and the `UPDATE` lets only one worker claim each row." },
        {
          name: "outbox.py",
          code: `import sqlite3

db = sqlite3.connect("outbox.db", isolation_level=None)
db.execute("""
    CREATE TABLE IF NOT EXISTS outbox (
        key       TEXT PRIMARY KEY,
        recipient TEXT NOT NULL,
        state     TEXT NOT NULL DEFAULT 'waiting'
    )
""")


def queue_email(key, recipient):
    """Safe to call twice: the second call changes nothing."""
    db.execute(
        "INSERT INTO outbox (key, recipient) VALUES (?, ?) "
        "ON CONFLICT (key) DO NOTHING",
        (key, recipient),
    )


def send_waiting(send):
    rows = db.execute(
        "SELECT key, recipient FROM outbox WHERE state = 'waiting'"
    ).fetchall()
    for key, recipient in rows:
        claimed = db.execute(
            "UPDATE outbox SET state = 'sending' "
            "WHERE key = ? AND state = 'waiting'",
            (key,),
        ).rowcount
        if claimed == 1:
            send(key, recipient)
            db.execute("UPDATE outbox SET state = 'sent' WHERE key = ?", (key,))`,
        },
        { p: "It helps to be honest about one gap that remains. If the worker stops after the email leaves and before the row is marked as sent, the row stays on `sending` and nobody can tell from the table alone what happened. For a receipt, look in your email service’s log before you send it again. For a sign-in code, a second copy does little harm, so you may decide to resend it straight away." },
        { p: "An outbox is useful even when your service does support keys. If you save the order and its outbox row in the same database transaction, you’ll never have a paid order whose receipt was forgotten because the app restarted in between. The row’s key can then double as the idempotency key you send." },
      ],
    },
    {
      id: "common-problems",
      title: "Problems to watch for",
      blocks: [
        {
          list: [
            "**The key has expired.** Services forget keys after a while. If a job fails on Friday and someone restarts it on Monday, a service that remembers for a day will treat it as new. For old jobs, check your own record of what was sent first.",
            "**The content changed but the key didn’t.** Suppose a receipt had the wrong total and you correct it. Sending it again under the old key may return the old answer or an error, and the IETF draft suggests a 422 for this case. A corrected email is a new event, so give it a new key such as `receipt-1042-corrected`.",
            "**Two parts of the app send the same email.** A checkout page and a payment webhook may both decide to send the receipt. If they build the key in the same way from the order number, the second one becomes harmless. It’s a good reason to keep the key’s format in one shared function.",
            "**The webhook itself arrives twice.** Payment providers may deliver the same event more than once. Build your key from the order or the event’s own ID, and the repeat will be recognized.",
          ],
        },
        { p: "If you’re looking into a duplicate that already happened, compare the two requests in your logs. Different keys point to how the key is made. When both requests have the same key, look at how far apart they are, because the key may have expired between them." },
      ],
    },
    {
      id: "test-it",
      title: "How to check that it works",
      blocks: [
        { p: "Duplicates usually appear when something else is already going wrong, so it’s useful to rehearse the failure while things are calm. Use a test key or your own address for these checks." },
        {
          steps: [
            "**Send the same request twice.** Use one key and one message, a few seconds apart. You should find one email in your mailbox and the same send ID in both answers.",
            "**Send two requests at the same moment.** This imitates two workers picking up one job. You should still get one email, and one of the requests may receive a 409 that asks you to wait.",
            "**Interrupt the connection.** Lower the timeout in your code to a few milliseconds for the first attempt, then let the retry run normally. This is the lost answer from the table above, and it’s the case that matters most.",
            "**Trigger two separate events.** Place two test orders for the same person and confirm that both receipts arrive. This catches keys that are too broad, which is the opposite mistake and harder to notice.",
          ],
        },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Using idempotency keys with AgentSendly",
      blocks: [
        { p: "AgentSendly’s [email API](/features/email-api) accepts an `Idempotency-Key` header, or an `idempotency_key` field in the body if that’s easier for your code. To use the Node function above, set the address to `https://agentsendly.com/api/v1/emails/send`. For 24 hours, a repeated key returns the first answer with `\"repeat\": true` and sends nothing. If the first request is still running, you’ll get a 409 with the code `idempotency_in_progress`, and you can ask again after a second." },
        { p: "Each email in a batch can have its own key, which means you can safely repeat a batch of 100 after a timeout. Test keys, which start with `as_test_`, check your requests without emailing anyone outside your workspace. The [API guide](/docs) lists every field and error." },
      ],
    },
  ],
  faq: [
    ["What’s the difference between an idempotency key and a message ID?", "You choose an idempotency key before sending, and the service uses it to recognize repeated requests. A message ID is given to the email itself and travels with it, so it helps you find that email in logs afterwards. It’s useful to store both next to the order or event."],
    ["Can I use a UUID as an idempotency key?", "Yes. A UUID is a long random ID, and two of them will practically never be the same. Create it when the event happens and save it with the job, so that every retry reads the same value. A key built from an order number has the small advantage that you can recreate it if the record is lost."],
    ["How long should an idempotency key last?", "It should outlast the longest period in which you might retry. A day covers most cases, and many services keep keys for about that long. If your queue can hold failed jobs for a week, keep your own record of sent emails for at least that week."],
    ["Do I need a key for every email?", "You need one wherever a request could be repeated, which includes nearly everything an app sends by itself. Receipts, invoices and payment notices benefit most because a duplicate worries people. Adding a key to every send is often easier than deciding each time, and it costs you one extra line."],
  ],
  close: [
    "To begin, choose the email that would cause the most confusion if it arrived twice, which is often the receipt. Give it a key built from the order number, run the first test above, and then use the same pattern for the rest. If you use a different provider for each project, our overview of [email APIs](/blog/best-email-api) may help you compare them.",
    "It’s a small addition to your code, and it lets you retry with confidence on the days when the network isn’t cooperating.",
  ],
  related: ["triggered-emails", "how-to-send-email-with-python", "order-confirmation-email-template"],
});
