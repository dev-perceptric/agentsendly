import type { Tool } from "./tool.ts";

export const testing = {
  litmus: {
    name: "Litmus", site: "https://www.litmus.com", pricing: "https://www.validity.com/pricing/", price: "Custom pricing", free: "None listed",
    plans: ["Validity Engage: custom pricing, with email building, testing, monitoring and inbox placement", "Engage + Sender Certification: custom pricing, adds Validity’s allowlist"],
  },
  emailonacid: {
    name: "Email on Acid", site: "https://www.emailonacid.com", pricing: "https://www.emailonacid.com/pricing/", price: "From $99 a month", free: "1-month trial",
    plans: ["Basic: $99 a month for 1,000 previews", "Premium: $199 a month for 2,000 previews, plus accessibility, link, image and spam checks", "Contract: custom pricing and previews"],
  },
  mailpit: {
    name: "Mailpit", site: "https://mailpit.axllent.org", pricing: "https://mailpit.axllent.org/docs/", price: "Free and open source", free: "Free to self-host",
    plans: ["Mailpit: free, one program you run on your own computer or server", "No paid version"],
  },
  ethereal: {
    name: "Ethereal", site: "https://ethereal.email", pricing: "https://ethereal.email/faq", price: "Free", free: "200 messages an hour per account",
    plans: ["Public accounts: free, up to 200 messages an hour, 100 MB of storage", "Accounts that also receive mail: need an EmailEngine subscription"],
  },
  mailosaur: {
    name: "Mailosaur", site: "https://mailosaur.com", pricing: "https://mailosaur.com/pricing", price: "From $20 a month, billed yearly", free: "14-day trial",
    plans: ["Personal: from $20 a month billed yearly, for 1 user, 1 inbox and 500 emails a day", "Core: from $50 a month billed yearly, for 5 users and 2,500 emails a day", "Enterprise: custom pricing", "SMS testing: from $37.50 a month", "Email previews: from $25 a month"],
  },
  testmail: {
    name: "testmail.app", site: "https://testmail.app", pricing: "https://testmail.app/pricing/", price: "From $12 a month", free: "100 emails a month",
    plans: ["Free: 100 emails a month, kept 1 day", "Essential: $12 a month for 10,000 emails", "Pro: $39 a month for 50,000 emails", "Enterprise: $129 a month for 1,000,000 emails", "Unlimited: $299 a month for 10,000,000 emails"],
  },
  mailtester: {
    name: "mail-tester", site: "https://www.mail-tester.com", pricing: "https://mail-tester.com/manager/", price: "From $5 for 10 tests", free: "3 tests a day",
    plans: ["Free: 3 tests in 24 hours", "One-time packs: $5 for 10 tests, up to $700 for 15,000", "Monthly: $10 for 50 tests, $25 for 500, $80 for 2,000 or $250 for 7,500"],
  },
  glockapps: {
    name: "GlockApps", site: "https://glockapps.com", pricing: "https://glockapps.com/pricing/", price: "From $59 a month, billed yearly", free: "2 spam tests",
    plans: ["Free: 2 spam tests and 10,000 DMARC messages", "Essential: $59 a month billed yearly, with 360 spam test credits", "Growth: $99 a month billed yearly, with 1,080 credits and 5 users", "Enterprise: $129 a month billed yearly, with 1,800 credits and 10 users"],
  },
  mxtoolbox: {
    name: "MxToolbox", site: "https://mxtoolbox.com", pricing: "https://mxtoolbox.com/c/products", price: "From $129 a month", free: "Weekly blocklist checks for 1 domain",
    plans: ["Free: weekly checks of 30 blocklists for 1 domain", "Delivery Center: $129 a month for 5 domains and 500,000 emails", "Delivery Center Plus: $399 a month for 5 domains and 5,000,000 emails", "Managed Services: custom pricing"],
  },
  dmarcian: {
    name: "dmarcian", site: "https://dmarcian.com", pricing: "https://dmarcian.com/pricing/", price: "From $24 a month", free: "2 personal domains, 1,250 emails a month",
    plans: ["Personal: free for 2 non-business domains and 1,250 emails a month", "Basic: $24 a month for 2 domains and 100,000 emails", "Plus: $240 a month for 8 domains and 1,000,000 emails", "Enterprise: $600 a month for 15 domains and 5,000,000 emails"],
  },
  easydmarc: {
    name: "EasyDMARC", site: "https://easydmarc.com", pricing: "https://easydmarc.com/pricing/businesses", price: "From $44.99 a month", free: "14-day trial",
    plans: ["DMARC Plus: $44.99 a month for 2 domains and 100,000 emails a month", "DMARC Premium: $89.99 a month for 4 domains and 100,000 emails a month", "Deliverability: custom pricing", "Enterprise: custom pricing"],
  },
  valimail: {
    name: "Valimail", site: "https://www.valimail.com", pricing: "https://www.valimail.com/pricing/", price: "Custom pricing", free: "Monitor plan, 5 users",
    plans: ["Monitor: free reports for your domains, 5 users", "Enforce Starter: custom pricing", "Enforce Premium: custom pricing, adds subdomains", "Enforce Enterprise: custom pricing, adds the API and single sign-on"],
  },
  powerdmarc: {
    name: "PowerDMARC", site: "https://powerdmarc.com", pricing: "https://powerdmarc.com/power-dmarc-pricing-policy/", price: "From $8 a month", free: "1 personal domain, 10,000 emails a month",
    plans: ["Free: 1 non-business domain and 10,000 emails a month", "Basic: from $8 a month for 5 domains and 50,000 emails", "Enterprise: custom pricing", "Partner Program: custom pricing"],
  },
  postmarkdmarc: {
    name: "DMARC Digests", site: "https://dmarcdigests.com", pricing: "https://dmarcdigests.com/comparison", price: "$14 a month per domain", free: "Weekly email reports, 7 days of history",
    plans: ["Free Monitoring: a weekly email with the top 10 sources and 7 days of history", "DMARC Digests: $14 a month per domain, with every source, 60 days of history and a dashboard"],
  },
  uriports: {
    name: "URIports", site: "https://www.uriports.com", pricing: "https://www.uriports.com/pricing", price: "From $7 a month", free: "1-month trial",
    plans: ["Sand: $15 a year for 3 domains and 10,000 reports a month, for personal projects", "Pebble: $7 a month for 5 domains and 100,000 reports", "Stone: $33 a month for 25 domains and 500,000 reports", "Mountain: $133 a month for 100 domains and 2,500,000 reports", "Himalaya: $530 a month for 400 domains and 10,000,000 reports"],
  },
  cloudflaredmarc: {
    name: "Cloudflare DMARC Management", site: "https://developers.cloudflare.com/dmarc-management/", pricing: "https://www.cloudflare.com/plans/", price: "Free with Cloudflare DNS", free: "Included on every Cloudflare plan",
    plans: ["All Cloudflare plans: included, as long as your domain uses Cloudflare DNS"],
  },
  redsift: {
    name: "Red Sift OnDMARC", site: "https://redsift.com/pulse-platform/ondmarc", pricing: "https://redsift.com/pulse-platform/ondmarc/pricing", price: "From $12 a month", free: "14-day trial",
    plans: ["Express: from $12 a month, or $9 billed yearly, for up to 4 domains and 1,000,000 emails", "Essentials: custom pricing for 25 domains", "Enterprise: custom pricing for 25 domains", "Premier: custom pricing for 50 domains"],
  },
} satisfies Record<string, Tool>;
