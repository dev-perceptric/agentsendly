import { guide } from "../types.ts";

export const post = guide({
  slug: "invoice-email-template",
  keyword: "invoice email template",
  title: "Invoice email template: how to write one that gets paid",
  description: "Four invoice email templates to copy, with the details a client needs to approve and pay, subject lines that are easy to find, and a check before sending.",
  intro: [
    "The email around an invoice has a practical job. It tells your client what the bill is for, how much is due, when to pay and how to do it, so the person who opens it can act without writing back to you. When one of those details is missing, the invoice tends to wait in someone’s inbox until they have time to look for it.",
    "In this guide you’ll find four complete emails for common situations, from a first project to a monthly retainer. You’ll also learn which details belong in the message itself, how to name the file and subject so they’re easy to find later, and what to check before you press send.",
  ],
  sections: [
    {
      id: "what-to-include",
      title: "The details every invoice email needs",
      blocks: [
        { p: "It helps to picture two readers. The first is your contact, who knows the work and needs to confirm that the bill is right. The second may be a bookkeeper who has never heard of you and only sees a forwarded message. An email that serves both of them repeats the key facts from the invoice in plain text, so nobody has to open the attachment to learn what it is." },
        {
          table: {
            head: ["Detail", "Why it belongs in the email", "Example"],
            rows: [
              ["Invoice number", "Lets both sides refer to the same document", "INV-2041"],
              ["What it’s for", "Helps your contact approve it from memory", "Website copy, five pages"],
              ["Total with currency", "Prevents mistakes between countries", "USD 1,850.00"],
              ["Due date", "Gives the payment a place in their calendar", "14 March"],
              ["Way to pay", "Removes the most common reason for a delay", "Payment link, or bank details on page 1"],
              ["Client reference", "Many finance teams can’t process a bill without it", "PO 7718"],
              ["Contact for questions", "Shows where to turn if something looks wrong", "Reply to this email"],
            ],
          },
        },
        { p: "Write the due date as a calendar date. A phrase such as “net 30” is common in contracts, but it asks the reader to work out when the 30 days began. “Due on 14 March” means the same thing to everyone." },
        { p: "The invoice document has its own requirements, which depend on your country. Tax numbers, addresses and the wording for sales tax or VAT belong there, and an accountant or your tax office can tell you what applies to you. The email supports that document and doesn’t replace it." },
      ],
    },
    {
      id: "subject-line",
      title: "Write a subject line that can be found again",
      blocks: [
        { p: "An invoice email is often opened once, set aside, and searched for two weeks later on payment day. The subject should therefore hold the words someone would type into a search box: your company name, the invoice number and the date it’s due. A reliable pattern is “Invoice INV-2041 from Harlow Studio, due 14 March.”" },
        { p: "Try to avoid subjects such as “Invoice attached” or “Your bill,” because they look the same as every other supplier’s email and are a style that scammers use too. Naming your company and a number the client recognizes helps them trust the message." },
        { p: "Apply the same care to the file. A PDF called `INV-2041-Harlow-Studio.pdf` can be saved as it is, while `invoice-final.pdf` has to be renamed by whoever files it. Small conveniences like this one are noticed by the people who process payments all day." },
      ],
    },
    {
      id: "templates",
      title: "Four invoice email templates to copy",
      blocks: [
        { p: "The first template suits most project work. It opens with the work that was delivered, because that’s what your contact remembers, and then gives the facts on lines of their own so that they can be read at a glance." },
        {
          email: {
            name: "A finished project",
            subject: "Invoice {{invoice_number}} from {{company_name}}, due {{due_date}}",
            text: [
              "Hi {{first_name}},",
              "Thank you for working with us on {{project_name}}. The final files were delivered on {{delivery_date}}, and the invoice for the project is attached.",
              "Invoice number: {{invoice_number}}",
              "Amount due: {{total}}",
              "Due date: {{due_date}}",
              "You can pay by card or bank transfer here: {{payment_link}}. Our bank details are also on the first page of the invoice.",
              "If your finance team needs a purchase order number or a different billing address on the document, please let me know and I’ll send a corrected copy the same day.",
              "Kind regards,",
              "{{sender_name}}, {{company_name}}",
            ],
          },
        },
        { p: "The offer to correct the document matters more than it may seem. A missing reference is a frequent cause of a stalled payment, and clients don’t always tell you that they’re waiting for one. Asking at the start brings the problem out while there’s still plenty of time before the due date." },
        { p: "The next one is for a deposit. The client hasn’t received any work yet, so the email explains what the payment secures and what will happen once it arrives." },
        {
          email: {
            name: "A deposit before work begins",
            subject: "Deposit invoice {{invoice_number}} to reserve your start date",
            text: [
              "Hi {{first_name}},",
              "It was good to agree on the plan for {{project_name}}. As set out in our proposal, a deposit of {{deposit_percent}} reserves your start date of {{start_date}}.",
              "The deposit comes to {{deposit_amount}} and is due by {{due_date}}. It will be taken off your final invoice, which leaves {{remaining_amount}} to pay when the project is complete.",
              "You can pay online at {{payment_link}}, and the invoice is attached for your records.",
              "Once the payment arrives, I’ll confirm by email and send you the short questionnaire we use to prepare for the first week.",
              "Please write back if the date or the amount differs from what you expected.",
              "Best wishes,",
              "{{sender_name}}",
            ],
          },
        },
        { p: "Stating the remaining amount is useful here, because a client who sees only the deposit may wonder what is still to come. The sentence about the questionnaire also gives them a reason to pay on time, since it shows that the project moves forward straight afterward." },
        { p: "For a retainer or another regular bill, the reader has seen the email before. Keep it brief, put anything that changed near the top, and give a short summary of the month so the cost stays connected to the work." },
        {
          email: {
            name: "A monthly retainer",
            subject: "{{month}} invoice from {{company_name}}: {{total}}, due {{due_date}}",
            text: [
              "Hello {{first_name}},",
              "Attached is invoice {{invoice_number}} for our work in {{month}}. The total is {{total}}, the same as last month, and it’s due on {{due_date}}.",
              "During the month we published four articles, updated the pricing page and prepared the spring campaign that goes out on {{campaign_date}}.",
              "If you pay by standing order, there’s nothing you need to do. Otherwise, the payment link is {{payment_link}}.",
              "I’m happy to go through any of this on our next call.",
              "Regards,",
              "{{sender_name}}",
            ],
          },
        },
        { p: "If the amount did change, replace “the same as last month” with the reason, for instance “which includes the two extra landing pages you approved on 6 May.” An unexplained increase is likely to be questioned, and the question usually arrives on the day the payment was due." },
        { p: "The last template is for invoices that your software sends when an account is billed. The reader may not know anyone at your company, so the email says which account it concerns and whether any action is needed." },
        {
          email: {
            name: "An automatic invoice for a subscription",
            subject: "Your {{product_name}} invoice for {{billing_period}}",
            text: [
              "Hi {{first_name}},",
              "Your invoice for {{billing_period}} is ready. We’ll charge {{total}} to the card ending in {{card_last4}} on {{charge_date}}, so no action is needed from you.",
              "Account: {{account_name}}",
              "Plan: {{plan_name}}, {{seat_count}} seats",
              "Invoice number: {{invoice_number}}",
              "You can download the PDF, change the card or add a tax number in your billing settings: {{billing_link}}.",
              "Questions about this charge? Reply to this email and our billing team will help.",
              "The {{product_name}} team",
            ],
          },
        },
      ],
    },
    {
      id: "attachment-or-link",
      title: "Attach the invoice, link to it, or do both",
      blocks: [
        { p: "An attached PDF is easy to forward and keeps working after a link expires, which is why many finance teams prefer it. A link lets the client pay by card at once and shows the current status of the bill. For business clients, sending both covers either habit." },
        { p: "Some details deserve caution. Avoid putting full bank details in the body of the email if you can place them inside the PDF or on a secure payment page, and never announce new bank details by email alone. Fraudsters imitate exactly that message, so if your account changes, tell clients by phone as well and invite them to call you on a number they already have." },
        { p: "Keep the attachment small too. A one-page invoice rarely needs to be larger than a few hundred kilobytes, and a large file is usually a sign that a logo was saved at print size." },
      ],
    },
    {
      id: "before-sending",
      title: "Send it at the right moment and check it first",
      blocks: [
        { p: "The best moment is soon after the work is accepted, while your contact still has it fresh in mind. If the client’s company pays its suppliers on fixed dates, ask about those dates once and aim to arrive several days earlier. An invoice that lands the day after a payment run may wait for the next one." },
        {
          steps: [
            "**Compare the email with the PDF.** The number, total and due date have to match, because a difference between them gives the client a good reason to stop and ask.",
            "**Confirm who should receive it.** Many companies have a separate address for bills. Send it there and copy your contact, who can answer questions about the work.",
            "**Open the payment link yourself.** Check that it shows the right client and amount, since a link copied from an older invoice is an easy slip to make.",
            "**Record the due date.** Put a note in your calendar for the day after it, so a follow-up doesn’t depend on your memory.",
          ],
        },
        { p: "If you notice an error after sending, reply in the same thread with a corrected document and say which version to use. For example: “Please use the attached INV-2041-B, which replaces the version from this morning. The total is unchanged, and I’ve added your PO number.” Your accounting rules may require a credit note when the amount itself was wrong, so check that before you reissue it." },
        { p: "When the due date passes without a payment, a separate and friendly reminder is the next step. The guide to writing an [overdue invoice email](/blog/overdue-invoice-email) covers what to say at each stage." },
      ],
    },
    {
      id: "with-agentsendly",
      title: "Sending invoice emails with AgentSendly",
      blocks: [
        { p: "AgentSendly doesn’t create invoices, so you’ll still need accounting software or your own app for the document. What it can do is send the email around it. You design the message once, place fields such as `{{invoice_number}}` where the details go, and your app passes the values and the PDF with each request. If a value without a fallback is missing, the send is refused with an error that names the field." },
        { p: "Up to five files, 10 MB together, can go with one email, and each send appears in Logs so you can see if it was delivered. This is part of [transactional email](/features/transactional-email), which is included in every plan. If you’re still choosing something to make the invoices, the overview of [invoice email software](/blog/invoice-email-software) compares tools that do both." },
      ],
    },
  ],
  faq: [
    ["What should I write in an email when sending an invoice?", "Mention the work, then give the invoice number, the total, the due date and the way to pay. Finish by telling the reader how to reach you with a question. Four to eight short lines are enough for most invoices, because the full breakdown is in the document."],
    ["Should I send an invoice as a PDF or a Word file?", "A PDF is the better choice, since it looks the same on every device and can’t be changed by accident. Some countries and large companies also ask for a structured electronic invoice, so check with your client or accountant if you’re unsure."],
    ["Can I send an invoice by email without a signature?", "In many places an invoice doesn’t need a handwritten signature, but the rules vary by country and by type of business. Your local tax authority or accountant can confirm what applies. A name and contact details at the end of the email are helpful in any case."],
    ["Does an invoice email need an unsubscribe link?", "An email that only delivers a bill is usually treated as transactional, so it normally doesn’t need one. If you add offers or product news, the marketing rules may apply. This isn’t legal advice, and keeping promotions out of invoice emails is the simplest way to avoid the question."],
  ],
  close: [
    "A good next step is to take the template closest to your usual work, fill in your company’s details, and save it where you’ll find it on the next billing day. Then ask one regular client if anything is missing that their finance team would like to see.",
    "With the facts in place each time, your invoices will be easier to approve, and you’ll spend less of the month answering questions about them.",
  ],
  related: ["overdue-invoice-email", "invoice-email-software", "dunning-emails"],
});
