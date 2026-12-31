import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-send-email-with-python",
  keyword: "how to send email with python",
  title: "How to send email with Python: SMTP and API examples",
  description: "Learn how to send email with Python using smtplib or an API, with clear code for HTML, attachments, several recipients, errors and safe retries.",
  intro: [
    "Python comes with everything you need to write an email and hand it to a mail server. A dozen lines are enough for a first message, and with a few more you can add HTML, attach a report or write to a list of colleagues. Many scripts never need anything beyond that.",
    "This guide starts with that first message and builds on it, one piece at a time. You’ll also see how to send through an email API, how to handle the errors you’re likely to meet, and which small details keep your messages out of trouble. The examples need Python 3.10 or later.",
  ],
  sections: [
    {
      id: "before-you-start",
      title: "What you need before you start",
      blocks: [
        { p: "Python writes the message, and a mail server delivers it. So you’ll need an account with a service that lets you send, which could be your company’s mail provider or an email service made for apps. There are two ways to reach it:" },
        {
          table: {
            head: ["Route", "How it works", "Choose it when"],
            rows: [
              ["SMTP with `smtplib`", "Python signs in to a mail server and passes the message over", "You want no extra packages, or you may change services later"],
              ["An email API", "Python makes a web request with the details of the email", "You’d like stored templates, safe retries or scheduling"],
            ],
          },
        },
        { p: "For SMTP, look up four values: the host, the port, the username and the password. A personal Gmail account works for small experiments, and it needs an app password, which you create in your Google account once two-step verification is on." },
        { p: "Keep the password out of your code, because files get shared and copied. These examples read it from environment variables, which are values your system keeps for a program. On a Mac or Linux computer, you can set them for the current terminal window like this:" },
        {
          name: "Set your values",
          code: `export SMTP_HOST="smtp.your-provider.com"
export SMTP_USER="your-username"
read -rs SMTP_PASSWORD && export SMTP_PASSWORD`,
        },
        { p: "The last line waits for you to paste the password and press Enter. Nothing appears on the screen, and the password stays out of your command history. In PowerShell on Windows, the form is `$env:SMTP_HOST = \"smtp.your-provider.com\"`. On a server, use the secret settings of your hosting service." },
      ],
    },
    {
      id: "first-email",
      title: "Send your first email",
      blocks: [
        { p: "Save the code below as `send_report.py`. It’s best not to call the file `email.py`, because Python would then load your file in place of its own `email` package and stop with a confusing error." },
        {
          name: "send_report.py",
          code: `import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import localtime, make_msgid


def new_message(to, subject, text):
    message = EmailMessage()
    message["From"] = "Orchard Reports <reports@example.com>"
    message["To"] = to
    message["Subject"] = subject
    message["Date"] = localtime()
    message["Message-ID"] = make_msgid(domain="example.com")
    message.set_content(text)
    return message


def connect():
    server = smtplib.SMTP_SSL(
        os.environ["SMTP_HOST"], 465,
        timeout=20, context=ssl.create_default_context(),
    )
    server.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
    return server


if __name__ == "__main__":
    message = new_message(
        "you@example.com",
        "Harvest report for week 38",
        "Hello,\\n\\nWe picked 412 crates this week, 31 more than last week.\\n",
    )
    with connect() as server:
        server.send_message(message)
    print("The mail server accepted the message.")`,
        },
        { p: "Put your own address in `To`, and in `From` use an address your service allows you to send from. The date and message ID are worth including, because `smtplib` doesn’t add them and some mail servers are suspicious of messages without them. The `context` makes Python check the server’s certificate, so your password only goes to the real server." },
        { p: "If your service uses port 587, the connection starts unencrypted and is upgraded before you sign in. Replace the `connect` function with this one:" },
        {
          name: "For port 587",
          code: `def connect():
    server = smtplib.SMTP(os.environ["SMTP_HOST"], 587, timeout=20)
    server.starttls(context=ssl.create_default_context())
    server.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
    return server`,
        },
      ],
    },
    {
      id: "html-and-attachments",
      title: "Add HTML and attachments",
      blocks: [
        { p: "To send a designed email, keep the plain text and add the HTML as an alternative. The reader’s mail app shows the version it handles best. This file uses the two functions from before and attaches a PDF as well:" },
        {
          name: "send_designed.py",
          code: `import mimetypes
from html import escape
from pathlib import Path

from send_report import connect, new_message


def attach(message, path):
    kind, encoding = mimetypes.guess_type(path)
    if kind is None or encoding:  # unknown or compressed files
        kind = "application/octet-stream"
    maintype, subtype = kind.split("/")
    message.add_attachment(
        path.read_bytes(), maintype=maintype, subtype=subtype, filename=path.name
    )


def designed_report(to, name, crates, pdf):
    message = new_message(
        to,
        "Your harvest report",
        f"Hello {name},\\n\\nWe picked {crates} crates this week. The report is attached.\\n",
    )
    message.add_alternative(
        f"""<p>Hello {escape(name)},</p>
        <p>We picked <strong>{crates}</strong> crates this week.
        The report is attached.</p>""",
        subtype="html",
    )
    attach(message, Path(pdf))
    return message


if __name__ == "__main__":
    with connect() as server:
        server.send_message(
            designed_report("you@example.com", "Ingrid", 412, "report.pdf")
        )`,
        },
        { p: "The order matters here: first the text, then the HTML, then any files. The `escape` function turns characters such as `<` into harmless text. Use it for every value that comes from a person or a database, so that nobody can slip their own HTML into your email. `EmailMessage` looks after the headers in a similar way, because it refuses a subject or address that contains a line break." },
        { p: "Mail services limit the size of a message, often to somewhere between 10 and 25 MB, and attachments grow by about a third when they’re prepared for sending. For large files, a link to a download page is kinder to everyone’s mailbox. If you’d like the email to look more polished, our guide to [creating an HTML email](/blog/how-to-create-an-html-email) has a layout you can copy." },
      ],
    },
    {
      id: "several-people",
      title: "Send to several people",
      blocks: [
        { p: "If you put ten addresses in the `To` line, all ten people can see each other. That’s fine for a small team and awkward for customers. It’s usually better to send each person their own message, and to use one connection for all of them, since signing in takes longer than sending." },
        {
          name: "send_to_team.py",
          code: `import smtplib

from send_report import connect, new_message

PEOPLE = [("Ingrid", "ingrid@example.com"), ("Tomas", "tomas@example.com")]


def send_to_all(people):
    refused = []
    with connect() as server:
        for name, address in people:
            message = new_message(
                address, "Harvest meeting on Friday",
                f"Hello {name},\\n\\nWe meet at 9:00 in the packing shed.\\n",
            )
            try:
                server.send_message(message)
            except smtplib.SMTPRecipientsRefused as error:
                refused.append((address, error.recipients[address]))
    return refused


if __name__ == "__main__":
    for address, reason in send_to_all(PEOPLE):
        print("Refused:", address, reason)`,
        },
        { p: "One wrong address doesn’t stop the others, and you get a list of the ones to look into. A loop like this is comfortable for a few dozen messages. For newsletters, a service that handles unsubscribes and bounces is the better tool, because the law in many countries asks for a way to opt out, and mailbox providers do too." },
      ],
    },
    {
      id: "use-an-api",
      title: "Send through an email API",
      blocks: [
        { p: "With an API, your script sends a web request and the service builds and delivers the email. This example calls the AgentSendly API, and other services follow a similar pattern with their own address and field names. Install the one package it needs with `python -m pip install requests`." },
        {
          name: "send_with_api.py",
          code: `import os
import time

import requests

URL = "https://agentsendly.com/api/v1/emails/send"


def send_receipt(order, to, total, tries=4):
    problem = "no answer"
    for attempt in range(1, tries + 1):
        try:
            answer = requests.post(
                URL,
                headers={"Authorization": f"Bearer {os.environ['AGENTSENDLY_KEY']}"},
                json={
                    "email": "order-receipt",
                    "to": to,
                    "data": {"order": order, "total": total},
                    "idempotency_key": f"receipt-{order}",
                },
                timeout=15,
            )
        except (requests.ConnectionError, requests.Timeout):
            pass  # we can't tell if it arrived, so ask again
        else:
            if answer.ok:
                return answer.json()["id"]
            problem = answer.text
            if answer.status_code < 500 and answer.status_code not in (409, 429):
                break  # the request itself was refused
        if attempt < tries:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"Order {order}: {problem}")`,
        },
        { p: "Here `order-receipt` is the ID of an email designed in the service, and `data` fills in its placeholders. The wording can then change without touching your script." },
        { p: "The script tries again after a lost connection, a server error, or a 409 or 429, which ask you to wait. The `idempotency_key` is what makes that safe. If the first request worked and only the answer was lost, the repeated one is recognized and no second receipt goes out. You can read more about choosing these in our guide to [idempotency keys](/blog/idempotency-key)." },
      ],
    },
    {
      id: "fix-errors",
      title: "Errors you may see and how to fix them",
      blocks: [
        {
          table: {
            head: ["Error", "What it means", "What to try"],
            rows: [
              ["`SMTPAuthenticationError`", "The username or password was refused", "Copy both again. For Gmail, use an app password"],
              ["`TimeoutError`", "No answer from the server", "Check the host and port. Some hosting companies block SMTP ports"],
              ["`SSLCertVerificationError`", "The certificate doesn’t match the host name", "Use the exact host from your service, and leave the check switched on"],
              ["`SSLError` with “wrong version number”", "`SMTP_SSL` was used on port 587", "Use port 465, or the `starttls` version"],
              ["`SMTPSenderRefused` or `SMTPDataError`", "Often a From address you may not use", "Verify the domain with your service and send from it"],
              ["`SMTPServerDisconnected`", "The server closed the connection", "Connect again, and check whether you’ve reached a sending limit"],
              ["`KeyError` naming `SMTP_HOST`", "The environment variable isn’t set", "Set it in the same terminal window or service that runs the script"],
            ],
          },
        },
        { p: "When Python reports no error, the server has accepted your message, and it can still bounce or land in spam afterwards. Search for the address in your service’s log to see what happened next. If messages keep going to spam, the domain records are the first thing to check, and our guide to [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) explains how." },
        { p: "In a web app, send email from a background job, so that a slow mail server doesn’t keep a visitor waiting. For practice without sending anything, install `aiosmtpd` and run `python -m aiosmtpd -n -l localhost:8025`. It prints each message it receives in the terminal. Connect with plain `smtplib.SMTP(\"localhost\", 8025)` and skip the login, since it’s only for tests on your own computer." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Using AgentSendly from Python",
      blocks: [
        { p: "The [email API](/features/email-api) takes plain web requests, so there’s no SDK to install or keep up to date. Before you’ve added a domain, you can send to your own address, which is a good way to try the script above. A key that starts with `as_test_` checks each request and answers like a real one without emailing anyone outside your workspace, so it’s well suited to automated tests." },
        { p: "If you’d rather keep the `smtplib` version, use `smtp.agentsendly.com` on port 465, with an API key as the password and a short name of your choice as the username. Both routes show up in the same Logs. The [API guide](/docs) has the full list of fields, including attachments and scheduling." },
      ],
    },
  ],
  faq: [
    ["Can Python send email without an SMTP server?", "Python always needs something to deliver the message, which can be an SMTP server or an email API. Connecting straight to the reader’s mail server is possible in theory, but many networks block it and the message would probably be treated as spam. An account with an email service avoids both problems."],
    ["How do I send email with Python and Gmail?", "Turn on two-step verification in your Google account and create an app password. Then use `smtp.gmail.com` with port 465, your full address as the username and the app password as the password. It’s fine for personal scripts, and Gmail’s daily limits make it less suitable for customers."],
    ["Can I schedule emails with Python?", "Yes. You can run your script at set times with cron on Linux or Task Scheduler on Windows. Some email APIs also accept a sending time with the request, so your computer doesn’t need to be on at that moment."],
    ["Should I use smtplib or an email API?", "If you send a few internal messages, `smtplib` is a fine choice and has nothing to install. An API makes more sense when customers depend on the emails, because retries, templates and delivery events are easier to handle. Moving from one to the other later is a small change if sending lives in one function."],
  ],
  close: [
    "Start with `send_report.py` and send one message to yourself. Once it arrives, add the piece your project needs next, whether that’s a PDF, a list of colleagues or the API version for receipts.",
    "The code will probably stay short, and you’ll be able to reuse it in every project that has something to tell people.",
  ],
  related: ["email-service-for-python", "idempotency-key", "how-to-set-up-smtp-server"],
});
