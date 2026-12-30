import type { Tool } from "./tool.ts";

export const signin = {
  twilioverify: {
    name: "Twilio Verify", site: "https://www.twilio.com/en-us/user-authentication-identity/verify", pricing: "https://www.twilio.com/en-us/verify/pricing", price: "$0.05 per successful verification, plus channel fees", free: "Free trial, no card",
    plans: ["Pay as you go: $0.05 per successful verification, plus the channel fee", "Email: the $0.05 fee, plus SendGrid’s own email pricing", "SMS in the US: $0.0083 on top of the $0.05", "Volume: custom pricing"],
  },
  stytch: {
    name: "Stytch", site: "https://stytch.com", pricing: "https://stytch.com/pricing", price: "Free to start, then pay as you go", free: "10,000 monthly active users",
    plans: ["Pay as you go: $0 for 10,000 monthly active users and 5 SSO or SCIM connections", "Email customization and brand removal: $99 add-on", "Extra SSO or SCIM connections: $125 each", "Enterprise: custom, with a 99.99% SLA and HIPAA terms"],
  },
  auth0: {
    name: "Auth0", site: "https://auth0.com", pricing: "https://auth0.com/pricing", price: "From $35 a month", free: "Up to 25,000 monthly active users",
    plans: ["Free: up to 25,000 monthly active users, 1 custom domain, 1 day of logs", "Essentials: $35 a month for up to 500 monthly active users, with the email workflow", "Professional: $240 a month for up to 500 monthly active users, with enterprise MFA", "Enterprise: custom, with a 99.99% SLA"],
  },
  clerk: {
    name: "Clerk", site: "https://clerk.com", pricing: "https://clerk.com/pricing", price: "From $25 a month", free: "50,000 monthly retained users per app",
    plans: ["Hobby: free for 50,000 monthly retained users per app, 3 dashboard seats", "Pro: $25 a month ($20 billed yearly), with custom email templates", "Business: $300 a month ($250 billed yearly), 10 seats, audit logs", "Enterprise: custom, billed yearly, with a 99.99% SLA"],
  },
  supabaseauth: {
    name: "Supabase Auth", site: "https://supabase.com/auth", pricing: "https://supabase.com/pricing", price: "From $25 a month", free: "50,000 monthly active users, 2 projects",
    plans: ["Free: 50,000 monthly active users, 2 active projects, custom SMTP", "Pro: from $25 a month, 100,000 monthly active users, then $0.00325 each", "Team: from $599 a month, SOC 2, 28 days of logs", "Enterprise: custom pricing"],
  },
  firebaseauth: {
    name: "Firebase Authentication", site: "https://firebase.google.com/products/auth", pricing: "https://firebase.google.com/pricing", price: "Pay as you go", free: "Up to 50,000 monthly active users",
    plans: ["Spark: no cost, up to 50,000 monthly active users, tight daily email limits", "Blaze: pay as you go, first 50,000 monthly active users free, then Google Cloud pricing", "Phone sign-in: Blaze only, billed per SMS"],
  },
  descope: {
    name: "Descope", site: "https://www.descope.com", pricing: "https://www.descope.com/pricing", price: "From $249 a month, billed yearly", free: "7,500 monthly active users",
    plans: ["Free Forever: 7,500 monthly active users, 1,000 emails a day", "Pro: from $249 a month billed yearly, 10,000 monthly active users, 10,000 emails a day", "Growth: from $799 a month billed yearly, 25,000 monthly active users", "Enterprise: custom pricing"],
  },
  betterstack: {
    name: "Better Stack", site: "https://betterstack.com", pricing: "https://betterstack.com/pricing", price: "From $34 a month per responder", free: "10 monitors, 1 status page, email alerts",
    plans: ["Free: 10 monitors and heartbeats, 1 status page, Slack and email alerts", "Responder: $34 a month ($29 billed yearly), with unlimited phone and SMS alerts", "50 more monitors: $25 a month ($21 billed yearly)", "Status page emails from your own domain: $250 a month per page ($208 billed yearly)"],
  },
  pagerduty: {
    name: "PagerDuty", site: "https://www.pagerduty.com", pricing: "https://www.pagerduty.com/pricing/incident-management/", price: "From $25 per user a month", free: "Free trial",
    plans: ["Professional: $25 per user a month ($21 billed yearly), 5 users, 1 on-call schedule", "Starter: $2,800 a year with 10 seats", "Essential: $12,000 a year with 25 seats", "Plus: $48,000 a year with 50 seats", "Ultimate: custom pricing"],
  },
  ntfy: {
    name: "ntfy", site: "https://ntfy.sh", pricing: "https://ntfy.sh/#pricing", price: "From $6 a month", free: "Free with 5 emails a day, or free to self-host",
    plans: ["Free: no sign-up for push, 5 emails a day to a verified address", "Supporter: $6 a month ($5 billed yearly), 2,500 messages and 50 emails a day", "Pro: $12 a month ($10 billed yearly), 20,000 messages and 250 emails a day", "Business: $25 a month ($20 billed yearly), 50,000 messages and 500 emails a day"],
  },
} satisfies Record<string, Tool>;
