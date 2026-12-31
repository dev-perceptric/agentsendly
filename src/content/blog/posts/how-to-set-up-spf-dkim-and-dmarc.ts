import { guide } from "../types.ts";

export const post = guide({
  slug: "how-to-set-up-spf-dkim-and-dmarc",
  keyword: "how to set up spf dkim and dmarc",
  title: "How to set up SPF, DKIM and DMARC, step by step",
  description: "Learn how to set up SPF, DKIM and DMARC with records you can adapt, checks for each step, and a safe path from watching to full protection.",
  intro: [
    "SPF, DKIM and DMARC are three short text records on your domain that prove your email is really yours. With them in place, providers have a solid reason to trust your messages, and it becomes much harder for a scammer to write to your customers in your name.",
    "You don’t need a technical background to add them. This guide explains where DNS records live, shows you what each one should look like, and takes you through them in a safe order. The editing itself often takes less than an hour, with some waiting afterward while the changes spread.",
  ],
  sections: [
    {
      id: "what-each-does",
      title: "What each record does",
      blocks: [
        { p: "It helps to imagine a letter arriving at an office building. SPF is the guest list at the door, DKIM is an unbroken seal on the envelope, and DMARC is the instruction that tells the receptionist what to do when the list or the seal doesn’t match the name on the letter." },
        {
          table: {
            head: ["Record", "The question it answers", "Where it goes", "Who gives you the value"],
            rows: [
              ["SPF", "Is this server allowed to send for the domain?", "A TXT record on the sending domain", "You combine it from your services’ instructions"],
              ["DKIM", "Is the message signed and unchanged?", "A TXT or CNAME record under _domainkey", "Each email service creates its own"],
              ["DMARC", "Does it match the From address, and what if it doesn’t?", "A TXT record at _dmarc", "You write it yourself"],
            ],
          },
        },
        { p: "Large senders need all three. Gmail and Yahoo both ask for them from anyone who sends in bulk, and [Gmail’s guidelines](https://support.google.com/a/answer/81126) also ask that the From domain matches the one confirmed by SPF or DKIM. A small business benefits just as much, because one forged invoice in your name can cost a customer real money." },
      ],
    },
    {
      id: "prepare",
      title: "Before you start: find your DNS and your senders",
      blocks: [
        { p: "DNS records are kept by the company that runs your domain’s name servers. That may be the shop where you bought the domain, your website host, or a service such as Cloudflare. If you aren’t sure, this command shows the name servers, and their names usually reveal the company:" },
        { name: "Find out who hosts your DNS", code: "# Mac or Linux\ndig +short NS example.com\n\n# Windows\nnslookup -type=NS example.com" },
        { p: "Next, list everything that sends email with your domain in the From address. People tend to remember their mailbox and newsletter, then forget the online shop, the booking system, the accounting software or the contact form on the website. Search your own inbox for messages from your domain to find others." },
        { p: "Finally, take a screenshot or an export of your current records. If something goes wrong, you can put everything back as it was." },
      ],
    },
    {
      id: "spf",
      title: "Step 1: set up SPF",
      blocks: [
        { p: "An SPF record is one line of text that names the servers allowed to send for you. Here’s one for a company whose mailboxes are on Google Workspace and whose newsletter goes through a second service:" },
        { name: "SPF record", code: "Type:   TXT\nName:   @   (this stands for example.com itself)\nValue:  v=spf1 include:_spf.google.com include:mailservice.example ~all" },
        {
          list: [
            "`v=spf1` says that this is an SPF record.",
            "`include:` adds the servers of another company. For Microsoft 365 the value is `include:spf.protection.outlook.com`, and any other service gives you its own.",
            "`~all` says that every other server is probably not yours. It’s a good choice for most domains, because DMARC makes the final decision. The stricter `-all` can cause some receivers to refuse a message before they look at DKIM.",
          ],
        },
        { p: "**Keep one SPF record per name.** If you already have a record and add a second, both become invalid. This is the most common mistake with SPF, and it happens because each service’s instructions are written as if it were your only one. Open the existing record and add the new `include:` before `~all`." },
        { p: "**Stay within ten lookups.** The [SPF standard](https://www.rfc-editor.org/rfc/rfc7208) allows at most 10 DNS lookups while the record is being read, and each `include:` uses at least one. Services can contain further includes of their own. If you go over, SPF fails with a permanent error, so remove services you no longer use." },
        { p: "You may find that your email service doesn’t ask for an SPF record on your main domain. Many use a separate name, such as `send.example.com`, for returned mail, and SPF is checked there. Follow the service’s own list in that case. The guide to the [return path](/blog/return-path) explains why this works." },
      ],
    },
    {
      id: "dkim",
      title: "Step 2: set up DKIM",
      blocks: [
        { p: "DKIM uses a pair of keys. Your email service keeps the private one and signs each message with it, and you publish the public one in your DNS so that anyone can check the signature. Every service that sends for you has its own pair, so you’ll usually add several of these records." },
        {
          steps: [
            "**Open the domain or authentication settings** in your email service and add your domain. In Google Workspace, you’ll find DKIM in the Admin console, in the Gmail settings under “Authenticate email”.",
            "**Choose a 2048-bit key** if you’re offered a choice. Gmail accepts 1024 bits as a minimum and recommends 2048.",
            "**Copy the record into your DNS.** The name contains a label called the selector, which lets several keys exist side by side. In `google._domainkey`, the selector is `google`.",
            "**Return to the service and turn signing on.** Some, including Google Workspace, wait for you to press a button after the record is visible.",
          ],
        },
        { name: "The two forms a DKIM record can take", code: "Type:   TXT\nName:   google._domainkey\nValue:  v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A...\n\nType:   CNAME\nName:   s1._domainkey\nValue:  s1.domainkey.mailservice.example" },
        { p: "With the CNAME form, your record points to a key that the service hosts, so it can replace the key later without your help. With the TXT form, copy the full value and check that nothing is cut off at the end. A 2048-bit key is longer than the 255 characters a single piece of a TXT record can hold. Most DNS hosts split it for you, and those that don’t will usually show an error." },
      ],
    },
    {
      id: "dmarc",
      title: "Step 3: add DMARC and start watching",
      blocks: [
        { p: "Wait about 48 hours after SPF and DKIM are working, as [Google advises](https://knowledge.workspace.google.com/admin/security/set-up-dmarc), and then add this record. Create the mailbox in it first, because reports will be sent there:" },
        { name: "A first DMARC record", code: "Type:   TXT\nName:   _dmarc\nValue:  v=DMARC1; p=none; rua=mailto:dmarc@example.com" },
        { p: "`p=none` asks providers to deliver email as usual and send you reports. Nothing changes for your readers, so it’s a safe place to begin. It’s enough to meet the bulk sender rules, although it doesn’t stop anyone from forging your address yet." },
        { p: "DMARC passes when SPF **or** DKIM passes and the domain it confirmed matches your From address. That match is called alignment. By default it’s relaxed, which means that `mail.example.com` and `example.com` count as the same. A newsletter tool that signs with its own domain passes DKIM and still fails DMARC, and the remedy is to set up your own domain in that tool." },
      ],
    },
    {
      id: "check",
      title: "Step 4: check your work",
      blocks: [
        { p: "Look up each record from your own computer. The answer should match what you entered, and SPF should appear once:" },
        { name: "Look up all three records", code: "dig +short TXT example.com\ndig +short TXT google._domainkey.example.com\ndig +short TXT _dmarc.example.com" },
        { p: "Then send a message to a Gmail address from every service on your list. Open it, choose “Show original” and read the three results. Doing this for each service matters, because one of them can pass while another fails." },
        {
          table: {
            head: ["Result", "What it usually means", "What to do"],
            rows: [
              ["SPF: PERMERROR", "Two SPF records, too many lookups or a typing error", "Merge or shorten the record"],
              ["SPF: SOFTFAIL", "The server isn’t covered by your record", "Add that service’s include"],
              ["DKIM: FAIL", "The key is incomplete, or something changed the message", "Paste the key again and compare the last characters"],
              ["DKIM is missing", "The service isn’t signing yet", "Turn on signing for your domain in its settings"],
              ["DMARC: FAIL with the others passing", "The confirmed domain isn’t yours", "Set up your own domain in that service"],
            ],
          },
        },
      ],
    },
    {
      id: "tighten",
      title: "Step 5: move from watching to protecting",
      blocks: [
        { p: "Reports arrive as compressed XML files, normally once a day from each large provider. They list the servers that sent email with your domain, along with the results. They’re tiring to read by hand, and one of the [DMARC checker tools](/blog/dmarc-checker-tools) can turn them into a table." },
        {
          steps: [
            "**Stay on p=none for two to four weeks.** Look for your own services among the failures, and correct each of them. Include a month end if your invoices go out then.",
            "**Change to p=quarantine.** Email that fails DMARC now goes to spam. Watch the reports for two more weeks, and ask your team to mention anything that goes missing.",
            "**Change to p=reject** when only strangers are failing. Forged messages are then refused outright by the providers that follow your policy.",
          ],
        },
        { p: "Some honest email may fail along the way, mainly when it’s forwarded or sent through a mailing list. DKIM usually survives plain forwarding while SPF doesn’t, which is a good reason to have both. If something important stops arriving, you can return to `p=none` while you look into it." },
        { p: "Remember any domains you own that never send email, since they can be forged too. For those you can publish `v=spf1 -all` as SPF and `v=DMARC1; p=reject;` as DMARC on the first day." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Setting up your domain in AgentSendly",
      blocks: [
        { p: "When you add a domain, AgentSendly gives you its DKIM, SPF and DMARC records to copy, then checks each one and tells you what to correct. DNS is often ready within minutes, and the checks continue if you close the page. All of them need to be in place before you send a campaign." },
        { p: "Verified domains are looked at again every day, and you get an email if a record disappears, for instance after a website move. The [deliverability page](/features/deliverability) shows how the records are presented. Your other services still need their own DKIM keys, so keep the list you made at the beginning." },
      ],
    },
  ],
  faq: [
    ["Do I need all three, or is one enough?", "Gmail asks every sender for at least SPF or DKIM, and bulk senders need all three. Even with low volume, the full set is worth having, because DMARC is the only one that checks the address your readers see. DKIM is the most helpful single record if you have to begin with one."],
    ["Can adding these records break my email?", "SPF and DMARC with p=none are low risk when you copy them carefully and keep one SPF record. The real risk comes from changing MX records by accident, or from moving to p=reject before every service passes. Taking a copy of your settings first makes any mistake easy to reverse."],
    ["How long do the records take to work?", "Many are visible within a few minutes. Some DNS hosts and providers keep old answers for longer, so allow up to 48 hours before you decide that something is wrong. Changing a record repeatedly while you wait tends to make things harder to follow."],
    ["Will this guarantee that my email reaches the inbox?", "No, it proves your identity, and providers still judge how people respond to you. Without it, though, good email can be filtered or refused. Think of the records as the condition for being judged fairly."],
  ],
  close: [
    "Your first task can be the list of services that send with your domain. With that in hand, you can work through SPF and DKIM one service at a time, and add DMARC once they pass.",
    "It’s careful work that you mostly do once, and it protects your customers as well as your name for as long as you keep the domain.",
  ],
  related: ["return-path", "dmarc-checker-tools", "bimi-record"],
});
