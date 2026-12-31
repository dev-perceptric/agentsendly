import { guide } from "../types.ts";

export const post = guide({
  slug: "bimi-record",
  keyword: "bimi record",
  title: "How to set up a BIMI record and show your logo in email",
  description: "Set up a BIMI record from start to finish: the DMARC policy it needs, preparing the logo file, choosing a certificate, and checking that it all works.",
  intro: [
    "A BIMI record is a line in your DNS that tells mail apps where to find your logo, so they can show it beside your emails. The name stands for Brand Indicators for Message Identification. For readers, it’s a quick visual sign that a message comes from a company they know.",
    "The record itself takes five minutes. The preparation takes longer, because your domain must be well protected first and Gmail also wants a certificate for the logo. This guide takes you through each part in order and helps you judge whether the cost makes sense for you.",
  ],
  sections: [
    {
      id: "is-it-worth-it",
      title: "Decide whether BIMI is worth it for you",
      blocks: [
        { p: "BIMI shows a logo, and that’s all it does directly. It doesn’t move your email from spam to the inbox, although the security work it requires is good for any sender. The benefit grows with the number of people who see your name in their inbox every week, and with how often criminals try to imitate you." },
        {
          table: {
            head: ["Your situation", "Our suggestion"],
            rows: [
              ["A bank, shop or app with a registered logo and many customers", "A strong candidate, with a VMC"],
              ["An established business whose logo isn’t a registered trademark", "Look into a CMC"],
              ["A young company still changing its logo", "Do the DMARC work now and leave the certificate for later"],
              ["A small sender with no budget for a certificate", "Publish the record without one, knowing that Gmail won’t show the logo"],
            ],
          },
        },
        { p: "The certificate is a yearly expense, and prices differ between issuers, so ask for a quote before you promise a date to anyone. Support also varies from one mail app to another. Each provider decides when to show a logo, and some also consider your reputation." },
      ],
    },
    {
      id: "dmarc-first",
      title: "Step 1: bring DMARC to enforcement",
      blocks: [
        { p: "DMARC is the record that tells providers what to do with email that fails the identity checks. BIMI works only when that policy is strict, because a logo beside a forged message would do more harm than good. Your record needs `p=quarantine` or `p=reject`, applied to all of your email." },
        {
          table: {
            head: ["DMARC record", "Ready for BIMI?", "Why"],
            rows: [
              ["v=DMARC1; p=none; rua=mailto:dmarc@example.com", "No", "It only watches"],
              ["v=DMARC1; p=quarantine; pct=50; rua=mailto:dmarc@example.com", "No", "It covers half of the failing email"],
              ["v=DMARC1; p=reject; sp=none; rua=mailto:dmarc@example.com", "No", "Subdomains are left open"],
              ["v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com", "Yes", "Strict, and it covers everything by default"],
              ["v=DMARC1; p=reject; rua=mailto:dmarc@example.com", "Yes", "The strictest choice"],
            ],
          },
        },
        { p: "If `pct` is missing, it counts as 100, and if `sp` is missing, subdomains follow the main policy. You can leave both out." },
        { p: "Please don’t change `p=none` to `p=reject` in one afternoon for the sake of a logo. If your invoicing tool isn’t set up correctly, its email would be refused from that moment. Read your reports for a few weeks, correct every service that fails, and then move up. The guide to [SPF, DKIM and DMARC](/blog/how-to-set-up-spf-dkim-and-dmarc) describes that path." },
      ],
    },
    {
      id: "prepare-logo",
      title: "Step 2: prepare the logo file",
      blocks: [
        { p: "BIMI accepts one format, a restricted kind of SVG called **SVG Tiny Portable/Secure**, or Tiny PS. An SVG describes a drawing in text, so it stays sharp at every size. The restricted kind leaves out anything that could be misused, such as scripts." },
        { p: "Here’s a small complete file for an imaginary coffee roaster. You can save it as `logo.svg` and open it in a browser to see how the parts fit together:" },
        { name: "logo.svg", code: `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" version="1.2" baseProfile="tiny-ps"
     width="96" height="96" viewBox="0 0 96 96">
  <title>Fernhill Coffee</title>
  <rect width="96" height="96" fill="#1f5c4a"/>
  <circle cx="48" cy="48" r="26" fill="#f6efe2"/>
  <path d="M48 28 C38 40 38 56 48 68 C58 56 58 40 48 28 Z" fill="#1f5c4a"/>
</svg>` },
        { p: "Design programs rarely export this format directly, so plan on a few edits. Use this list to check your own file, or pass it to your designer:" },
        {
          list: [
            "The first tag has `version=\"1.2\"` and `baseProfile=\"tiny-ps\"`.",
            "The image is square, with the logo in the center and some space around it, because many apps crop it to a circle.",
            "The background is a solid color. A transparent one can look wrong in dark mode.",
            "Width and height are given in pixels and are at least 96.",
            "There’s a `<title>` with your company’s name.",
            "The file is 32 KB or smaller, with no scripts, animation, links to other files or embedded photos.",
          ],
        },
        { p: "Choose the symbol from your logo if the full version contains words. At the size of a thumbnail, a company name of 12 letters becomes unreadable." },
      ],
    },
    {
      id: "certificate",
      title: "Step 3: choose a certificate",
      blocks: [
        { p: "A mark certificate is a file from an approved issuer that confirms the logo belongs to you. Gmail shows logos only when there is one. There are two kinds, and the main difference is whether your logo is a registered trademark:" },
        {
          table: {
            head: ["", "VMC (Verified Mark Certificate)", "CMC (Common Mark Certificate)"],
            rows: [
              ["For", "Logos registered as a trademark", "Logos without a registration"],
              ["What the issuer checks", "Your company and the trademark record", "Your company and evidence that the logo has been in use"],
              ["In Gmail", "The logo and a checkmark", "The logo without the checkmark"],
              ["A good fit when", "You have the trademark, or impersonation is a real threat", "You want the logo and have no trademark"],
            ],
          },
        },
        { p: "The issuer compares your SVG with the trademark or the evidence, so the drawing has to match. Decide on the final artwork before you apply, since a later change of logo means a new certificate. Checking the company can take days or weeks, and it goes faster if the contact details in public business registers are up to date." },
        { p: "You’ll receive a `.pem` file, which is a text file that holds the certificate. Upload it exactly as you received it." },
      ],
    },
    {
      id: "publish-record",
      title: "Step 4: host the files and add the record",
      blocks: [
        { p: "Both files need a public address that starts with `https://` and opens without a sign-in. Your own website is a good place for them. Avoid addresses that change with every release of the site, because the record must keep pointing to the right spot." },
        { p: "Now open the DNS settings at the company that manages your domain, and add a new record with these values:" },
        { name: "BIMI record with a certificate", code: "Type:   TXT\nName:   default._bimi\nValue:  v=BIMI1; l=https://example.com/brand/logo.svg; a=https://example.com/brand/certificate.pem" },
        { p: "The `l` part is the logo and the `a` part is the certificate. Most DNS hosts add your domain to the name automatically, which gives `default._bimi.example.com`. If yours expects the full name, type all of it." },
        { p: "Without a certificate, leave the last value empty. Some mail apps can still show the logo, and you can add the certificate’s address later:" },
        { name: "BIMI record without a certificate", code: "v=BIMI1; l=https://example.com/brand/logo.svg; a=;" },
        { p: "One record on your main domain also covers its subdomains, unless a subdomain has a BIMI record of its own. That’s useful if you’d like a different logo for a second brand." },
      ],
    },
    {
      id: "check-it",
      title: "Step 5: check it and be patient",
      blocks: [
        { p: "Start with the parts you can confirm yourself. The first two commands show the DNS records, and the third shows whether the logo is available and which type the web server reports:" },
        { name: "Check the records and the logo", code: "dig +short TXT default._bimi.example.com\ndig +short TXT _dmarc.example.com\ncurl -I https://example.com/brand/logo.svg" },
        { p: "The answer to the last one should begin with a `200` status and include `Content-Type: image/svg+xml`. The [BIMI Group’s implementation guide](https://bimigroup.org/implementation-guide/) covers the requirements in detail, and the group also offers an inspector that reads your record and points out errors in the file." },
        { p: "After that, send a normal email to a Gmail account and open it on a phone. DNS changes can take up to 48 hours, and the logo may take a little longer to appear. If it’s still missing after a few days, work through these causes:" },
        {
          list: [
            "**DMARC isn’t strict enough**, or a separate record on the subdomain you send from says `p=none`.",
            "**The message itself fails DMARC.** Look at “Show original” for the email you sent, because the logo appears only on messages that pass.",
            "**The certificate isn’t readable.** It may have expired, or it was issued for a different domain or an earlier drawing.",
            "**A firewall blocks the files.** Protection against bots on your website can turn away the provider’s server while the address opens fine for you.",
          ],
        },
        { p: "Google keeps its own list of requirements in its [BIMI instructions](https://knowledge.workspace.google.com/admin/security/set-up-bimi), and it’s worth reading them again before you buy a certificate, as details can change." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Using BIMI with AgentSendly",
      blocks: [
        { p: "BIMI belongs to your domain, so it works alongside whichever email service you use, and you add the record at your DNS host. AgentSendly doesn’t issue certificates or host the logo file. Its part is the foundation, since it gives you the DKIM, SPF and DMARC records for your sending domain and checks them daily once they’re verified." },
        { p: "A DMARC record with `p=none` is a normal beginning for a new domain, so remember to move it up when your reports look clean. You can read about those checks on the [deliverability page](/features/deliverability)." },
      ],
    },
  ],
  faq: [
    ["Can I set up BIMI for free?", "The record and the logo file cost nothing beyond your own time. Some mail apps may show the logo on that basis, but Gmail requires a paid certificate. If Gmail is where most of your readers are, include the certificate in your budget."],
    ["Does BIMI improve deliverability?", "The logo itself gives you no better placement. The strict DMARC policy behind it helps protect your domain from being forged, and that supports your reputation over time. People may also recognize you faster, although you’d need to measure the effect on your own emails."],
    ["Is BIMI the same as my Google profile picture?", "No. A profile picture belongs to one Google account and is shown mostly inside Google’s own apps. BIMI belongs to a domain, covers every address on it, and can be used by any mail app that supports the standard."],
    ["Do I need a trademark for BIMI?", "You need one for a VMC, which also brings the checkmark in Gmail. A CMC is meant for logos that aren’t registered, and the issuer asks for other evidence that you’ve been using it. You need neither to publish the record itself."],
  ],
  close: [
    "The best place to begin is your DMARC record. Look it up today, and if it says `p=none`, start reading your reports, because that step takes the most time and it’s worthwhile even if you decide against the logo.",
    "The rest can follow at your own pace, and when your logo does appear, it’ll stand for a domain that’s properly looked after.",
  ],
  related: ["how-to-set-up-spf-dkim-and-dmarc", "dmarc-checker-tools", "email-brand-kit-tools"],
});
