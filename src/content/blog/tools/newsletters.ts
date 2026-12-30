import type { Tool } from "./tool.ts";

export const newsletters = {
  kit: {
    name: "Kit", site: "https://kit.com", pricing: "https://kit.com/pricing", price: "From $39 a month", free: "Up to 10,000 subscribers",
    plans: ["Free: $0 for up to 10,000 subscribers, with unlimited broadcasts, forms and landing pages", "Creator: from $39 a month for up to 1,000 subscribers, with automations and sequences", "Pro: from $79 a month for up to 1,000 subscribers, with advanced reporting and unlimited team members"],
  },
  beehiiv: {
    name: "beehiiv", site: "https://www.beehiiv.com", pricing: "https://www.beehiiv.com/pricing", price: "From $59 a month", free: "Up to 2,500 subscribers, unlimited sends",
    plans: ["Free: $0 for up to 2,500 subscribers, 1 seat", "Lite: from $59 a month for up to 1,000 subscribers, 2 seats", "Pro: from $109 a month for up to 1,000 subscribers, 10 seats", "Enterprise: custom pricing"],
  },
  substack: {
    name: "Substack", site: "https://substack.com/about", pricing: "https://substack.com/pricing", price: "10% of paid subscription revenue, plus card fees", free: "Free to publish, with no limit on subscribers or sends",
    plans: ["Free publications: $0, with no limit on subscribers or email sends", "Paid subscriptions: Substack keeps 10%, and Stripe’s fees are extra", "Custom domain: $50 once"],
  },
  buttondown: {
    name: "Buttondown", site: "https://buttondown.com", pricing: "https://buttondown.com/pricing", price: "From $9 a month", free: "Up to 100 subscribers",
    plans: ["Free: up to 100 subscribers", "1,000 subscribers: $9 a month", "5,000 subscribers: $29 a month", "10,000 subscribers: $79 a month", "Add-ons: listed at $9 to $79 a month each"],
  },
  ghost: {
    name: "Ghost", site: "https://ghost.org", pricing: "https://ghost.org/pricing/", price: "From $18 a month", free: "14-day trial, or free to self-host",
    plans: ["Starter: $18 a month for up to 1,000 members, 1 staff user", "Publisher: from $35 a month for up to 1,000 members, 3 staff users", "Business: from $239 a month for up to 10,000 members, 15 staff users", "Custom: custom pricing"],
  },
  emailoctopus: {
    name: "EmailOctopus", site: "https://emailoctopus.com", pricing: "https://emailoctopus.com/pricing", price: "From $10 a month", free: "2,500 subscribers and 10,000 emails a month",
    plans: ["Starter: free for 2,500 subscribers and 10,000 emails a month", "Pro: from $10 a month for 500 subscribers and 10,000 emails", "Connect Pro: from $9 a month for 500 subscribers, sending through your own Amazon SES account"],
  },
  flodesk: {
    name: "Flodesk", site: "https://flodesk.com", pricing: "https://flodesk.com/pricing", price: "From $46 a month", free: "Forms and landing pages only, plus a 14-day trial of sending",
    plans: ["Free: forms, landing pages and link in bio, no email sending", "Email: $46 a month for unlimited subscribers and emails, 1 seat", "Everything: $99 a month, adds checkouts and sales pages, 3 seats"],
  },
  mailerlite: {
    name: "MailerLite", site: "https://www.mailerlite.com", pricing: "https://www.mailerlite.com/pricing", price: "From $12 a month", free: "250 subscribers and 2,500 emails a month",
    plans: ["Free: 250 subscribers and 2,500 emails a month", "Comfort: from $12 a month for 500 subscribers and 5,000 emails", "Power: from $25 a month for 500 subscribers and unlimited emails", "Enterprise: custom pricing for more than 200,000 subscribers"],
  },
  aweber: {
    name: "AWeber", site: "https://www.aweber.com", pricing: "https://www.aweber.com/pricing.htm", price: "From $15 a month", free: "500 subscribers and 3,000 emails a month",
    plans: ["Free: 500 subscribers and 3,000 emails a month", "Lite: from $15 a month for 500 subscribers and 5,000 emails", "Plus: from $30 a month for 500 subscribers and 6,000 emails", "Done For You: $20 a month billed yearly for up to 500 subscribers, plus a setup fee"],
  },
  squarespace: {
    name: "Squarespace Email Campaigns", site: "https://www.squarespace.com/email-marketing", pricing: "https://www.squarespace.com/email-marketing", price: "From $12 a month", free: "Three trial campaigns", at50k: "$48",
    plans: ["500 emails: $12 a month", "5,000 emails: $20 a month", "10,000 emails: $28 a month", "50,000 emails: $48 a month", "500,000 emails: $169 a month"],
  },
  campaignmonitor: {
    name: "Campaign Monitor", site: "https://www.campaignmonitor.com", pricing: "https://www.campaignmonitor.com/pricing/", price: "From about $12 a month", free: "30-day trial, up to 500 people",
    plans: ["Lite: from about $12 a month, with a monthly send limit", "Essentials: from about $29 a month, with unlimited campaign sends", "Premier: from about $159 a month, adds phone support and send time optimization"],
  },
  constantcontact: {
    name: "Constant Contact", site: "https://www.constantcontact.com", pricing: "https://www.constantcontact.com/pricing", price: "From $12 a month", free: "30-day trial",
    plans: ["Lite: from $12 a month, sends up to 10 times your contacts", "Standard: from $35 a month, sends up to 12 times your contacts", "Premium: from $80 a month, sends up to 24 times your contacts"],
  },
} satisfies Record<string, Tool>;
