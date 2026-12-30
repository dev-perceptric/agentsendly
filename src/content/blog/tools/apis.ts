import type { Tool } from "./tool.ts";

export const apis = {
  zeptomail: {
    name: "Zoho ZeptoMail (now Zoho CPaaS)", site: "https://www.zoho.com/cpaas/", pricing: "https://www.zoho.com/cpaas/pricing.html", price: "$2.50 per 10,000 emails", free: "First 10,000 emails free", at50k: "$12.50",
    plans: ["First credit: free, for 10,000 emails", "Email credits: $2.50 for 10,000 emails, valid for 6 months", "Dedicated IP: $30 a month, billed yearly", "High volume: custom pricing"],
  },
  elasticemail: {
    name: "Elastic Email", site: "https://elasticemail.com", pricing: "https://elasticemail.com/email-api-pricing", price: "From $19 a month", free: "3,000 emails a month, 100 a day", at50k: "$19",
    plans: ["Free: up to 3,000 emails a month, 100 a day", "Starter: $19 a month for up to 50,000 emails", "Pro: $49 a month for up to 50,000 emails, with webhooks and inbound email"],
  },
  sparkpost: {
    name: "SparkPost (now Bird Email)", site: "https://bird.com/email-api/features/sparkpost", pricing: "https://bird.com/pricing/email", price: "From $15 a month", free: "1,000 emails a month, 50 a day", at50k: "About $20",
    plans: ["Free: 1,000 emails a month, up to 50 a day", "Startup: $15 a month of balance, at $0.40 per 1,000 emails", "Growth: from $100 a month of balance, at $0.39 per 1,000 emails", "Scale: from $1,000 a month of balance, at $0.35 per 1,000 emails"],
  },
  mandrill: {
    name: "Mailchimp Transactional", site: "https://mailchimp.com/features/transactional-email/", pricing: "https://mailchimp.com/pricing/transactional-email/", price: "$20 per 25,000 emails, plus a Mailchimp plan", free: "500 test emails, to your own domain", at50k: "$40, plus a Mailchimp plan",
    plans: ["Trial: up to 500 emails to your own verified domain", "Up to 500,000 emails a month: $20 per block of 25,000", "500,000 to 1 million: $18 per block", "Over 4 million: $10 per block", "Also needed: Mailchimp Standard, from $20 a month, or Premium"],
  },
  socketlabs: {
    name: "SocketLabs", site: "https://www.socketlabs.com", pricing: "https://www.socketlabs.com/pricing/", price: "From $39.95 a month", free: "First month free", at50k: "$52.95",
    plans: ["Core: $39.95 a month for 40,000 emails, then $1.30 per 1,000", "Pro 100k: $89.95 a month for 100,000 emails, then $1.10 per 1,000", "Enterprise: custom pricing, for 1 million emails a month and up"],
  },
  maileroo: {
    name: "Maileroo", site: "https://maileroo.com", pricing: "https://maileroo.com/pricing", price: "From $10 a month", free: "3,000 emails a month", at50k: "$15",
    plans: ["Free: 3,000 emails a month", "Basic: $10 a month for 25,000 emails", "Starter: $15 a month for 50,000 emails", "Premium: $30 a month for 100,000 emails", "Pro: $72 a month for 250,000 emails"],
  },
  lettermint: {
    name: "Lettermint", site: "https://lettermint.co", pricing: "https://lettermint.co/pricing", price: "From €10 a month", free: "300 emails a month", at50k: "€40",
    plans: ["Free: 300 emails a month", "Starter: €10 a month for 10,000 emails, or €40 for 50,000", "Growth: €13 a month for 10,000 emails, or €45 for 50,000", "Pro: €15 a month for 10,000 emails, or €55 for 50,000"],
  },
  sweego: {
    name: "Sweego", site: "https://www.sweego.io", pricing: "https://www.sweego.io/pricing", price: "From €10 a month", free: "100 emails a day",
    plans: ["Free: 100 emails a day", "Individual: from €10 a month, for 20,000 or 50,000 emails", "Startup: from €79 a month, for 100,000 or 200,000 emails", "Scaleup: from €270 a month, for 500,000 or 1 million emails", "Unicorn: custom pricing"],
  },
  ahasend: {
    name: "AhaSend", site: "https://ahasend.com", pricing: "https://ahasend.com/pricing", price: "From $10 a month", free: "1,000 emails a month", at50k: "$22.50",
    plans: ["Free: 1,000 emails a month", "Pro: $10 a month for 25,000 emails, then $0.50 per 1,000", "Max: $80 a month for 100,000 emails, then up to $0.50 per 1,000"],
  },
  mailchannels: {
    name: "MailChannels", site: "https://www.mailchannels.com", pricing: "https://www.mailchannels.com/pricing/", price: "From $10 a month", free: "100 emails a day",
    plans: ["Free: 100 emails a day", "Email API: from $10 a month, for 10,000 emails", "Outbound Filtering Starter, for web hosts: $99.99 a month for 40,000 emails", "Outbound Filtering Standard, for web hosts: $524.99 a month for 1 million emails"],
  },
  infobip: {
    name: "Infobip", site: "https://www.infobip.com/email", pricing: "https://www.infobip.com/email/pricing", price: "$0.87 per 1,000 emails", free: "14-day trial, 100 emails", at50k: "$43.50",
    plans: ["Free trial: 100 emails, to verified addresses only", "Pay as you go: $0.00087 an email, worldwide", "Custom: priced by volume, through sales"],
  },
  sendpulse: {
    name: "SendPulse", site: "https://sendpulse.com", pricing: "https://sendpulse.com/pricing/smtp", price: "From $8.85 a month", free: "12,000 emails a month, 50 an hour", at50k: "$16.85",
    plans: ["Free: 12,000 emails a month, up to 50 an hour", "25,000 emails: $8.85 a month", "50,000 emails: $16.85 a month", "Pro: from $74.85 a month for 100,000 emails", "Enterprise: from $224.85 a month for 500,000 emails"],
  },
  turbosmtp: {
    name: "turboSMTP", site: "https://serversmtp.com", pricing: "https://serversmtp.com/pricing/", price: "From $14.95 a month", free: "200 emails a day", at50k: "$19.95",
    plans: ["Free: 200 emails a day", "Basic: $14.95 a month for 15,000 emails, or $19.95 for 50,000", "Pro: from $79.95 a month for 100,000 emails", "Enterprise: custom pricing", "Prepaid: $49 for 50,000 emails, valid for a year"],
  },
  googleworkspace: {
    name: "Google Workspace", site: "https://workspace.google.com/products/gmail/", pricing: "https://workspace.google.com/pricing", price: "From $8.40 a user a month", free: "14-day trial",
    plans: ["Starter: $8.40 a user a month, or $7 on a one-year plan", "Standard: $14 a user a month on a one-year plan", "Plus: $22 a user a month on a one-year plan", "Enterprise: custom pricing"],
  },
  azure: {
    name: "Azure Communication Services", site: "https://azure.microsoft.com/en-us/products/communication-services", pricing: "https://azure.microsoft.com/en-us/pricing/details/communication-services/", price: "$0.25 per 1,000 emails, plus data", free: "$200 in Azure credit for 30 days", at50k: "$12.50, plus data",
    plans: ["Email: $0.00025 an email, plus $0.00012 per MB", "Closing: Microsoft retires the service on September 30, 2028"],
  },
  scaleway: {
    name: "Scaleway Transactional Email", site: "https://www.scaleway.com/en/transactional-email-tem/", pricing: "https://www.scaleway.com/en/pricing/managed-services/", price: "€0.25 per 1,000 emails", free: "300 emails a month", at50k: "About €12.50",
    plans: ["Essential: 300 emails included, then €0.25 per 1,000, no monthly fee", "Scale: €80 a month for 100,000 emails, then €0.20 per 1,000"],
  },
  cloudflareemail: {
    name: "Cloudflare Email Service", site: "https://developers.cloudflare.com/email-service/", pricing: "https://developers.cloudflare.com/email-service/platform/pricing/", price: "From $5 a month, with Workers Paid", free: "Only to addresses you’ve verified", at50k: "$21.45, with Workers Paid",
    plans: ["Workers Free: sends only to verified addresses in your account", "Workers Paid: from $5 a month with 3,000 emails, then $0.35 per 1,000", "Incoming email: free and unlimited on both plans"],
  },
  bird: {
    name: "Bird", site: "https://bird.com/email-api", pricing: "https://bird.com/pricing/email", price: "From $15 a month", free: "1,000 emails a month, 50 a day", at50k: "About $20",
    plans: ["Free: 1,000 emails a month, up to 50 a day", "Startup: $15 a month of balance, at $0.40 per 1,000 emails", "Growth: from $100 a month of balance, at $0.39 per 1,000 emails", "Scale: from $1,000 a month of balance, at $0.35 per 1,000 emails"],
  },
} satisfies Record<string, Tool>;
