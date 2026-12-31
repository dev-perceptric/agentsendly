import { guide } from "../types.ts";

export const post = guide({
  slug: "email-subdomain",
  keyword: "email subdomain",
  title: "How to set up an email subdomain for sending",
  description: "Choose a name for your email subdomain, add its DNS records step by step, handle replies properly and check that everything works before you send.",
  intro: [
    "An email subdomain is a name placed in front of your main domain and used for sending, such as `news.example.com`. It gives one kind of email its own identity and its own reputation, while readers can still see that it belongs to you.",
    "Setting one up takes a handful of DNS records and no changes to your website. This guide helps you decide whether you need one, choose a name you’ll be happy with for years, and add the records even if you’ve never opened your DNS settings before.",
  ],
  sections: [
    {
      id: "why-use-one",
      title: "What a subdomain does for your email",
      blocks: [
        { p: "Mailbox providers keep a record of how people respond to email from each domain. When all your email comes from `example.com`, everything shares that record: your team’s daily messages, your receipts and your newsletter. If a promotion attracts complaints, the invoice your colleague sends that afternoon may be affected as well." },
        { p: "With a subdomain, the newsletter builds up a history that’s mostly its own. The separation has limits, because providers can see that `news.example.com` and `example.com` belong together, and serious abuse on one can still affect the other. Think of it as a way to contain ordinary problems and to see clearly which kind of email is causing them." },
        { p: "There’s a practical benefit too. The DNS records for your sending service sit under their own name, so there’s less risk of disturbing the ones your office mail depends on." },
      ],
    },
    {
      id: "do-you-need-one",
      title: "Decide how many you need",
      blocks: [
        { p: "Every subdomain needs its own records and enough regular email to earn a reputation. It’s better to have one that’s used every day than five that are used now and then." },
        {
          table: {
            head: ["Your situation", "A sensible setup"],
            rows: [
              ["A few hundred emails a month, all of them receipts or replies", "Your main domain is fine for now"],
              ["An app that sends receipts and codes, with no newsletter", "One subdomain for the app, such as mail.example.com"],
              ["An app and a regular newsletter", "Two subdomains, one for each"],
              ["Cold outreach to people who don’t know you", "Keep it well away from both, and check the law in their country first"],
              ["An agency sending for several clients", "One subdomain on each client’s own domain"],
            ],
          },
        },
        { p: "Some senders register a second domain, such as `example-news.com`, for the same purpose. This tends to work against you. Readers can’t tell it from a fake, and it starts without any link to the name they already trust." },
      ],
    },
    {
      id: "choose-a-name",
      title: "Choose a name that makes sense to readers",
      blocks: [
        { p: "The subdomain appears in the From address, so people will read it. Short, ordinary words work best, and it helps if the name says what kind of email it carries." },
        {
          list: [
            "**For newsletters and offers:** `news`, `updates` or `hello`, as in `mira@news.example.com`.",
            "**For receipts, codes and alerts:** `mail`, `notify` or `account`, as in `receipts@mail.example.com`.",
            "**Names to avoid:** anything that looks generated, such as `em4471`, and words like `secure-login` that remind people of scams.",
            "**Names already taken:** check that your website or another service isn’t using it. A name with a CNAME record can’t hold other records beside it.",
          ],
        },
        { p: "Try to settle the name before you begin, because reputation belongs to it. If you change from `news` to `updates` next year, you’ll need to build trust from the beginning again." },
      ],
    },
    {
      id: "add-the-records",
      title: "Add the DNS records step by step",
      blocks: [
        { p: "DNS is the public address book for your domain. You edit it at the company that manages it, which is often where you bought the domain, or a host such as Cloudflare. You don’t have to create the subdomain first. It comes into being when you add a record with its name." },
        {
          steps: [
            "**Add the subdomain to your email service.** Enter the full name, such as `news.example.com`, where it asks for a sending domain. The service then shows you a list of records to copy.",
            "**Open your DNS settings.** Sign in to your domain host and look for a page called DNS, DNS records or Zone editor. If you’re unsure who hosts your DNS, the person who set up your website will usually know.",
            "**Copy each record exactly.** Choose the same type, then paste the name and the value. Use the copy buttons if there are any, since a DKIM key is far too long to type.",
            "**Check how your host treats names.** Most add your main domain to the end by themselves. In that case you enter `s1._domainkey.news` in the name field, because the full address would become `s1._domainkey.news.example.com.example.com`.",
            "**Leave the other records alone.** In particular, don’t change the MX records on `example.com` itself. They deliver your team’s email.",
            "**Save, wait and verify.** New records often appear within minutes, though it can take a day or two. Then press the verify button in your email service.",
          ],
        },
        { p: "Here’s what a finished set can look like for a made-up bakery. The values come from your own email service, so treat these as an illustration of the pattern:" },
        { name: "Example records for news.example.com", code: "TYPE   NAME                                VALUE\nTXT    s1._domainkey.news.example.com      v=DKIM1; k=rsa; p=MIIBIjANBgkq...\nMX     bounce.news.example.com             10 feedback.mailservice.example\nTXT    bounce.news.example.com             v=spf1 include:mailservice.example ~all\nTXT    _dmarc.example.com                  v=DMARC1; p=none; rua=mailto:dmarc@example.com" },
        { p: "The first line is the DKIM key that checks your signature. The next two belong to the return path, the hidden address that receives bounces. The last is the DMARC policy, and it sits on the main domain." },
        { p: "If you use Cloudflare and a record is a CNAME for email, set it to “DNS only”. The proxied setting is meant for websites, and it hides the value that mailbox providers need to read." },
      ],
    },
    {
      id: "spf-and-dmarc",
      title: "How SPF and DMARC apply to a subdomain",
      blocks: [
        { p: "These two behave differently, and it’s easy to mix them up. **SPF isn’t inherited.** A record on `example.com` says nothing about `news.example.com`, so any name used as a return path needs an SPF record of its own. That also means a new subdomain doesn’t add to the ten DNS lookups allowed for your main domain’s record." },
        { p: "**DMARC is inherited.** If `_dmarc.news.example.com` doesn’t exist, providers use the record on `_dmarc.example.com`. The optional `sp` tag in that record sets a separate policy for subdomains. In this example the main domain is protected strictly while the subdomains are still being watched:" },
        { name: "A DMARC record with its own rule for subdomains", code: "v=DMARC1; p=quarantine; sp=none; rua=mailto:dmarc@example.com" },
        { p: "Look at your main record before your first send. If it already says `p=reject`, a subdomain with a mistake in its records will have its email refused from the first day. You could publish a separate record at `_dmarc.news.example.com` with `p=none` during setup, and remove it once the reports look right." },
      ],
    },
    {
      id: "replies",
      title: "Make sure replies have somewhere to go",
      blocks: [
        { p: "This is the step people most often miss. A sending subdomain can send email without being able to receive any. If a reader answers `mira@news.example.com` and the name has no MX record, their message will usually bounce, and you may never learn that they wrote." },
        { p: "The easiest solution is a Reply-To header, which tells mail apps where answers should go. You can point it at a mailbox you already read:" },
        { name: "Two headers that work together", code: "From: Mira at Fold Bakery <mira@news.example.com>\nReply-To: hello@example.com" },
        { p: "Your other choice is to receive email on the subdomain by adding MX records from a mail host. That’s worthwhile if you want the address itself to work when someone types it by hand. Whichever you choose, send a reply yourself from an outside address to confirm that it arrives." },
      ],
    },
    {
      id: "test-and-start",
      title: "Test it, then start small",
      blocks: [
        { p: "You can look up any record from the command line. On a Mac or Linux computer, open Terminal and use `dig`. On Windows, `nslookup` does the same job:" },
        { name: "Look up a DKIM record", code: "# Mac or Linux\ndig +short TXT s1._domainkey.news.example.com\n\n# Windows\nnslookup -type=TXT s1._domainkey.news.example.com" },
        { p: "An empty answer means the record isn’t visible yet, or it was saved under a different name. Check for a doubled domain at the end of the name, since that’s the most common slip. Once the records are found, send a message to a Gmail address and look at “Show original”, where SPF, DKIM and DMARC should all say PASS." },
        { p: "A new subdomain has no sending history, so give it a gentle beginning. Move your most engaged readers first and add the rest over a few weeks, as the guide to [warming up a domain](/blog/ip-warming) describes. It also helps to tell subscribers in advance that your address is changing, because some will have filters or saved contacts for the old one." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Adding a subdomain in AgentSendly",
      blocks: [
        { p: "In AgentSendly you can add up to 20 sending domains to a workspace, and a subdomain counts as one. It lists the records to copy, checks each of them and points out what needs correcting, so you can close the page and come back later. Verified domains are checked again daily, as the [deliverability page](/features/deliverability) explains." },
        { p: "For an app, you can also make an API key that sends only from one domain. A key for `mail.example.com` then can’t send from your newsletter’s subdomain by mistake. Answers to your emails can go to a reply address you choose, or to the shared [Inbox](/features/inbox)." },
      ],
    },
  ],
  faq: [
    ["Does an email subdomain need a website?", "No. A subdomain can exist only for email, and nothing will show if someone types it into a browser. Some senders forward it to their main site as a courtesy to curious readers. If you’d like that, check that the website record doesn’t clash with the email ones."],
    ["Will a subdomain start with my main domain’s reputation?", "Partly at most. Providers can see the connection, and a well-regarded main domain is a good sign, but the subdomain still has to earn its own record. Plan for a gradual start whatever your main domain’s history is."],
    ["Can I use the same subdomain with two email services?", "Often yes, because each service can have its own DKIM selector and its own return path name. Conflicts appear when both ask for a different record at exactly the same name. Separate subdomains are easier to look after if that happens."],
    ["Should my team’s everyday email move to a subdomain?", "It’s usually best left on the main domain. Personal messages between people tend to have a very good reputation, and customers expect to see your normal address. Move the automated and bulk email, and leave the rest as it is."],
  ],
  close: [
    "A good next step is to write down every tool that sends email with your domain, then mark each one as app email or newsletter. That short list shows you how many subdomains you need, and it often turns up a tool that everyone had forgotten.",
    "Once the records are in place they need very little attention, and each kind of email can build its good name in its own time.",
  ],
  related: ["how-to-set-up-spf-dkim-and-dmarc", "transactional-vs-marketing-email", "return-path"],
});
