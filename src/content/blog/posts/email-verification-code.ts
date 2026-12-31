import { guide } from "../types.ts";

export const post = guide({
  slug: "email-verification-code",
  keyword: "email verification code",
  title: "How to send an email verification code safely",
  description: "Create, store and check an email verification code with secure Python code, sensible limits, a form that fills itself in and four emails to copy.",
  intro: [
    "An email verification code is a short number that you send to an address and ask the person to type into your app. If the number matches, you know they can read that mailbox. It’s a familiar pattern, and it suits people who start on one device and read their email on another.",
    "A six-digit number is easy to type, and it’s also easy to guess if nothing stands in the way. Most of the work is therefore in the limits around the code. This guide covers those limits with worked numbers, gives you Python code to create and check codes, and includes four emails for the moments when you’d send one.",
  ],
  sections: [
    {
      id: "when-to-use",
      title: "When a code is the right tool",
      blocks: [
        { p: "A code proves one thing, which is access to a mailbox at that moment. That makes it useful for confirming a new address, signing in without a password, or approving a change to an account. Here’s how it fits each case:" },
        {
          table: {
            head: ["Situation", "Is a code suitable?", "Reason"],
            rows: [
              ["Confirming an address at sign-up", "Yes", "It catches typing errors and keeps the person on your page"],
              ["Signing in to an everyday app", "Yes, with strict limits", "It works across devices without a password"],
              ["Changing the email on an account", "Yes, sent to the new address", "It shows that the new mailbox belongs to them, and a notice should go to the old one"],
              ["Second step after a password", "A weaker option", "The same mailbox can often reset the password too"],
              ["Approving a large payment", "Prefer something stronger", "Codes can be talked out of people"],
            ],
          },
        },
        { p: "On the fourth row, the American standards body NIST says that [email must not be used](https://pages.nist.gov/800-63-4/sp800-63b/authenticators/) as this kind of second factor under its rules. Confirming that an address works is a separate matter and is fine. If you need a real second step, an authenticator app or a passkey is a better choice." },
      ],
    },
    {
      id: "set-the-rules",
      title: "Decide on the rules first",
      blocks: [
        { p: "Six digits give a million possible codes. With no limit on attempts, a script could try them all in a short time, so the number of guesses you allow matters more than the length. Suppose you allow five guesses for each code. A stranger then has a chance of 5 in 1,000,000, or 1 in 200,000, of getting in with one code." },
        { p: "Next, consider how many codes that stranger can ask for. If your app sends up to 10 codes a day to an address, they have 50 guesses a day, and the chance rises to about 1 in 20,000 for each day they keep trying. With five codes an hour and no daily limit, they’d have 600 guesses a day, which is twelve times as many. This is why it’s important to limit requests as well as guesses." },
        {
          table: {
            head: ["Rule", "Sensible starting point", "Why"],
            rows: [
              ["Length", "6 digits", "Easy to remember between two screens"],
              ["Lifetime", "10 minutes", "Long enough for a slow email, short enough to limit misuse"],
              ["Guesses for each code", "5", "Leaves room for typing errors"],
              ["Wait before another code", "60 seconds", "Gives the first email time to arrive"],
              ["Codes for each address", "10 a day", "Keeps guessing hopeless and protects the person’s inbox"],
              ["Codes for each network address", "A wider limit, based on your traffic", "Slows down someone who tries many accounts"],
            ],
          },
        },
        { p: "These follow the advice from [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html), a community that publishes security guidance, to keep codes short-lived, limited to one use and strictly limited in attempts. Adjust them once you can see how real people use your form." },
      ],
    },
    {
      id: "write-the-code",
      title: "Create and check codes in Python",
      blocks: [
        { p: "The file below has two functions. `create_code` returns a code to email, or `None` if the address has asked too recently or too often. `check_code` tells you whether a typed code is right, and it uses the code up when it is. It needs Python 3.11 or later, and a long random value in an environment variable called `CODE_SECRET`." },
        {
          name: "codes.py",
          code: `import hashlib
import hmac
import os
import secrets
import sqlite3
import time

SECRET = os.environ["CODE_SECRET"].encode()
LIFETIME = 10 * 60
MAX_GUESSES = 5
WAIT = 60
MAX_A_DAY = 10

db = sqlite3.connect("codes.db", isolation_level=None)
db.execute("""CREATE TABLE IF NOT EXISTS codes (
    id INTEGER PRIMARY KEY, email TEXT, purpose TEXT,
    code_hash TEXT, created REAL, guesses INTEGER DEFAULT 0,
    open INTEGER DEFAULT 1)""")


def _hash(email, purpose, code):
    text = f"{email}|{purpose}|{code}".encode()
    return hmac.new(SECRET, text, hashlib.sha256).hexdigest()


def create_code(email, purpose):
    email, now = email.strip().lower(), time.time()
    with db:
        db.execute("BEGIN IMMEDIATE")  # one request at a time
        sent, last = db.execute(
            "SELECT COUNT(*), MAX(created) FROM codes WHERE email = ? AND created > ?",
            (email, now - 86400),
        ).fetchone()
        if sent >= MAX_A_DAY or (last and now - last < WAIT):
            return None
        code = f"{secrets.randbelow(1_000_000):06d}"
        db.execute(
            "UPDATE codes SET open = 0 WHERE email = ? AND purpose = ?",
            (email, purpose),
        )
        db.execute(
            "INSERT INTO codes (email, purpose, code_hash, created) VALUES (?, ?, ?, ?)",
            (email, purpose, _hash(email, purpose, code), now),
        )
        return code


def check_code(email, purpose, typed):
    email = email.strip().lower()
    typed = "".join(typed.split())  # people paste spaces
    row = db.execute(
        "UPDATE codes SET guesses = guesses + 1 "
        "WHERE email = ? AND purpose = ? AND open = 1 "
        "AND guesses < ? AND created > ? RETURNING id, code_hash",
        (email, purpose, MAX_GUESSES, time.time() - LIFETIME),
    ).fetchall()
    if not row:
        return False
    code_id, code_hash = row[0]
    if not hmac.compare_digest(code_hash, _hash(email, purpose, typed)):
        return False
    used = db.execute("UPDATE codes SET open = 0 WHERE id = ? AND open = 1", (code_id,))
    return used.rowcount == 1`,
        },
        {
          list: [
            "**The number can’t be predicted.** It comes from Python’s `secrets` module. The better-known `random` module is meant for simulations, and its results can be worked out.",
            "**The stored value is mixed with a secret.** An ordinary hash of six digits can be reversed by trying a million numbers, which takes a moment. With `CODE_SECRET` kept outside the database, a stolen copy of the table isn’t enough.",
            "**Each guess is counted before it’s checked.** That way, twenty requests arriving together can’t slip past the limit of five.",
            "**A code belongs to one purpose.** Someone who’s given a code for “sign-up” can’t use it to approve a new address.",
          ],
        },
        { p: "To take this further, tie each code to the browser session that asked for it. A stranger then can’t use up the guesses on somebody else’s code. It’s also good to delete rows older than a day with a scheduled job, since you no longer need them." },
      ],
    },
    {
      id: "build-the-form",
      title: "Make the form easy to fill in",
      blocks: [
        { p: "People often read the code from a notification and type it from memory, so the form should forgive small slips. One text field works better than six separate boxes, because pasting works and screen readers handle it well." },
        {
          name: "The code field",
          code: `<form method="post" action="/verify">
  <label for="code">Enter the 6-digit code we sent to mia@example.com</label>
  <input id="code" name="code" type="text" inputmode="numeric"
         autocomplete="one-time-code" maxlength="9" required>
  <button>Continue</button>
</form>`,
        },
        { p: "The `inputmode` setting brings up the number keyboard on a phone, and `autocomplete` lets some browsers and phones suggest the code by themselves. The field allows nine characters so that a pasted code with spaces still fits, and the Python function removes the spaces afterwards." },
        { p: "Show the address you wrote to, along with a way to correct it, because a mistyped address is one of the most common reasons a code never arrives. When a code is wrong, a message such as “That code didn’t match or has expired. You can try again or ask for a new one” covers every case without revealing which one it was." },
      ],
    },
    {
      id: "emails-to-copy",
      title: "Four verification code emails to copy",
      blocks: [
        { p: "Putting the code in the subject line lets people read it from the notification without opening the email. The small drawback is that it may show on a locked screen. For sign-ups that’s usually fine, and for sensitive changes it’s better to keep the code inside. This first email is for a new account:" },
        {
          email: {
            name: "Confirming a new address",
            subject: "{{code}} is your Larkspur code",
            text: [
              "Hi,",
              "Welcome to Larkspur. Your verification code is:",
              "{{code}}",
              "Enter it on the page you have open to confirm your address. The code works for 10 minutes.",
              "If you didn’t sign up, someone may have typed your address by mistake. You can ignore this email.",
              "The Larkspur team",
            ],
          },
        },
        { p: "When someone signs in with a code, add a warning about sharing it. Criminals sometimes call people and pretend to be the company, so a plain statement about what your staff will never ask gives the reader something to hold on to." },
        {
          email: {
            name: "Signing in",
            subject: "{{code}} is your code to sign in to Larkspur",
            text: [
              "Hi {{first_name}},",
              "Here’s your sign-in code:",
              "{{code}}",
              "It expires in 10 minutes and works once. Please don’t share it with anyone. Larkspur staff will never ask you for it, by phone or by email.",
              "If you weren’t signing in, someone else may have entered your address. They can’t get in without this code, so you don’t need to do anything.",
            ],
          },
        },
        { p: "Changing the address on an account calls for two messages. The code goes to the new address, and it should name the change so that the reader knows what they’re approving:" },
        {
          email: {
            name: "Approving a new address",
            subject: "Confirm your new email address for Larkspur",
            text: [
              "Hi {{first_name}},",
              "You asked us to use this address for your Larkspur account from now on. To approve the change, enter this code:",
              "{{code}}",
              "It’s valid for 10 minutes. Until you enter it, we’ll keep using your old address.",
              "If you don’t have a Larkspur account, please ignore this message and the change won’t go ahead.",
            ],
          },
        },
        { p: "The second message goes to the old address once the change is complete. It holds no code, and it gives the real owner a chance to act if someone else was in their account:" },
        {
          email: {
            name: "Notice to the old address",
            subject: "The email address on your Larkspur account was changed",
            text: [
              "Hi {{first_name}},",
              "On {{change_date}}, the email address for your Larkspur account was changed. We’ll send future messages to the new one.",
              "If you made this change, there’s nothing else to do.",
              "If you didn’t, please contact us at {{support_link}} as soon as you can. We’ll secure your account and help you get it back.",
              "The Larkspur team",
            ],
          },
        },
      ],
    },
    {
      id: "when-codes-fail",
      title: "What to do when codes don’t work",
      blocks: [
        {
          list: [
            "**The code arrives late.** Check the sent and delivered times in your email log. If the delay is on your side, make sure codes don’t wait in the same queue as newsletters.",
            "**People enter an old code.** This happens when they ask twice and open the first email. Many mail apps group messages with the same subject, so having the code in the subject makes the newest one easier to spot.",
            "**The email isn’t in the inbox.** Ask the person to look in spam, and check that your domain has SPF, DKIM and DMARC records. Our guide on [keeping email out of spam](/blog/how-to-stop-emails-going-to-spam) goes through the causes in order.",
            "**Requests rise suddenly.** Bots may be using your form to send email to strangers. Tighten the limit for each network address, and consider a check that the visitor is human.",
          ],
        },
        { p: "It’s useful to keep one simple figure: of the codes you send, how many are entered successfully. If 1,000 codes go out in a week and 870 are used, that’s 87%. A drop from your own usual level is an early sign that something has changed, often before anyone writes to support." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending verification codes with AgentSendly",
      blocks: [
        { p: "You can design the email in AgentSendly with a `{{code}}` field and send it with one request through the [transactional email](/features/transactional-email) API. If your app forgets to pass the code, the send is refused with an error that names the missing field. For codes, you can set `retry_unclear` to true. The service then tries again when a send was never confirmed, and a second copy of the same code does no harm." },
        { p: "Campaigns go out after the emails your app sends, so a large newsletter won’t hold up a sign-in code. If you want to compare providers before you choose, see our overview of [email services for one-time codes](/blog/otp-email-service)." },
      ],
    },
  ],
  faq: [
    ["How long should an email verification code be valid?", "Ten minutes is a good default. It gives slow mail servers some time, and it’s also the longest period NIST allows for the sign-in codes covered by its rules. If your log shows that delivery regularly takes several minutes, look into the delay before you extend the lifetime."],
    ["Should a code have four digits or six?", "Six is the better choice. Four digits give only 10,000 possibilities, so each guess is a hundred times more likely to succeed. The two extra digits take a second to type, and most people already know the format from their bank or phone."],
    ["Is a verification code better than a link?", "Each suits a different situation. A code works well when people read email on another device, and security scanners can’t use it up by opening it. A link asks for less typing on a single device. Some services put both in the same email and let the reader choose."],
    ["Why am I receiving codes I didn’t ask for?", "Usually someone typed your address by mistake, or a bot is trying addresses on a sign-in page. The person can’t get in without the code, so don’t share it with anyone who contacts you. If it keeps happening, change the password of that account and tell the company."],
  ],
  close: [
    "If you already send codes, compare your current limits with the table near the top of this page. A missing daily limit is easy to overlook, and it’s often the most valuable thing to add. If you’re starting fresh, begin with the sign-up email and reuse the same functions for the other cases.",
    "When the code arrives quickly and the form is forgiving, people pass this step in a few seconds and carry on with what they came to do.",
  ],
  related: ["otp-email-service", "magic-link-authentication", "password-reset-email-template"],
});
