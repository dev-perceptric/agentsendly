import type { Tool } from "./tool.ts";

export const platforms = {
  plunk: {
    name: "Plunk", site: "https://www.useplunk.com", pricing: "https://www.useplunk.com/pricing", price: "€0.001 per email, no monthly fee", free: "1,000 emails a month, or free to self-host", at50k: "€50",
    plans: ["Free: 1,000 emails a month, with a Plunk badge", "Pay as you grow: €0.001 per email, no badge and no monthly send limit", "Self-hosted: free code, you pay for your server and Amazon SES"],
  },
  usesend: {
    name: "useSend", site: "https://usesend.com", pricing: "https://usesend.com", price: "From $10 a month", free: "Free to self-host", at50k: "$20",
    plans: ["Self-host: free, sending through your own Amazon SES account", "Cloud: $10 a month, with 25,000 transactional or 10,000 marketing emails", "Extra emails on Cloud: $0.40 per 1,000 transactional, $1 per 1,000 marketing"],
  },
  postal: {
    name: "Postal", site: "https://docs.postalserver.io", pricing: "https://docs.postalserver.io/getting-started/prerequisites", price: "Free and open source", free: "Free to self-host",
    plans: ["Self-hosted: free, on your own server with Docker and MariaDB", "Hosted plan: none listed by the project"],
  },
  listmonk: {
    name: "listmonk", site: "https://listmonk.app", pricing: "https://listmonk.app/docs/installation/", price: "Free and open source", free: "Free to self-host",
    plans: ["Self-hosted: free, with a Postgres database", "Third-party hosting: sold by other companies, at their own prices"],
  },
  sendy: {
    name: "Sendy", site: "https://sendy.co", pricing: "https://sendy.co", price: "$69 once, plus sending costs", free: "No free plan",
    plans: ["Sendy: $69 one-time fee, for one domain", "AI Assistant: $39 one-time fee when bundled", "Installation service: $79 one-time fee", "Sending: $1 per 10,000 emails through Amazon SES, by Sendy’s figure"],
  },
  mautic: {
    name: "Mautic", site: "https://mautic.org", pricing: "https://mautic.org/pricing/", price: "Free and open source", free: "Free to self-host, 14-day trial of the hosted version",
    plans: ["Self-hosted: free", "Essential (hosted by Dropsolid): €275 a month billed quarterly, up to 50,000 emails and 50,000 contacts", "Professional (hosted by Dropsolid): from €1,237 a month", "Enterprise (hosted by Dropsolid): custom pricing"],
  },
  nodemailer: {
    name: "Nodemailer", site: "https://nodemailer.com", pricing: "https://nodemailer.com", price: "Free and open source", free: "Free library, sending service not included",
    plans: ["Library: free under the MIT-0 licence", "Sending: you bring your own SMTP server or Amazon SES"],
  },
  phpmailer: {
    name: "PHPMailer", site: "https://github.com/PHPMailer/PHPMailer", pricing: "https://github.com/PHPMailer/PHPMailer", price: "Free and open source", free: "Free library, sending service not included",
    plans: ["Library: free under the LGPL 2.1 licence", "Enterprise support: sold through a Tidelift subscription"],
  },
  hyvorrelay: {
    name: "Hyvor Relay", site: "https://hyvor.com/relay", pricing: "https://hyvor.com/relay/pricing", price: "€20 a month (early offer, regular price €30)", free: "14-day trial with limited recipients, or free to self-host", at50k: "€20",
    plans: ["Self-hosted: free", "Starter: €20 a month until 31 January 2027 (regular €30), for 150,000 emails", "Pro: €60 a month until 31 January 2027 (regular €90), for 900,000 emails"],
  },
  haraka: {
    name: "Haraka", site: "https://github.com/haraka/Haraka", pricing: "https://haraka.github.io", price: "Free and open source", free: "Free to self-host",
    plans: ["Self-hosted: free under the MIT licence, runs on Node.js", "Hosted plan: none listed by the project"],
  },
  postfix: {
    name: "Postfix", site: "https://www.postfix.org", pricing: "https://www.postfix.org/download.html", price: "Free and open source", free: "Free to self-host",
    plans: ["Self-hosted: free, on Linux, BSD, macOS and other UNIX systems", "Hosted plan: none listed by the project"],
  },
  paubox: {
    name: "Paubox", site: "https://www.paubox.com", pricing: "https://www.paubox.com/pricing", price: "From $41.60 a month", free: "1,000 API emails a month, 100 a day", at50k: "$406.25",
    plans: ["Email API Free: 1,000 emails a month, up to 100 a day", "Email API Pro: from $76.70 a month for 5,000 emails, $406.25 for 50,000", "Email Suite Standard: $41.60 a month for up to 5 senders", "Email Suite Plus: $84.50 a month for up to 5 senders", "Email Suite Premium: $97.50 a month for up to 5 senders"],
  },
  luxsci: {
    name: "LuxSci", site: "https://www.luxsci.com", pricing: "https://www.luxsci.com/pricing/", price: "From $50 a month", free: "No free plan", at50k: "$399",
    plans: ["Secure Gateway: from $50 a month for up to 5 users", "Secure High Volume Email: from $99 a month for up to 9,999 emails, $399 for 50,000 to 99,999", "Secure Marketing: from $129 a month for up to 4,999 contacts", "Larger volumes: custom pricing"],
  },
} satisfies Record<string, Tool>;
