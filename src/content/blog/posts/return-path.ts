import { guide } from "../types.ts";

export const post = guide({
  slug: "return-path",
  keyword: "return path",
  title: "What is a return path, and how to set up your own",
  description: "Learn what the return path in an email does, how to find yours, and how to set up a custom one so bounces reach you and SPF matches your domain.",
  intro: [
    "The return path is the address where an email goes when it can’t be delivered. Readers almost never see it, but mailbox providers look at it on every message, because it’s the address that SPF checks.",
    "Many email services use an address on their own domain unless you change it. Your email still works that way, yet setting up a custom return path makes SPF count for your domain and keeps every visible part of the message under your name. This guide shows you how to find yours, add the records and confirm the result.",
  ],
  sections: [
    {
      id: "two-senders",
      title: "Why an email has two sender addresses",
      blocks: [
        { p: "Paper mail is a helpful comparison. A letter has your name at the top of the page, and the envelope around it has a return address for the post office. The two can differ. Someone who works from home may write as the company and still have undelivered letters sent to a separate office." },
        { p: "Email works the same way. The **From address** is part of the letter, and it’s what people see. The **return path** belongs to the envelope, and mail servers use it among themselves. You may also meet it under the names envelope sender, MAIL FROM, bounce address or Mail-From domain, depending on the service." },
        {
          table: {
            head: ["Address", "Who uses it", "What it’s for", "Example"],
            rows: [
              ["From", "The reader", "Shows who wrote the email", "orders@tidewaterbooks.example"],
              ["Reply-To", "The reader’s mail app", "Says where answers should go", "help@tidewaterbooks.example"],
              ["Return-Path", "Mail servers", "Receives notices about failed delivery", "b-7731@send.tidewaterbooks.example"],
            ],
          },
        },
        { p: "These three are easily confused, and the mix-up has consequences. If a customer’s answers aren’t reaching you, the Reply-To or From address needs attention. The return path has no influence on where a person’s reply goes." },
      ],
    },
    {
      id: "why-customize",
      title: "What you gain from a custom one",
      blocks: [
        { p: "The main reason is a check called alignment. DMARC, the record that protects your domain from being forged, asks whether the domain confirmed by SPF or DKIM matches the one in your From address. SPF looks at the return path. When that’s on your service’s domain, SPF can pass and still not count toward DMARC." },
        {
          table: {
            head: ["Return path", "From", "SPF alignment, relaxed", "SPF alignment, strict"],
            rows: [
              ["bounces@mailservice.example", "orders@example.com", "No match", "No match"],
              ["bounces@send.example.com", "orders@example.com", "Match", "No match"],
              ["bounces@example.com", "orders@example.com", "Match", "Match"],
            ],
          },
        },
        { p: "Relaxed is the default, so a subdomain such as `send.example.com` is fine for nearly everyone. Strict applies only if your DMARC record contains `aspf=s`." },
        { p: "DMARC needs one of the two to match, so a correct DKIM signature is enough to pass. Having both gives you a reserve. If a DKIM key is entered wrongly one day, or a mailing list changes the message and breaks the signature, SPF may still carry the email through." },
        { p: "There’s a smaller benefit for readers as well. Some mail apps add a note such as “via mailservice.example” beside your name when the technical domains don’t match, and a full setup under your own domain helps remove it." },
      ],
    },
    {
      id: "find-yours",
      title: "How to find the return path of your emails",
      blocks: [
        { p: "Send yourself a message through the service you want to check, then view its full source. Gmail calls this “Show original”, and in Apple Mail you’ll find it in the View menu, under Message, as “All Headers” or “Raw Source”. Outlook shows the headers in the message’s properties or under its “View message source” option, depending on the version." },
        { p: "Search for “Return-Path”. It’s usually near the top:" },
        { name: "An email with the service’s own return path", code: "Return-Path: <bounce+a81f@mailservice.example>\nReceived-SPF: pass (domain of bounce+a81f@mailservice.example designates 192.0.2.25 as permitted sender)\nFrom: Tidewater Books <orders@tidewaterbooks.example>" },
        { p: "In this example SPF passed for `mailservice.example`, so it says nothing about the bookshop. After a custom setup, the first line would end in the shop’s own domain. The odd-looking letters before the @ sign are normal. Services put a code there so they can tell which message a bounce belongs to." },
        { p: "You can’t set this header by typing it into your email. The receiving server writes it, using the address it was given on the envelope, and anything you add under that name will be ignored or removed." },
      ],
    },
    {
      id: "set-it-up",
      title: "Set up a custom return path with an email service",
      blocks: [
        { p: "Your service decides how the records look, so begin in its domain settings. The option may be called custom return path, custom MAIL FROM or bounce domain. Some services include it in the normal domain setup, and in that case you may already have one." },
        {
          steps: [
            "**Choose a subdomain that nothing else uses.** `send`, `bounce` or `rp` are common choices. Your main domain isn’t suitable, because the setup often needs an MX record, and that would interfere with your normal mailboxes.",
            "**Enter it in your email service** and let it show you the records.",
            "**Add those records at your DNS host**, the company where you manage your domain. You’ll meet one of the two patterns below.",
            "**Wait until the service reports them as verified.** Until then, it’ll normally continue with its own address, so your email isn’t interrupted.",
          ],
        },
        { p: "In the first pattern, a single CNAME record hands the subdomain over to the service. It then takes care of SPF and incoming bounces by itself:" },
        { name: "Pattern 1: one CNAME record", code: "Type:   CNAME\nName:   bounce\nValue:  returns.mailservice.example" },
        { p: "In the second, you add two records. The MX record tells other servers where to deliver bounces, and the TXT record is the SPF entry for this name:" },
        { name: "Pattern 2: an MX and a TXT record", code: "Type:      MX\nName:      send\nPriority:  10\nValue:     feedback.mailservice.example\n\nType:      TXT\nName:      send\nValue:     v=spf1 include:mailservice.example ~all" },
        { p: "The names here are short because most DNS hosts add your domain for you, which turns `send` into `send.example.com`. Use the values from your own service, since these are placeholders. Don’t combine the two patterns at one name, because a CNAME must be the only record there." },
        { p: "This SPF record is separate from the one on your main domain. Each name can have one of its own, so you don’t need to merge them, and the limit of ten DNS lookups is counted for each separately." },
      ],
    },
    {
      id: "own-server",
      title: "Set the return path when you send over SMTP yourself",
      blocks: [
        { p: "If your code talks to your own mail server, you choose the envelope address when you send. Many libraries copy it from the From header unless you say otherwise. This Python example sets it separately, using only the standard library:" },
        {
          name: "send.py", code: `import os
import smtplib
import ssl
from email.message import EmailMessage

msg = EmailMessage()
msg["From"] = "Tidewater Books <orders@example.com>"
msg["To"] = os.environ["TEST_ADDRESS"]
msg["Subject"] = "Return path test"
msg.set_content("Open the source of this email and look for Return-Path.")

with smtplib.SMTP_SSL(os.environ["SMTP_HOST"], 465, context=ssl.create_default_context()) as server:
    server.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
    server.send_message(msg, from_addr="bounces@send.example.com")`,
        },
        { p: "The `from_addr` value goes on the envelope, while the From header stays as your readers know it. Use a real mailbox on a name that has both an MX and an SPF record. If you go through a commercial email service, it’ll often replace this value with its own so it can process bounces, or refuse an address it doesn’t know." },
        { p: "Running your own server also means that you must read the bounces. Failure notices will arrive in that mailbox as ordinary emails, and someone or something has to mark those addresses in your database. It’s a good deal of work to do well, which is why many teams leave this part to a service." },
      ],
    },
    {
      id: "check-and-fix",
      title: "Check the result and solve common problems",
      blocks: [
        { p: "Look up the new name first, then send a fresh email and read its source again. Use the commands that match the pattern you chose:" },
        { name: "Look up the return path records", code: "# Pattern 1\ndig +short CNAME bounce.example.com\n\n# Pattern 2\ndig +short MX send.example.com\ndig +short TXT send.example.com" },
        {
          table: {
            head: ["What you notice", "The probable reason", "The remedy"],
            rows: [
              ["The old return path still appears", "The new one isn’t verified or switched on", "Check its status in the service’s domain settings"],
              ["The lookup finds nothing", "The name was saved with the domain twice", "Enter only the short name, such as send"],
              ["SPF passes and DMARC doesn’t use it", "Strict alignment, or a different main domain", "Remove aspf=s, or use a subdomain of your From domain"],
              ["Your DNS host refuses the CNAME", "Another record exists at that name", "Choose a different, unused name"],
              ["Your team’s mailboxes stopped receiving", "The MX record was saved on the main domain", "Restore the old MX records straight away, then add the new one to the subdomain"],
            ],
          },
        },
        { p: "The last row is rare, but it’s the one that causes real trouble. Before you save an MX record, look once more at the name field and confirm that it contains the subdomain." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Return paths and bounces in AgentSendly",
      blocks: [
        { p: "In AgentSendly, you add your domain and copy the DNS records it lists, including those for SPF and DKIM. It checks them and tells you which one needs correcting, and the [deliverability page](/features/deliverability) describes the daily checks that follow." },
        { p: "You don’t have to read bounce messages yourself. An address that fails for good is blocked, the reason appears beside the email in Logs, and your app can hear about it through [webhooks](/features/webhooks). If you’d like to know which failures matter, the guide to [hard and soft bounces](/blog/hard-bounce-vs-soft-bounce) explains the codes." },
      ],
    },
  ],
  faq: [
    ["Is the return path the same as Reply-To?", "No. Reply-To is where a person’s answer goes when they press Reply, and the return path is where servers send delivery failures. You can set them to different addresses, and most professional senders do."],
    ["Do I need a custom return path to pass DMARC?", "It isn’t strictly necessary if DKIM is set up for your own domain, because one match is enough. It’s still recommended, since it gives you a second way to pass. Bulk senders need SPF and DKIM in place in any case."],
    ["Can the return path be an address that doesn’t exist?", "It’s a bad idea. You’d lose the notices that tell you an address is dead, and some receiving servers check that the domain can accept email before they take a message. Use a name with working records and a mailbox or service behind it."],
    ["Why does my return path have random characters in it?", "Your email service creates a different address for each message, a technique known as VERP. When a bounce comes back, the code tells the service exactly which email failed. It’s a sign that bounces are being handled automatically."],
  ],
  close: [
    "Take one email from each service you use and look at its Return-Path line. Any that ends in someone else’s domain is a candidate for the setup above, and the one that sends the most email is a good place to start.",
    "It’s a small part of your email that hardly anyone will notice, and it’ll go on doing its job reliably in the background.",
  ],
  related: ["how-to-set-up-spf-dkim-and-dmarc", "hard-bounce-vs-soft-bounce", "email-subdomain"],
});
