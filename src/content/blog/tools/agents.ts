import type { Tool } from "./tool.ts";

export const agents = {
  agentmail: {
    name: "AgentMail", site: "https://agentmail.to", pricing: "https://agentmail.to/pricing", price: "From $20 a month", free: "3 inboxes, 3,000 emails a month, 100 a day", at50k: "$100",
    plans: ["Free: 3 inboxes, 3,000 emails a month, 100 a day", "Developer: $20 a month, 10 inboxes, 10,000 emails, 1,000 a day", "Startup: $200 a month, 150 inboxes, 15,000 emails a day", "Add-ons: $2 a month per 1,000 emails, $1 per inbox", "Enterprise: custom pricing"],
  },
  nylas: {
    name: "Nylas", site: "https://www.nylas.com", pricing: "https://www.nylas.com/pricing/", price: "From $15 a month", free: "5 connected accounts, 3 agent accounts, 3,000 agent emails", at50k: "$49",
    plans: ["Free: 5 connected accounts, 3 agent accounts, 3,000 agent emails a month", "Essentials: $15 a month, 10 connected accounts, 10,000 agent emails", "Pro: from $49 a month ($43 billed yearly), 25 connected accounts, 50,000 agent emails", "Enterprise: custom pricing"],
  },
  composio: {
    name: "Composio", site: "https://composio.dev", pricing: "https://composio.dev/pricing/platform", price: "From $29 a month", free: "100,000 tool calls a month for developers",
    plans: ["Hobby (developers): free, 100,000 tool calls and 50,000 trigger events a month", "Pro (developers): $29 a month with $29 of usage credit, then $0.0003 per call", "Free (For You): 10,000 tool calls a month, 3 members", "Standard (For You): $18 a seat a month, marked as coming soon", "Enterprise: custom pricing"],
  },
  zapier: {
    name: "Zapier", site: "https://zapier.com", pricing: "https://zapier.com/pricing", price: "From $29.99 a month", free: "100 tasks a month",
    plans: ["Free: 100 tasks a month, two-step Zaps", "Professional: from $29.99 a month ($19.99 billed yearly), 750 tasks", "Team: from $103.50 a month ($69 billed yearly), 2,000 tasks, 25 users", "Enterprise: custom pricing"],
  },
  cloudmailin: {
    name: "CloudMailin", site: "https://www.cloudmailin.com", pricing: "https://www.cloudmailin.com/plans", price: "From $25 a month", free: "10,000 emails a month",
    plans: ["Free: 10,000 emails a month, up to 512 KB each", "Starter: $25 a month, 10,000 emails, up to 2 MB each", "Professional: $45 a month, 20,000 emails, up to 10 MB each", "Premium: $85 a month, 40,000 emails, up to 50 MB each", "Corporate: $200 to $1,799 a month, 100,000 to 7 million emails"],
  },
  improvmx: {
    name: "ImprovMX", site: "https://improvmx.com", pricing: "https://improvmx.com/pricing/", price: "From $9 a month", free: "1 domain, 25 aliases, 500 forwards a day", at50k: "$24",
    plans: ["Free: 1 domain, 25 aliases, 500 forwards a day, no sending", "Light: $50 a year, 5 domains, 750 sent emails a month", "Premium: $9 a month, 30 domains, 12,000 sent emails", "Pro: $24 a month, 100 domains, 60,000 sent emails", "Enterprise: custom pricing"],
  },
  knock: {
    name: "Knock", site: "https://knock.app", pricing: "https://knock.app/pricing", price: "From $250 a month", free: "10,000 messages a month",
    plans: ["Free: 10,000 messages a month, Knock branding", "Starter: $250 a month for 50,000 messages, then $0.005 each", "Enterprise: custom, with SSO and translations"],
  },
  courier: {
    name: "Courier", site: "https://www.courier.com", pricing: "https://www.courier.com/pricing", price: "$0.005 per send", free: "10,000 sends a month",
    plans: ["Developer: free for 10,000 sends a month, 30 days of logs", "Business: $0.005 per send, 90 days of logs", "Enterprise: custom, with role-based access and 1 year of logs"],
  },
  novu: {
    name: "Novu", site: "https://novu.co", pricing: "https://novu.co/pricing", price: "From $30 a month", free: "10,000 workflow runs a month, or free to self-host",
    plans: ["Free: 10,000 workflow runs a month, 5 workflows, 3 members", "Pro: $30 a month for 30,000 runs, 20 workflows", "Team: $250 a month for 250,000 runs, 100 workflows", "Enterprise: custom pricing", "Community Edition: free to self-host"],
  },
  magicbell: {
    name: "MagicBell", site: "https://www.magicbell.com", pricing: "https://www.magicbell.com/pricing", price: "From $249 a month", free: "1,000 deliveries a month",
    plans: ["Builder: free for 1,000 deliveries a month, 1 project", "Startup: $249 a month for 50,000 deliveries, 5 projects, then $0.0025 each", "Enterprise: custom pricing"],
  },
  suprsend: {
    name: "SuprSend", site: "https://www.suprsend.com", pricing: "https://www.suprsend.com/pricing", price: "From $100 a month, billed yearly", free: "10,000 notifications a month",
    plans: ["Free: 10,000 notifications a month, 30 days of logs", "Essentials: $100 a month billed yearly, 50,000 notifications", "Business: $250 a month billed yearly, 50,000 notifications, batching and preferences", "Enterprise: custom, with SSO and self-hosting"],
  },
  notificationapi: {
    name: "Pingram (formerly NotificationAPI)", site: "https://www.pingram.io", pricing: "https://www.pingram.io/pricing", price: "From $20 a month", free: "3,000 emails or 100 SMS a month", at50k: "$50",
    plans: ["Free: 3,000 emails, or 100 SMS, or 100 call minutes a month", "$20 a month: about 40,000 emails or 2,000 SMS", "$50 a month: about 100,000 emails", "$100 a month: about 200,000 emails", "Enterprise add-on: from $800 a month"],
  },
  onesignal: {
    name: "OneSignal", site: "https://onesignal.com", pricing: "https://onesignal.com/pricing", price: "From $19 a month", free: "10,000 emails a month", at50k: "$64",
    plans: ["Free: 10,000 emails a month, mobile push for up to 1,000 monthly active users", "Growth: from $19 a month with 20,000 emails, then $1.50 per 1,000", "Professional: custom, billed yearly", "Enterprise: custom, billed yearly"],
  },
} satisfies Record<string, Tool>;
