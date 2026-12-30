import type { Tool } from "./tool.ts";

export const orders = {
  aftership: {
    name: "AfterShip", site: "https://www.aftership.com", pricing: "https://www.aftership.com/pricing/tracking", price: "From $11 a month", free: "Free trial",
    plans: ["Tracking Essentials: $11 a month for 100 shipments, $59 for 1,000", "Tracking Premium: $70 a month for 500 shipments, $118 for 1,000", "Enterprise: custom pricing", "Returns: from $59 a month for 100 returns, sold separately"],
  },
  shippo: {
    name: "Shippo", site: "https://goshippo.com", pricing: "https://goshippo.com/pricing", price: "From $19 a month", free: "Up to 30 labels a month",
    plans: ["Starter: free, up to 30 labels a month, 1 user", "Pro: from $19 a month ($205 a year) for up to 200 labels, 5 users, branded emails", "Premier: custom, 15 or more users and an account manager"],
  },
  parcelpanel: {
    name: "CWILL Tracking (formerly ParcelPanel)", site: "https://www.cwill.com/solutions/post-purchase/", pricing: "https://www.cwill.com/pricing/order-tracking/", price: "From $11 a month", free: "20 orders a month",
    plans: ["Free: 20 orders a month, branded tracking page", "Essential: from $11 a month for 200 orders, with shipping notifications", "Professional: from $59 a month for 2,000 orders, with Klaviyo and API", "Enterprise: from $479 a month for 25,000 orders"],
  },
  shipstation: {
    name: "ShipStation", site: "https://www.shipstation.com", pricing: "https://www.shipstation.com/pricing/", price: "From $14.99 a month", free: "30-day trial, no card",
    plans: ["Starter: $14.99 a month for 50 shipments, $39.99 for 500, 3 users", "Standard: $29.99 a month for 50 shipments, $89.99 for 500, branded emails", "Premium: $349.99 a month for 50 shipments, $449.99 for 500, 15 users"],
  },
  calendly: {
    name: "Calendly", site: "https://calendly.com", pricing: "https://calendly.com/pricing", price: "From $10 a seat a month, billed yearly", free: "1 event type, unlimited one-on-one meetings",
    plans: ["Free: 1 event type, 1 calendar", "Standard: $10 a seat a month billed yearly, with email reminders and follow-ups", "Teams: $16 a seat a month billed yearly, with round robin and Salesforce", "Enterprise: from $15,000 a year"],
  },
  acuity: {
    name: "Acuity Scheduling", site: "https://acuityscheduling.com", pricing: "https://acuityscheduling.com/pricing", price: "From $20 a month", free: "7-day trial, no card",
    plans: ["Starter: $20 a month ($16 billed yearly), 1 calendar, email reminders", "Standard: $34 a month ($27 billed yearly), 6 calendars, text reminders", "Premium: $69 a month ($55 billed yearly), 36 calendars, HIPAA terms"],
  },
  simplybook: {
    name: "SimplyBook.me", site: "https://simplybook.me/en/", pricing: "https://simplybook.me/en/pricing", price: "From $13.90 a month", free: "10 bookings a month",
    plans: ["Free: 10 bookings a month, 1 provider, 1 custom feature", "Basic: $13.90 a month ($11.90 billed yearly), 100 bookings, 3 features", "Standard: $29.90 a month ($24.90 billed yearly), 500 bookings, 8 features", "Premium: $59.90 a month ($49.90 billed yearly), 2,000 bookings, unlimited features", "Enterprise: custom pricing"],
  },
  setmore: {
    name: "Setmore", site: "https://www.setmore.com", pricing: "https://www.setmore.com/pricing", price: "From $12 per user a month", free: "Up to 4 users, unlimited appointments",
    plans: ["Free: up to 4 users, unlimited appointments, email reminders", "Pro: $12 per user a month ($5 billed yearly), text reminders and two-way calendar sync", "Enterprise: custom pricing"],
  },
  beamer: {
    name: "Beamer", site: "https://www.getbeamer.com", pricing: "https://www.getbeamer.com/pricing", price: "From $59 a month", free: "1,000 monthly active users, 1 teammate",
    plans: ["Free: 1,000 monthly active users, 1 teammate", "Starter: $59 a month ($49 billed yearly), 5,000 monthly active users", "Pro: $119 a month ($99 billed yearly), 10,000 monthly active users, 5,000 emails", "Scale: $299 a month ($249 billed yearly), 50,000 monthly active users, 20,000 emails", "Custom: custom pricing"],
  },
  launchnotes: {
    name: "LaunchNotes", site: "https://www.launchnotes.com", pricing: "https://www.launchnotes.com/pricing", price: "From $799 a month, billed yearly", free: "No free plan, demo only",
    plans: ["Growth: $799 a month billed yearly, 1 page, 2 users, 5,000 emails a month", "Premium: custom, with several pages and your own email sender"],
  },
} satisfies Record<string, Tool>;
