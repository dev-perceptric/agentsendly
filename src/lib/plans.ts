// The plans: what each one costs and includes. Pure, so the server (billing.ts), the screens, the homepage and the tests
// read the same table. The database has the same limits (mail.tx_month_cap and mail.api_rate_plan in 002_mail.sql): a
// test checks they match, so change both together.

export type PlanId = "free" | "growth" | "pro" | "scale";

/** yearly: the price for a year. emails: how many a month; past it sends are refused with a clear answer. */
/** perSecond: API calls a second. domains, keys, webhooks and teammates aren't limited on any plan. */
export type Plan = { name: string; sold: boolean; price: number; yearly: number; emails: number; perSecond: number };

export const PLANS: Record<PlanId, Plan> = {
  free: { name: "Free", sold: false, price: 0, yearly: 0, emails: 100, perSecond: 1 },
  growth: { name: "Growth", sold: true, price: 15, yearly: 144, emails: 10_000, perSecond: 2 },
  pro: { name: "Pro", sold: true, price: 39, yearly: 372, emails: 50_000, perSecond: 10 },
  scale: { name: "Scale", sold: true, price: 119, yearly: 1140, emails: 250_000, perSecond: 30 },
};

/** The plans people can buy, smallest first. */
export const PAID = ["growth", "pro", "scale"] as const satisfies PlanId[];

export const isPlan = (v: unknown): v is PlanId => typeof v === "string" && Object.hasOwn(PLANS, v);
/** A plan by its id; anything else is Free. */
export const planById = (id: string | null | undefined): Plan => PLANS[isPlan(id) ? id : "free"];
