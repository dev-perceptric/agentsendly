import { guide } from "../types.ts";

export const post = guide({
  slug: "magic-link-authentication",
  keyword: "magic link authentication",
  title: "How to add magic link authentication to your app",
  description: "Add sign-in by email link: how the flow works, secure Node code for the tokens and pages, three email templates and the mistakes to avoid.",
  intro: [
    "With a magic link, someone types their email address, opens the message you send, and is signed in without a password. That removes a password for them to remember and a password database for you to protect. In return, your sign-in now depends on a link that has to be hard to guess, short-lived and quick to arrive.",
    "In this guide you’ll build the whole flow in Node, from creating the link to starting the session, and you’ll find three emails to copy. If you work in another language, the steps and the reasons behind them stay the same, so you can use the code as a map.",
  ],
  sections: [
    {
      id: "the-flow",
      title: "How magic link sign-in works",
      blocks: [
        { p: "The idea rests on one assumption: a person who can open mail sent to an address is allowed to use the account that belongs to it. Most sites already rely on this for password resets. A magic link makes the same check the normal way to sign in." },
        {
          steps: [
            "The visitor enters an email address on your sign-in page.",
            "Your server creates a random token, which is a long string nobody can guess, and stores a hashed copy with an expiry time.",
            "It emails a link that contains the original token, and the page says “If that address has an account, a link is on its way.”",
            "The link opens a page with one button. Pressing the button sends the token back to your server.",
            "Your server looks up the token, deletes it so it can’t be used again, and starts a session.",
          ],
        },
        { p: "The button in step four surprises many people, since it would seem quicker to sign in as soon as the page opens. The reason is that some companies run software that opens every link in incoming mail to check it for malware. If opening the page used up the token, those readers would find their link already spent. A scanner that only opens pages won’t press the button." },
      ],
    },
    {
      id: "when-it-fits",
      title: "When a magic link is a good choice",
      blocks: [
        { p: "Magic links suit products that people sign in to now and then, such as a booking page or a customer portal. They’re less comfortable for a tool that signs people out every morning, because each visit then includes a trip to the inbox. This comparison may help you decide:" },
        {
          table: {
            head: ["Method", "Works well when", "Keep in mind"],
            rows: [
              ["Magic link", "People sign in occasionally and read email on the same device", "A slow email means a slow sign-in"],
              ["Emailed code", "People often start on a computer and read email on a phone", "Someone can be tricked into reading a code aloud"],
              ["Password", "People sign in often and use a password manager", "You need a reset flow and careful storage"],
              ["Passkey", "You want strong protection against fake sign-in pages", "You still need a way back in when a device is lost"],
            ],
          },
        },
        { p: "Many teams offer two of these side by side. If your visitors move between devices a lot, our guide to [email verification codes](/blog/email-verification-code) covers the version where they type a short number. Accounts that hold money or medical details deserve a second check beyond email, because anyone who gets into the mailbox gets into the account." },
      ],
    },
    {
      id: "create-tokens",
      title: "How to create and store the token",
      blocks: [
        { p: "The token deserves the same care as a password, because for a few minutes it can do the same job. The file below creates tokens, checks them and uses them up. It relies on the SQLite module built into Node 22.13 and later, which keeps the example short. In a real app, the same three statements would run against your own database." },
        {
          name: "tokens.mjs",
          code: `import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("app.db");
db.exec(\`CREATE TABLE IF NOT EXISTS login_tokens (
  token_hash TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  expires_at INTEGER NOT NULL
)\`);

const LIFETIME_MS = 15 * 60 * 1000;
const hash = (token) => createHash("sha256").update(token).digest("hex");

export function createToken(email) {
  const token = randomBytes(32).toString("base64url");
  db.prepare("DELETE FROM login_tokens WHERE email = ?").run(email);
  db.prepare("INSERT INTO login_tokens VALUES (?, ?, ?)")
    .run(hash(token), email, Date.now() + LIFETIME_MS);
  return token; // goes in the email and is never stored
}

// Finds and deletes in one statement, so a token works only once.
export function useToken(token) {
  const row = db
    .prepare("DELETE FROM login_tokens WHERE token_hash = ? RETURNING email, expires_at")
    .get(hash(token));
  return row && row.expires_at > Date.now() ? row.email : null;
}`,
        },
        {
          list: [
            "**The token is truly random.** `randomBytes` draws 32 bytes from the system’s secure source. A function such as `Math.random` can be predicted, so it isn’t safe for this.",
            "**Only a hash is stored.** A hash is a one-way fingerprint. Someone who sees a copy of your database can’t turn it back into a working link.",
            "**Finding and deleting happen together.** With two separate steps, two requests at the same moment could both succeed.",
            "**A new link replaces the old one.** That leaves one valid token for each address. A person who asks twice has to use the newest email, so it’s kind to say that in the message.",
          ],
        },
        { p: "Fifteen minutes is a sensible starting point for the lifetime. It leaves room for a slow mail server, and it keeps an old message in someone’s inbox from being a way in." },
      ],
    },
    {
      id: "build-the-pages",
      title: "How to build the sign-in pages",
      blocks: [
        { p: "This server handles the form, the confirmation page and the button. It uses only what comes with Node, so you can see every step, and it’s easy to move into Express or another framework. The three functions imported from `your-app.mjs` are yours to write: one finds a user by email, one sends the message, and one saves a new session and returns its random ID." },
        {
          name: "server.mjs",
          code: `import http from "node:http";
import { createToken, useToken } from "./tokens.mjs";
import { findUser, sendLoginEmail, startSession } from "./your-app.mjs";

const APP_URL = process.env.APP_URL; // like https://app.example.com

function page(res, status, html, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Referrer-Policy": "same-origin", // keeps the token from other sites
    ...headers,
  });
  res.end(html);
}

async function readForm(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 5000) throw new Error("Form too large");
  }
  return new URLSearchParams(body);
}

async function emailLink(address) {
  const user = await findUser(address);
  if (!user) return;
  const token = createToken(user.email);
  await sendLoginEmail(user.email, APP_URL + "/login/confirm?token=" + token);
}

async function handle(req, res) {
  const url = new URL(req.url, APP_URL);

  if (req.method === "GET" && url.pathname === "/login/confirm") {
    const token = url.searchParams.get("token") ?? "";
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return page(res, 400, "This link is incomplete. Please ask for a new one.");
    }
    return page(res, 200, \`<form method="post" action="/login/confirm">
      <input type="hidden" name="token" value="\${token}">
      <button>Sign in</button></form>\`);
  }

  // Forms on other websites can't post here.
  if (req.method === "POST" && req.headers.origin !== APP_URL) {
    return page(res, 403, "Please start again from the sign-in page.");
  }

  if (req.method === "POST" && url.pathname === "/login") {
    const form = await readForm(req);
    const address = (form.get("email") ?? "").trim().toLowerCase();
    emailLink(address).catch((error) => console.error(error.message));
    return page(res, 200, "If that address has an account, a link is on its way.");
  }

  if (req.method === "POST" && url.pathname === "/login/confirm") {
    const form = await readForm(req);
    const email = useToken(form.get("token") ?? "");
    if (!email) {
      return page(res, 400, "This link was used or has expired. Please ask for a new one.");
    }
    const session = await startSession(email);
    const cookie = "session=" + session + "; Path=/; HttpOnly; Secure; SameSite=Lax";
    return page(res, 303, "", { Location: "/", "Set-Cookie": cookie });
  }

  page(res, 404, "Page not found.");
}

http.createServer((req, res) => {
  handle(req, res).catch(() => page(res, 400, "Something went wrong. Please try again."));
}).listen(3000);`,
        },
        { p: "Two choices here protect the privacy of your users. The answer after the form is the same for every address, so nobody can use it to find out who has an account. The page also responds before the lookup and the email are finished, because a slower reply for real accounts would give the same information away." },
        { p: "The address in the link comes from your own setting, `APP_URL`. It’s tempting to take it from the incoming request, but a visitor can change that value, and the email could then carry a real token to somebody else’s website." },
      ],
    },
    {
      id: "emails-to-copy",
      title: "Three magic link emails to copy",
      blocks: [
        { p: "People open these messages while they’re waiting to do something else, so the link belongs near the top with very little around it. The first one is for everyday sign-ins. It names the time limit and tells the reader what to do if the request came from someone else." },
        {
          email: {
            name: "Everyday sign-in",
            subject: "Your sign-in link for Harbor Bookings",
            text: [
              "Hi {{first_name}},",
              "Use this link to sign in to Harbor Bookings:",
              "{{sign_in_link}}",
              "It works once and expires in 15 minutes. If you asked for more than one, please use the newest email.",
              "If you didn’t ask to sign in, you can ignore this message. Nobody can get into your account without the link.",
              "The Harbor Bookings team",
            ],
          },
        },
        { p: "The next one is for a first visit. A new customer may not remember your name yet, so it says why they’re hearing from you and what happens after they press the button." },
        {
          email: {
            name: "First sign-in after joining",
            subject: "Confirm your email to open your Harbor Bookings account",
            text: [
              "Hello,",
              "Thank you for joining Harbor Bookings. Please confirm that this is your address, and we’ll take you straight to your new account:",
              "{{sign_in_link}}",
              "The link works for 15 minutes. You won’t need a password, because we’ll email you a fresh link whenever you sign in.",
              "If you didn’t create an account, no action is needed, and we won’t write to you again about it.",
              "Warm regards from all of us at Harbor Bookings",
            ],
          },
        },
        { p: "The third is for an address that has no account. Your page can’t say so, since that would reveal who your customers are, but an email to the owner of the address can. It saves someone who signed up with a different address from waiting for a link that will never come. Send it at most once a day to any address, so the form can’t be used to bother people." },
        {
          email: {
            name: "No account with this address",
            subject: "About your sign-in to Harbor Bookings",
            text: [
              "Hello,",
              "Someone entered this address on our sign-in page, but we don’t have an account for it.",
              "If it was you, you may have joined with another email address, perhaps one from work. You can try that one, or create a new account here: {{sign_up_link}}",
              "If it wasn’t you, please ignore this message. We haven’t added you to any list.",
              "The Harbor Bookings team",
            ],
          },
        },
      ],
    },
    {
      id: "limits-and-problems",
      title: "Limits to add and problems to expect",
      blocks: [
        { p: "Before you go live, add a limit on how often a link can be requested. One a minute and five an hour for each address is a fair place to begin, together with a wider limit for each network address. Without this, a stranger could fill somebody’s inbox or keep replacing the link they’re trying to use." },
        {
          table: {
            head: ["What people report", "Likely cause", "What helps"],
            rows: [
              ["“The link says it was already used”", "They opened an older email, or something fetched the link first", "Keep the button page, and mention the newest email in the text"],
              ["“It signed me in on my phone”", "They asked on a computer and opened the email elsewhere", "Offer a code as well, which can be typed on any device"],
              ["“The email came after it expired”", "Mail was delayed on the way", "Compare the sent and delivered times in your email log"],
              ["“I never got it”", "A typing error, a spam folder or a blocked address", "Show the address on the waiting page, with a way to change it"],
            ],
          },
        },
        { p: "Tokens in a web address can also end up in your server’s logs. Because each one is short-lived and works once, the risk is small, but it’s good practice to leave the token out of logs and to keep analytics scripts off the confirmation page." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending magic links with AgentSendly",
      blocks: [
        { p: "You can design the message once in AgentSendly and have `sendLoginEmail` pass the address and the link, using the [transactional email](/features/transactional-email) API. A link that you pass in `data` isn’t tracked or changed, so your token reaches the reader exactly as you made it. If the link is missing, the send stops with an error that names the field, which means nobody gets an email with an empty space where the button should lead." },
        { p: "For sign-in messages there’s an option called `retry_unclear`. It tries again when the mail service never confirms a send, and it accepts that a second copy may arrive now and then. Delivery times for each email are in Logs. If you’re still comparing services, we’ve also written about [email services for magic links](/blog/magic-link-email-service)." },
      ],
    },
  ],
  faq: [
    ["Are magic links safer than passwords?", "They remove some common risks, such as weak passwords and the same password used on several sites. They also make the mailbox the key to the account, so they’re only as safe as that mailbox. For most everyday products that’s a reasonable trade, and sensitive accounts should have a second step such as a passkey."],
    ["How long should a magic link last?", "Ten to twenty minutes suits most products. A shorter time can expire before a slow email arrives, and a longer one leaves a working link sitting in the inbox. Whichever you choose, state it in the message."],
    ["Can a magic link work on a different device?", "Yes, with the code in this guide the link signs in whichever device opens it. Some teams tie the link to the browser that asked for it, which protects people who are tricked into forwarding the email. The drawback is that asking on a laptop and opening on a phone no longer works, so offer a code beside it."],
    ["Do I still need to verify an email address at sign-up?", "The first successful sign-in already does that, because only someone who can read the mailbox can use the link. You can mark the address as confirmed at that moment. If the person later changes their address, send a new link to the new one before you switch."],
  ],
  close: [
    "A good way to start is to run the two files on your own computer with a `sendLoginEmail` that prints the link in the terminal. Follow the link, press the button, and then open it a second time to see the friendly refusal. Once that works, connect your email service and add the request limits.",
    "When the message arrives promptly and the page is clear, signing in becomes one less thing for your customers to think about.",
  ],
  related: ["email-verification-code", "password-reset-email-template", "magic-link-email-service"],
});
