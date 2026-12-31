import { guide } from "../types.ts";

const SERVER = `import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const SECRET = process.env.UNSUBSCRIBE_SECRET;
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
if (!SECRET) throw new Error("Set UNSUBSCRIBE_SECRET first");

const sign = (id) => createHmac("sha256", SECRET).update(id).digest("base64url");

// Builds the address that goes in one subscriber's email.
export const unsubscribeUrl = (id) =>
  BASE + "/unsubscribe/" + encodeURIComponent(id) + "/" + sign(id);

// Gives back the subscriber's ID, or null when the signature is wrong.
function readId(path) {
  const [, name, rawId, signature] = path.split("/");
  if (name !== "unsubscribe" || !rawId || !signature) return null;
  try {
    const id = decodeURIComponent(rawId);
    const expected = Buffer.from(sign(id));
    const given = Buffer.from(signature);
    const same = given.length === expected.length && timingSafeEqual(given, expected);
    return same ? id : null;
  } catch {
    return null;
  }
}

// Replace this with an update in your own database.
const unsubscribed = new Set();
const unsubscribe = async (id) => unsubscribed.add(id);

const page = (text) =>
  '<!doctype html><html lang="en"><meta charset="utf-8"><title>Unsubscribe</title>' + text + "</html>";
const form = '<p>Stop getting our newsletter?</p><form method="post"><button>Unsubscribe</button></form>';

const server = createServer(async (req, res) => {
  const answer = (status, text) => {
    res.writeHead(status, { "Content-Type": "text/html; charset=utf-8" });
    res.end(page(text));
  };
  const id = readId(req.url.split("?")[0]);
  if (!id) return answer(404, "<p>This link is incomplete. Please use the one in your email.</p>");

  // A mail app, or the button on the page below. Unsubscribe right away.
  if (req.method === "POST") {
    req.resume();
    try {
      await unsubscribe(id);
      return answer(200, "<p>You are unsubscribed from our newsletter.</p>");
    } catch {
      return answer(500, "<p>Something went wrong. Please try again in a minute.</p>");
    }
  }

  // A person or a link scanner opened the address. Ask first and change nothing.
  if (req.method === "GET") return answer(200, form);
  answer(405, "<p>This address accepts GET and POST.</p>");
});

server.listen(3000, () => console.log("Test address: " + unsubscribeUrl("sub_1042")));`;

export const post = guide({
  slug: "list-unsubscribe-header",
  keyword: "list unsubscribe header",
  title: "List-Unsubscribe header: how to add one-click unsubscribe",
  description: "Add the List-Unsubscribe header the right way: the two lines you need, a working endpoint in Node, how to test it and the mistakes that stop it working.",
  intro: [
    "The List-Unsubscribe header is a hidden line in an email that lets a mail app show its own unsubscribe button, usually beside the sender’s name. Readers can leave with one click, and you receive a clean request in place of a spam report.",
    "Gmail requires it on marketing email from large senders, and Yahoo recommends it strongly. This guide shows you the exact headers, a small server that handles the request, and a way to test the whole path. If your email service adds the header for you, the sections on checking and common mistakes will still be useful.",
  ],
  sections: [
    {
      id: "how-it-works",
      title: "How one-click unsubscribe works",
      blocks: [
        { p: "Headers are the lines of information that travel with an email, such as From and Subject. Most of them are never shown. One-click unsubscribe uses two, and both are described in a public standard called [RFC 8058](https://www.rfc-editor.org/rfc/rfc8058):" },
        { name: "The two headers", code: "List-Unsubscribe: <https://example.com/unsubscribe/sub_1042/k3J9xQ>\nList-Unsubscribe-Post: List-Unsubscribe=One-Click" },
        { p: "The first line holds a web address that’s different for every subscriber. The second tells the mailbox provider that this address can be used without any further questions. When the reader presses the button, this is what happens:" },
        {
          steps: [
            "The mail app may ask the reader to confirm, in its own window.",
            "The provider’s server sends an HTTPS POST request to your address. The body of the request is `List-Unsubscribe=One-Click`.",
            "Your server finds the subscriber from the address alone, removes them from the list and answers with a success code such as 200.",
          ],
        },
        { p: "The reader’s browser never visits your site, so the request carries no cookies and nobody is signed in. Everything you need to know about the person has to be in the address itself." },
      ],
    },
    {
      id: "who-needs-it",
      title: "Which emails need the header",
      blocks: [
        { p: "Under [Gmail’s sender rules](https://support.google.com/a/answer/81126), anyone who sends more than 5,000 messages a day to personal Gmail accounts must support one-click unsubscribe in marketing and subscribed messages. Those messages also need a visible unsubscribe link in the body. Smaller senders gain from adding it as well, because every reader who uses the button is someone who might otherwise have pressed “Report spam”." },
        {
          table: {
            head: ["Kind of email", "Add the header?", "What it should stop"],
            rows: [
              ["Newsletter or promotion", "Yes", "That newsletter, or all marketing"],
              ["Automated series, such as onboarding tips", "Yes", "The series, or all marketing"],
              ["Weekly summary or activity digest", "Yes", "That digest only"],
              ["Receipt, invoice or shipping notice", "No", "Nothing, since the customer needs it"],
              ["Password reset or sign-in code", "No", "Nothing, since blocking it could lock them out"],
            ],
          },
        },
        { p: "If you’re unsure where a message belongs, the guide to [splitting transactional and marketing email](/blog/transactional-vs-marketing-email) offers a way to decide." },
      ],
    },
    {
      id: "build-the-address",
      title: "Create a safe address for each subscriber",
      blocks: [
        { p: "Your address has to identify the subscriber, and it should be hard for anyone else to guess. If it ended in `?email=ana@example.com`, a stranger could unsubscribe any person whose email address they know, and personal details would end up in server logs." },
        { p: "A dependable solution is to combine an internal ID with a signature. The signature is a short code calculated from the ID and a secret that only your server knows. When the request comes in, your server calculates the code again and compares the two, so an altered address is refused." },
        {
          list: [
            "**Don’t let the address expire quickly.** People unsubscribe from emails that are months old. In the United States, the CAN-SPAM rules ask for an opt-out that works for at least 30 days after sending, and there’s little reason to stop there.",
            "**Include the list when you have several.** If a person can leave your digest and keep your product news, the address needs to say which one it’s for, and the signature should cover that part too.",
            "**Keep it on HTTPS.** One-click unsubscribe needs an address that starts with `https://`, with a valid certificate.",
          ],
        },
      ],
    },
    {
      id: "handle-the-request",
      title: "Handle the request on your server",
      blocks: [
        { p: "The example below is a complete server for Node.js 18 or newer, with no packages to install. It creates signed addresses, handles the provider’s POST request, and shows a page to people who open the address in a browser. Save it as `unsubscribe.mjs`:" },
        { name: "unsubscribe.mjs", code: SERVER },
        { p: "To put this into use, replace the `unsubscribe` function with an update to your own database, and make sure every system that sends marketing email checks that record. Run the server behind HTTPS, with `BASE_URL` set to your public address." },
        { p: "Notice that GET and POST behave differently. Many companies run security software that opens every link in an incoming email to see if it’s safe. If a GET request unsubscribed people, that software would remove subscribers who never asked to leave. A person who opens the address gets a button, and pressing it sends the POST." },
      ],
    },
    {
      id: "test-it",
      title: "Test the endpoint, then a real email",
      blocks: [
        { p: "Start the server with a secret of your own. It prints a test address for a made-up subscriber:" },
        { name: "Start it", code: "UNSUBSCRIBE_SECRET=\"replace-with-a-long-random-value\" node unsubscribe.mjs" },
        { p: "In a second terminal, send the same request that a mailbox provider would. Put the printed address in place of the one shown here:" },
        { name: "Send a one-click request", code: "curl -i -X POST \\\n  -d \"List-Unsubscribe=One-Click\" \\\n  \"PASTE_THE_TEST_ADDRESS_HERE\"" },
        { p: "You should see `200 OK` on the first line of the answer. Change one letter near the end of the address and run it again, and you should get `404 Not Found`. Then open the correct address in a browser to check that it shows the button and leaves the subscription alone." },
        { p: "Next, send yourself a real email with both headers and view its source. In Gmail, that’s “Show original” in the message’s menu. Look for the two headers, and then for the DKIM-Signature line, which has a part beginning with `h=`. It lists the headers protected by the signature, and both of yours need to be there:" },
        { name: "Part of a DKIM signature that covers both headers", code: "DKIM-Signature: v=1; a=rsa-sha256; d=example.com; s=s1;\n  h=from:to:subject:date:list-unsubscribe:list-unsubscribe-post;" },
        { p: "Don’t worry if the button doesn’t appear in Gmail right away. Google decides when to show it, and a new domain or a single test message often doesn’t get one. Correct headers and a working endpoint are the parts you control." },
      ],
    },
    {
      id: "common-mistakes",
      title: "Mistakes that stop it from working",
      blocks: [
        {
          table: {
            head: ["Problem", "What happens", "How to fix it"],
            rows: [
              ["The endpoint answers with a redirect", "The provider may never complete the request", "Answer the POST directly with 200"],
              ["A sign-in or “are you sure” page is required", "The request succeeds and the person stays subscribed", "Unsubscribe on the POST, with no extra step"],
              ["Only a mailto address is given", "It doesn’t count as one-click", "Add an HTTPS address. The mailto one may stay beside it"],
              ["The security layer blocks the POST", "Requests fail, often with 403", "Exempt this path from CSRF checks and bot challenges"],
              ["The header appears twice", "Mail apps may ignore both", "Let either your code or your email service add it"],
              ["The address goes out without its angle brackets", "Mail apps can’t read the header", "Write it as <https://...>"],
            ],
          },
        },
        { p: "CSRF protection, the feature in many web frameworks that rejects forms from other sites, is the one that surprises people most. It refuses this request by design, because it comes from outside. Your signed address already does the job of proving that the request is genuine, so an exception for this single path is reasonable." },
        { p: "It’s also worth recording failures. If your database is unavailable for an hour, return an error code and set up an alert, so that you can find the affected people and remove them yourself." },
      ],
    },
    {
      id: "timing",
      title: "How quickly to act on a request",
      blocks: [
        { p: "Aim to unsubscribe people immediately. Yahoo asks senders to [honor requests within 2 days](https://senders.yahooinc.com/best-practices/), and US law allows 10 business days, but a reader who gets another email the next morning won’t think of either. They’re likely to report it." },
        { p: "Watch out for campaigns that are already on their way. If a send to 50,000 people takes two hours, someone can leave in the first minutes and still be waiting in the queue. Checking the list again at the moment each email goes out prevents that. Rules vary between countries and this section isn’t legal advice, so check the ones that apply to your readers." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Unsubscribing with AgentSendly",
      blocks: [
        { p: "Campaigns and automations in AgentSendly always carry an unsubscribe link, and anyone who leaves is skipped from then on. The check is repeated as each email goes out, so people who leave during a send are covered. Both need a paid plan, and you can read more on the [campaigns page](/features/campaigns)." },
        { p: "If you send digests from your own app through the API, you can add both headers yourself in the `headers` field of the request and point them at your endpoint. The [API guide](/docs) lists the headers it accepts." },
      ],
    },
  ],
  faq: [
    ["Do I still need an unsubscribe link in the email itself?", "Yes. Many mail apps don’t show a button for the header, and Gmail’s rules for large senders ask for both. The visible link can open a page where people choose what they’d like to receive, while the header should unsubscribe them at once."],
    ["Can the header lead to a preference page?", "The page can live at the same address for people who open it in a browser. The POST request from the mail app has to unsubscribe the person without any page, because nobody is there to make a choice. The example above handles both cases."],
    ["Why isn’t Gmail showing the unsubscribe button?", "Check that both headers are present, that DKIM passes and that the signature covers them. If all of that is right, Google may still hold the button back for new or low-volume senders. There’s no setting that forces it to appear."],
    ["Should one click remove someone from everything?", "It should at least stop the kind of email they were reading. If you send only one newsletter, removing them from all marketing is the clearest result. With several lists, stop that one and offer the others on your page, and keep sending receipts and account messages."],
  ],
  close: [
    "A quick first step is to open the last newsletter you sent, view its source and search for “List-Unsubscribe”. If both headers are there and covered by the signature, you may already be finished.",
    "An easy way out is a courtesy to your readers, and the people who stay are there because they want to be.",
  ],
  related: ["transactional-vs-marketing-email", "how-to-send-bulk-email", "how-to-stop-emails-going-to-spam"],
});
