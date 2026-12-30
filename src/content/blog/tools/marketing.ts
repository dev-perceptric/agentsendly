import type { Tool } from "./tool.ts";

export const marketing = {
  mailchimp: {
    name: "Mailchimp", site: "https://mailchimp.com", pricing: "https://mailchimp.com/pricing/marketing/", price: "From $13 a month", free: "250 contacts, 500 emails a month, 250 a day",
    plans: ["Free: 250 contacts and 500 emails a month, up to 250 a day", "Essentials: from $13 a month for 500 contacts, 10 emails per contact", "Standard: from $20 a month for 500 contacts, 12 emails per contact", "Premium: from $350 a month for 10,000 contacts, 15 emails per contact"],
  },
  klaviyo: {
    name: "Klaviyo", site: "https://www.klaviyo.com", pricing: "https://www.klaviyo.com/pricing", price: "From $20 a month", free: "250 active profiles, 500 emails a month",
    plans: ["Free: 250 active profiles and 500 emails a month", "Email: from $20 a month for 500 active profiles and 5,000 emails", "Marketing: from $25 a month for 500 active profiles and 5,000 emails", "Custom: talk to sales, for over 150,000 active profiles"],
  },
  activecampaign: {
    name: "ActiveCampaign", site: "https://www.activecampaign.com", pricing: "https://www.activecampaign.com/pricing", price: "From $15 a month, billed yearly", free: "14-day trial",
    plans: ["Starter: $15 a month billed yearly, for 1,000 contacts and 10,000 emails", "Plus: $49 a month billed yearly, for 1,000 contacts and 10,000 emails", "Pro: $79 a month billed yearly, for 1,000 contacts and 12,000 emails", "Enterprise: $145 a month billed yearly, for 1,000 contacts and 15,000 emails"],
  },
  getresponse: {
    name: "GetResponse", site: "https://www.getresponse.com", pricing: "https://www.getresponse.com/pricing", price: "From $19 a month", free: "14-day trial, then a limited free account",
    plans: ["Starter: $19 a month for 1,000 contacts, unlimited emails", "Marketer: $59 a month for 1,000 contacts, unlimited emails", "Creator: $69 a month for 1,000 contacts, unlimited emails", "Enterprise: custom pricing"],
  },
  drip: {
    name: "Drip", site: "https://www.drip.com", pricing: "https://www.drip.com/pricing", price: "From $39 a month", free: "14-day trial",
    plans: ["One plan: from $39 a month for 2,500 active people, every feature included", "At 10,000 active people: $154 a month"],
  },
  moosend: {
    name: "Moosend", site: "https://moosend.com", pricing: "https://moosend.com/pricing/", price: "From $9 a month", free: "30-day trial, up to 1,000 contacts",
    plans: ["Free trial: 30 days, unlimited emails to 1,000 contacts", "Pro: from $9 a month for 500 contacts, unlimited emails", "Moosend+: custom pricing, Pro plus the add-ons you pick", "Enterprise: custom pricing"],
  },
  omnisend: {
    name: "Omnisend", site: "https://www.omnisend.com", pricing: "https://www.omnisend.com/pricing/", price: "From $16 a month", free: "250 contacts, 500 emails a month",
    plans: ["Free: 250 contacts and 500 emails a month", "Standard: from $16 a month for 500 contacts and 6,000 emails", "Pro: from $59 a month for 2,500 contacts, unlimited emails under a fair use limit"],
  },
  shopifyemail: {
    name: "Shopify Messaging", site: "https://www.shopify.com/email-marketing", pricing: "https://help.shopify.com/en/manual/promoting-marketing/create-marketing/shopify-messaging/email/pricing", price: "$1 per 1,000 emails", free: "10,000 emails a month with a Shopify plan", at50k: "$40, plus a Shopify plan",
    plans: ["First 10,000 emails each month: free", "Up to 300,000 emails: $1 per 1,000", "After 300,000 emails: $0.65 per 1,000", "After 750,000 emails: $0.55 per 1,000"],
  },
  hubspot: {
    name: "HubSpot", site: "https://www.hubspot.com/products/marketing/email", pricing: "https://www.hubspot.com/pricing/marketing", price: "From $20 a month per seat", free: "2,000 emails a month, 2 users",
    plans: ["Free: 2,000 emails a month, up to 2 users", "Starter: from $20 a month per seat, with 1,000 marketing contacts", "Professional: from $890 a month, with 2,000 marketing contacts and 3 seats", "Enterprise: from $3,600 a month, with 10,000 marketing contacts and 5 seats"],
  },
  loops: {
    name: "Loops", site: "https://loops.so", pricing: "https://loops.so/pricing", price: "From $49 a month", free: "1,000 contacts, 4,000 emails every 30 days",
    plans: ["Free: 4,000 emails every 30 days to 1,000 contacts", "Growth: from $49 a month for 5,000 subscribed contacts, unlimited emails", "Enterprise: custom pricing, for 1.5 million contacts and up"],
  },
  sequenzy: {
    name: "Sequenzy", site: "https://www.sequenzy.com", pricing: "https://www.sequenzy.com/pricing", price: "From $19 a month", free: "2,500 emails a month", at50k: "$49",
    plans: ["Free: 2,500 emails a month", "15k: $19 a month for 15,000 emails", "30k: $29 a month for 30,000 emails", "60k: $49 a month for 60,000 emails", "120k: $99 a month for 120,000 emails"],
  },
  customerio: {
    name: "Customer.io", site: "https://customer.io", pricing: "https://customer.io/pricing", price: "$0.55 per 1,000 emails, plus profiles", free: "250 active profiles, emails paid for as you go",
    plans: ["Flex: pay as you go, $0.55 per 1,000 emails and $0.02 per active profile after 250", "Premium: from $1,000 a month, billed yearly", "Enterprise: custom pricing"],
  },
  userlist: {
    name: "Userlist", site: "https://userlist.com", pricing: "https://userlist.com/pricing/", price: "From $149 a month", free: "14-day trial",
    plans: ["Basic: $149 a month for 10,000 users and 500,000 emails", "Professional: $349 a month for 10,000 users and 500,000 emails", "Enterprise: custom pricing"],
  },
  encharge: {
    name: "Encharge", site: "https://encharge.io", pricing: "https://encharge.io/pricing/", price: "From $79 a month, billed yearly", free: "14-day trial",
    plans: ["Growth: $79 a month billed yearly, for 2,000 subscribers", "Premium: $129 a month billed yearly, for 2,000 subscribers", "Enterprise: custom pricing, for over 50,000 subscribers"],
  },
  braze: {
    name: "Braze", site: "https://www.braze.com", pricing: "https://www.braze.com/pricing", price: "Custom pricing", free: "14-day trial",
    plans: ["Braze Go: custom pricing, for early-stage teams", "Braze Select: custom pricing, adds more orchestration and security", "Braze Pro: custom pricing, adds predictive AI", "Braze Enterprise: custom pricing, for the largest senders"],
  },
  intercom: {
    name: "Intercom", site: "https://www.intercom.com", pricing: "https://www.intercom.com/pricing", price: "From $39 a month per seat", free: "14-day trial",
    plans: ["Essential: $39 a month per seat, or $29 billed yearly", "Advanced: $99 a month per seat, or $85 billed yearly", "Expert: $139 a month per seat, or $132 billed yearly", "Bulk email: from $0.045 an email, falling with volume"],
  },
} satisfies Record<string, Tool>;
