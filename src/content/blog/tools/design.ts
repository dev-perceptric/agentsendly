import type { Tool } from "./tool.ts";

export const design = {
  stripo: {
    name: "Stripo", site: "https://stripo.email", pricing: "https://stripo.email/pricing/", price: "From $20 a month", free: "4 exports a month, 10 stored emails",
    plans: ["Free: 4 exports a month, 10 stored emails, 2 members", "Basic: $20 a month for 50 exports, 2 members", "Medium: $45 a month for 300 exports, 3 members", "Pro: $125 a month for 4,000 exports, 10 members", "Prime: custom pricing, up to 100 members"],
  },
  beefree: {
    name: "RGE Studio (formerly Beefree)", site: "https://beefree.io", pricing: "https://reallygoodemails.com/pricing", price: "From $30 a month", free: "10 designs, 6 exports a month",
    plans: ["Starter: free, 10 designs and 6 exports a month", "Professional: $30 a month, or $25 billed yearly, with unlimited exports and 2 users", "Business: $160 a month, or $134 billed yearly, with approvals and 2 workspaces", "Enterprise: custom pricing"],
  },
  unlayer: {
    name: "Unlayer", site: "https://unlayer.com", pricing: "https://unlayer.com/pricing", price: "From $250 a month", free: "Free plan with the four basic builders, 1 domain",
    plans: ["Free: email, page, popup and document builders on 1 domain", "Launch: $250 a month for 5,000 exports", "Scale: $750 a month for 25,000 exports", "Optimize: $2,000 a month for 100,000 exports", "Enterprise: custom pricing"],
  },
  reactemail: {
    name: "React Email", site: "https://react.email", pricing: "https://react.email/docs/introduction", price: "Free and open source", free: "Free, MIT license",
    plans: ["Open source: free, with the components, preview tools and embeddable editor", "Sending: not included, you pay the email service you choose"],
  },
  mjml: {
    name: "MJML", site: "https://mjml.io", pricing: "https://documentation.mjml.io", price: "Free and open source", free: "Free, MIT license",
    plans: ["Open source: free, runs in Node.js or on the command line", "MJML API: free, access on request"],
  },
  topol: {
    name: "Topol", site: "https://topol.io", pricing: "https://topol.io/pricing", price: "From $15 a month", free: "14-day trial",
    plans: ["PRO: $15 a month, or $10 billed yearly, for 1 user", "Team: $20 a month, or $15 billed yearly, for 3 users", "Plugin Startup: $70 a month for 50 active users", "Plugin Expansion: $140 a month for 100 active users", "Plugin Business: $300 a month for 500 active users"],
  },
  chamaileon: {
    name: "Chamaileon", site: "https://chamaileon.io", pricing: "https://chamaileon.io/pricing/", price: "From $400 a month", free: "Free SDK tier only, for 10 active users",
    plans: ["App: from $400 a month, or $4,000 a year, quoted on a call", "SDK Starter: free for 10 active users and 100 exports", "SDK Standard: from $200 a month for 200 active users", "SDK Scale: from $600 a month for 1,000 active users", "SDK Enterprise: custom pricing"],
  },
  tabular: {
    name: "Tabular", site: "https://tabular.email", pricing: "https://tabular.email/pricing", price: "From $29 a month", free: "3 exports a month, 3 stored emails",
    plans: ["Free: 3 exports a month, 3 stored emails, 1 editor", "Pro: $29 a month with unlimited exports and 2 editors", "Business: $99 a month with private workspaces and 5 editors"],
  },
  postcards: {
    name: "Postcards", site: "https://designmodo.com/postcards/", pricing: "https://designmodo.com/postcards/pricing/", price: "From $19 a month", free: "5 exports a month, 10 projects",
    plans: ["Start: free, 5 exports a month and 10 projects", "Plus: $19 a month, or about $16 billed yearly, for 20 exports", "Pro: $29 a month, or about $24 billed yearly, with unlimited exports", "Agency: $119 a month, or $1,190 a year, with a client portal"],
  },
  dyspatch: {
    name: "Dyspatch", site: "https://www.dyspatch.io", pricing: "https://www.dyspatch.io/pricing/", price: "Custom pricing", free: "No free plan shown, demo only",
    plans: ["Starter: price on request, with the builder, approvals and API", "Teams: price on request, adds user management", "Teams+: custom pricing, adds localization, workspaces and SSO"],
  },
  knak: {
    name: "Knak", site: "https://knak.com", pricing: "https://knak.com/pricing/", price: "Custom pricing", free: "No free plan shown, demo only",
    plans: ["Custom quote: based on your team, channels and platforms"],
  },
  maizzle: {
    name: "Maizzle", site: "https://maizzle.com", pricing: "https://maizzle.com/docs/introduction", price: "Free and open source", free: "Free, MIT license",
    plans: ["Framework: free and open source", "Mailviews Personal: $99 a year for ready-made components and templates", "Mailviews Team: $399 a year for 5 seats"],
  },
  waypoint: {
    name: "Waypoint", site: "https://www.usewaypoint.com", pricing: "https://www.usewaypoint.com/pricing", price: "From $20 a month", free: "Test emails only", at50k: "$60",
    plans: ["Free: test emails only", "Starter: $20 a month for 10,000 emails, then $1 per extra 1,000", "Growth: $80 a month for 100,000 emails", "Pro: $250 a month for 250,000 emails"],
  },
  canva: {
    name: "Canva", site: "https://www.canva.com/emails/", pricing: "https://www.canva.com/pricing/", price: "From $18 a month", free: "Free plan with 5 GB of storage",
    plans: ["Free: $0 for one person, 5 GB of storage", "Pro: $18 a month, or $144 a year, for one person", "Business: $25 a month per person, with approvals", "Enterprise: custom pricing"],
  },
  parcel: {
    name: "Parcel", site: "https://parcel.io", pricing: "https://parcel.io/pricing", price: "From $29 a month per user", free: "50 emails, 50 snippets, 1 user",
    plans: ["Community: free for 1 user, 50 emails and 50 snippets", "Pro: $29 a month per user, with unlimited emails", "Business: $56 a month per user, with approvals and audit logs"],
  },
  mailmodo: {
    name: "Mailmodo", site: "https://www.mailmodo.com", pricing: "https://www.mailmodo.com/pricing/", price: "From $34 a month", free: "500 contacts, 2,000 email credits",
    plans: ["Lite: free for 500 contacts, or $34 a month for 1,000", "Pro: from $99 a month, with 3 team members", "Max: custom pricing, with unlimited email credits"],
  },
  grapesjs: {
    name: "GrapesJS", site: "https://grapesjs.com", pricing: "https://grapesjs.com/sdk/pricing", price: "Free and open source", free: "Free core, BSD license",
    plans: ["GrapesJS core: free and open source", "Studio SDK Free: 1,000 sessions a month on 1 domain", "Studio SDK Startup: $200 a month for 20,000 sessions", "Studio SDK Business: $2,000 a month for 50,000 sessions", "Studio SDK Enterprise: custom pricing"],
  },
} satisfies Record<string, Tool>;
