// The plans: what each one costs and includes. Every plan has everything; the price follows the emails sent a month. Pure,
// so the server (billing.ts), the screens, the homepage and the tests read the same table. The database has the same
// limits (mail.tx_month_cap and mail.api_rate_plan in 003_volume_plans.sql): a test checks they match, so change both
// together, the database in a new numbered file.

export type PlanId = "free" | "10k" | "25k" | "50k" | "100k" | "250k" | "500k" | "1m";

/** yearly: the price for a year. emails: how many a month; past it sends are refused with a clear answer. */
/** perSecond: API calls a second. Every plan has the same room for the rest: 20 domains, 20 keys and 10 webhooks a
 *  workspace (002_mail.sql), and as many teammates as you like. */
export type Plan = { name: string; sold: boolean; price: number; yearly: number; emails: number; perSecond: number };

export const PLANS: Record<PlanId, Plan> = {
  free: { name: "Free", sold: false, price: 0, yearly: 0, emails: 100, perSecond: 1 },
  "10k": { name: "10k", sold: true, price: 15, yearly: 144, emails: 10_000, perSecond: 2 },
  "25k": { name: "25k", sold: true, price: 25, yearly: 240, emails: 25_000, perSecond: 5 },
  "50k": { name: "50k", sold: true, price: 39, yearly: 372, emails: 50_000, perSecond: 10 },
  "100k": { name: "100k", sold: true, price: 59, yearly: 564, emails: 100_000, perSecond: 15 },
  "250k": { name: "250k", sold: true, price: 119, yearly: 1140, emails: 250_000, perSecond: 30 },
  "500k": { name: "500k", sold: true, price: 199, yearly: 1908, emails: 500_000, perSecond: 40 },
  "1m": { name: "1M", sold: true, price: 349, yearly: 3348, emails: 1_000_000, perSecond: 50 },
};

/** The plans people can buy, smallest first. */
export const PAID = ["10k", "25k", "50k", "100k", "250k", "500k", "1m"] as const satisfies PlanId[];
export type PaidId = (typeof PAID)[number];
/** The plan a slider starts on. */
export const FIRST_PICK: PaidId = "50k";

export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);
export const isPaid = (v: unknown): v is PaidId => (PAID as readonly unknown[]).includes(v);
/** A plan by its id; anything else is Free. */
export const planById = (id: string | null | undefined): Plan => PLANS[isPlan(id) ? id : "free"];
