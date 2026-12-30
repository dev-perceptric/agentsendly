import type { Tool } from "./tool.ts";

export const money = {
  stripeinvoicing: {
    name: "Stripe Billing", site: "https://stripe.com/billing", pricing: "https://stripe.com/billing/pricing", price: "0.7% of billing volume", free: "No monthly fee on pay as you go",
    plans: ["Pay as you go: 0.7% of billing volume", "Pay monthly: $620 a month on a yearly contract, up to $100,000 in billing volume", "Invoicing Starter: 0.4% per paid invoice", "Invoicing Plus: 0.5% per paid invoice, with quotes", "Custom: for high volume"],
  },
  churnbuster: {
    name: "Churn Buster", site: "https://churnbuster.io", pricing: "https://churnbuster.io/pricing", price: "From $269 a month", free: "Free Measure plan, analytics only",
    plans: ["Measure: free, reports on the dunning tool you already use", "Dunning or Cancel Flows: from $269 a month, based on MRR", "Both: from $430 a month, based on MRR", "Advisory: $2,500 one time, based on MRR"],
  },
  churnkey: {
    name: "Churnkey", site: "https://churnkey.co", pricing: "https://churnkey.co/pricing", price: "From $300 a month", free: "14-day trial, free open source SDK",
    plans: ["Starter: $300 a month, or $250 billed yearly, for under $5,000 in monthly churn", "Core: from $600 a month, or $500 billed yearly", "Intelligence: from $750 a month billed quarterly, or $625 billed yearly", "Enterprise: custom pricing"],
  },
  baremetrics: {
    name: "Baremetrics", site: "https://baremetrics.com/features/recover", pricing: "https://baremetrics.com/pricing", price: "From $178 a month with Payment Recovery", free: "No free plan listed",
    plans: ["Launch: $49 a month, up to $360,000 ARR", "Growth: from $189 a month, $360,000 to $3.6 million ARR", "Scale: from $749 a month, above $3.6 million ARR", "Payment Recovery add-on: $129 a month on top of any plan"],
  },
  paddle: {
    name: "Paddle", site: "https://www.paddle.com", pricing: "https://www.paddle.com/pricing", price: "5% + 50¢ per checkout transaction", free: "No monthly fee",
    plans: ["Pay-as-you-go: 5% + 50¢ per checkout transaction, payments and sales tax included", "Custom pricing: for high volume or more complex needs", "Paddle Retain: included with Paddle Billing at no extra cost"],
  },
  freshbooks: {
    name: "FreshBooks", site: "https://www.freshbooks.com", pricing: "https://www.freshbooks.com/pricing", price: "From $23 a month", free: "30-day trial",
    plans: ["Lite: $23 a month, up to 5 billable clients", "Plus: $43 a month, up to 50 billable clients", "Premium: $70 a month, unlimited billable clients", "Extra team member: $11 a month each"],
  },
  zohoinvoice: {
    name: "Zoho Invoice", site: "https://www.zoho.com/us/invoice/", pricing: "https://www.zoho.com/us/invoice/pricing/", price: "Free", free: "500 invoices a year, 2 users",
    plans: ["Free: up to 500 invoices a year, 2 users and 3 projects", "Need more: Zoho points to Zoho Billing, a separate paid product"],
  },
  xero: {
    name: "Xero", site: "https://www.xero.com/us/", pricing: "https://www.xero.com/us/pricing-plans/", price: "From $27 a month", free: "No free plan, one month free on offer",
    plans: ["Early: $27 a month, with 20 invoices and 5 bills", "Growing: $59 a month, without those limits", "Established: $97 a month, with multiple currencies and project tracking", "AI Automate add-on for Early: $5 a month"],
  },
  quickbooks: {
    name: "QuickBooks Online", site: "https://quickbooks.intuit.com", pricing: "https://quickbooks.intuit.com/pricing/", price: "From $38 a month", free: "2 invoices a month",
    plans: ["Free: 1 user, 2 invoices a month", "Simple Start: $38 a month, 1 user", "Essentials: $85 a month, 3 users", "Plus: $140 a month, 5 users", "Advanced: $340 a month, 25 users"],
  },
  square: {
    name: "Square Invoices", site: "https://squareup.com/us/en/invoices", pricing: "https://squareup.com/us/en/invoices/pricing", price: "$0 a month, plus payment fees", free: "Unlimited invoices, you pay when you’re paid",
    plans: ["Free: $0 a month, 3.3% + 30¢ per online card payment", "Plus: $49 a month per location, 2.9% + 30¢ online", "Premium: $149 a month per location, 2.9% + 30¢ online", "Pro: custom pricing above $250,000 a year"],
  },
} satisfies Record<string, Tool>;
