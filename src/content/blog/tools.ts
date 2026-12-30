// Every tool the blog writes about, with its prices. Each number was read on the vendor's own pricing page in the month
// of CHECKED. When a price moves, change it here and every post follows. AgentSendly's own come from plans.ts.
import { PLANS } from "../../lib/plans.ts";

export const CHECKED = "December 2026";

export type Tool = {
  name: string;
  /** The page a reader lands on from "Visit". */
  site: string;
  pricing: string;
  /** The first paid price, in one line. */
  price: string;
  free: string;
  /** What 50,000 emails cost in a month. */
  at50k: string;
  plans: string[];
};

const own = (id: "10k" | "50k" | "100k") => `$${PLANS[id].price} a month for ${PLANS[id].emails.toLocaleString("en-US")} emails`;

export const TOOLS = {
  agentsendly: {
    name: "AgentSendly", site: "/", pricing: "/#pricing", price: `From $${PLANS["10k"].price} a month`, free: `${PLANS.free.emails} emails a month`, at50k: `$${PLANS["50k"].price}`,
    plans: [`Free: ${PLANS.free.emails} emails a month`, `10k: ${own("10k")}`, `50k: ${own("50k")}`, `100k: ${own("100k")}`],
  },
  sendgrid: {
    name: "Twilio SendGrid", site: "https://sendgrid.com/en-us", pricing: "https://www.twilio.com/en-us/products/email-api/pricing", price: "From $19.95 a month", free: "60-day trial, 100 emails a day", at50k: "From $19.95",
    plans: ["Free trial: 100 emails a day for 60 days", "Essentials: from $19.95 a month, for 50,000 to 100,000 emails", "Pro: from $89.95 a month, for 100,000 to 2,500,000 emails", "Premier: custom pricing"],
  },
  resend: {
    name: "Resend", site: "https://resend.com", pricing: "https://resend.com/pricing", price: "From $20 a month", free: "3,000 emails a month, 100 a day", at50k: "$20",
    plans: ["Free: 3,000 emails a month, up to 100 a day", "Pro: $20 a month for 50,000 emails", "Scale: $90 a month for 100,000 emails", "Enterprise: custom pricing"],
  },
  postmark: {
    name: "Postmark", site: "https://postmarkapp.com", pricing: "https://postmarkapp.com/pricing", price: "From $15 a month", free: "100 emails a month", at50k: "From $55",
    plans: ["Free: 100 emails a month", "Basic: $15 a month for 10,000 emails", "Pro: $16.50 a month for 10,000 emails", "Platform: $18 a month for 10,000 emails"],
  },
  mailgun: {
    name: "Mailgun", site: "https://www.mailgun.com", pricing: "https://www.mailgun.com/pricing/", price: "From $15 a month", free: "3,000 emails a month, 100 a day", at50k: "$35",
    plans: ["Free: 3,000 emails a month, up to 100 a day", "Basic: $15 a month for 10,000 emails", "Foundation: $35 a month for 50,000 emails", "Scale: $90 a month for 100,000 emails"],
  },
  ses: {
    name: "Amazon SES", site: "https://aws.amazon.com/ses/", pricing: "https://aws.amazon.com/ses/pricing/", price: "$0.16 per 1,000 emails", free: "Up to $200 in AWS credits for new customers", at50k: "About $8",
    plans: ["Essentials: $0.16 per 1,000 emails, no monthly fee", "Pro: $0.22 per 1,000 emails, plus $105 a month per account and region", "Enterprise: $0.23 per 1,000 emails, plus $500 a month per account and region"],
  },
  brevo: {
    name: "Brevo", site: "https://www.brevo.com/products/transactional-email/", pricing: "https://www.brevo.com/pricing/", price: "From $9 a month", free: "300 emails a day", at50k: "$56",
    plans: ["Free: 300 emails a day", "Starter: from $9 a month for 5,000 emails", "Standard: from $18 a month", "Professional: from $499 a month for 150,000 emails"],
  },
  mailtrap: {
    name: "Mailtrap", site: "https://mailtrap.io", pricing: "https://mailtrap.io/pricing/", price: "From $15 a month", free: "4,000 emails a month, 150 a day", at50k: "Between $15 and $85",
    plans: ["Free: 4,000 emails a month, up to 150 a day", "Basic: from $15 a month for 10,000 emails", "Business: from $85 a month for 100,000 emails", "Enterprise: from $750 a month for 1,500,000 emails"],
  },
  mailersend: {
    name: "MailerSend", site: "https://www.mailersend.com", pricing: "https://www.mailersend.com/pricing", price: "From $6.30 a month, billed yearly", free: "500 emails a month", at50k: "$31.50, billed yearly",
    plans: ["Free: 500 emails a month", "Hobby: $6.30 a month billed yearly, for 5,000 emails", "Starter: $31.50 a month billed yearly, for 50,000 emails", "Professional: $99 a month billed yearly, for 50,000 emails"],
  },
  smtp2go: {
    name: "SMTP2GO", site: "https://www.smtp2go.com", pricing: "https://www.smtp2go.com/pricing/", price: "From $15 a month", free: "1,000 emails a month, 200 a day", at50k: "$30",
    plans: ["Free: 1,000 emails a month, up to 200 a day", "Starter: $15 a month for 10,000 emails, or $30 for 50,000", "Professional: $75 a month for 100,000 emails", "Premier: custom pricing"],
  },
  mailjet: {
    name: "Mailjet", site: "https://www.mailjet.com", pricing: "https://www.mailjet.com/pricing/", price: "From $8.10 a month, billed yearly", free: "6,000 emails a month, 200 a day", at50k: "Set by a slider on their page",
    plans: ["Free: 6,000 emails a month, up to 200 a day", "Starter: $8.10 a month billed yearly, for 8,000 emails", "Essential: $17.10 a month billed yearly, for 15,000 emails", "Premium: $26.10 a month billed yearly, for 15,000 emails"],
  },
} satisfies Record<string, Tool>;

export type ToolId = keyof typeof TOOLS;
