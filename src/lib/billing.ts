import "server-only";
import { cache } from "react";
import Stripe from "stripe";
import { adminClient } from "./supabase/server";
import { PAID, PLANS, isPlan, type Plan, type PlanId } from "./plans";

export type Interval = "month" | "year";

// The plan table lives in plans.ts; everything that reads it from here keeps working.
export { PAID, PLANS, isPlan, type Plan, type PlanId };

export type Billing = { plan: PlanId; plan_status: string | null; stripe_customer_id: string | null; stripe_subscription_id: string | null; current_period_end: string | null; billing_interval: Interval | null };

const COLUMNS = "plan, plan_status, stripe_customer_id, stripe_subscription_id, current_period_end, billing_interval";

export const getBilling = cache(async (workspaceId: string): Promise<Billing> => {
  const { data, error } = await adminClient().from("workspaces").select(COLUMNS).eq("id", workspaceId).single();
  if (error) throw new Error(error.message);
  return data as unknown as Billing;
});

/** Emails counted this month (UTC) and the plan's limit, the same numbers the send queue goes by. */
export const usageOf = cache(async (workspaceId: string): Promise<{ used: number; limit: number }> => {
  const month = `${new Date().toISOString().slice(0, 7)}-01`;
  const [{ data, error }, ws] = await Promise.all([adminClient().schema("mail").from("tx_month").select("sends").eq("workspace_id", workspaceId).eq("month", month).maybeSingle(), getBilling(workspaceId)]);
  if (error) throw new Error(error.message);
  return { used: (data?.sends as number | undefined) ?? 0, limit: PLANS[ws.plan].emails };
});

// Stripe

let client: Stripe | null = null;

/** The Stripe client, or null when billing isn't set up (no STRIPE_SECRET_KEY). */
export function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

/** The workspace's Stripe customer, made the first time someone pays. */
export async function stripeCustomer(s: Stripe, ws: Pick<Billing, "stripe_customer_id">, who: { workspaceId: string; workspaceName: string; email: string }): Promise<string> {
  if (ws.stripe_customer_id) return ws.stripe_customer_id;
  const c = await s.customers.create({ email: who.email, name: who.workspaceName, metadata: { workspace_id: who.workspaceId } });
  const { error } = await adminClient().from("workspaces").update({ stripe_customer_id: c.id }).eq("id", who.workspaceId);
  if (error) throw new Error(error.message);
  return c.id;
}

export const billingReady = () => !!process.env.STRIPE_SECRET_KEY;

const PRICE_ENV: Record<Exclude<PlanId, "free">, Record<Interval, string>> = {
  growth: { month: "STRIPE_PRICE_GROWTH", year: "STRIPE_PRICE_GROWTH_YEARLY" },
  pro: { month: "STRIPE_PRICE_PRO", year: "STRIPE_PRICE_PRO_YEARLY" },
  scale: { month: "STRIPE_PRICE_SCALE", year: "STRIPE_PRICE_SCALE_YEARLY" },
};

/** The Stripe price for a plan, or null when it isn't set up. */
export const priceFor = (plan: PlanId, interval: Interval = "month") => (plan === "free" ? null : process.env[PRICE_ENV[plan][interval]] || null);

/** Older prices that still count as a plan, so people who subscribed before a price change keep it:
 *  STRIPE_LEGACY_PRICES="price_abc:pro,price_def:scale". */
function legacyPrices(): Map<string, PlanId> {
  const m = new Map<string, PlanId>();
  for (const pair of (process.env.STRIPE_LEGACY_PRICES ?? "").split(",")) {
    const [id, plan] = pair.split(":").map((x) => x.trim());
    if (id && isPlan(plan) && plan !== "free") m.set(id, plan);
  }
  return m;
}

export function planForPrice(priceId: string | null | undefined): PlanId | null {
  if (!priceId) return null;
  for (const plan of PAID) for (const interval of ["month", "year"] as Interval[]) if (priceId === priceFor(plan, interval)) return plan;
  return legacyPrices().get(priceId) ?? null;
}

const LIVE = ["active", "trialing", "past_due"];

/** Write a subscription's current state onto its workspace. Safe to run any number of times. */
export async function applySubscription(sub: Stripe.Subscription, workspaceHint?: string | null) {
  const db = adminClient();
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  let workspaceId = workspaceHint || (sub.metadata?.workspace_id as string | undefined) || null;
  if (!workspaceId) {
    const { data } = await db.from("workspaces").select("id").eq("stripe_customer_id", customer).maybeSingle();
    workspaceId = (data?.id as string | undefined) ?? null;
  }
  if (!workspaceId) {
    console.error("stripe: no workspace for subscription", sub.id);
    return;
  }
  const item = sub.items.data[0];
  const plan = planForPrice(item?.price.id);
  const live = LIVE.includes(sub.status) && plan;
  const end = item?.current_period_end;
  const interval: Interval = item?.price.recurring?.interval === "year" ? "year" : "month";
  // A different, newer subscription on the workspace wins over an old one ending.
  const { data: cur } = await db.from("workspaces").select("stripe_subscription_id").eq("id", workspaceId).single();
  if (!live && cur?.stripe_subscription_id && cur.stripe_subscription_id !== sub.id) return;
  const { error } = await db
    .from("workspaces")
    .update({
      plan: live ? plan : "free",
      plan_status: sub.status,
      stripe_customer_id: customer,
      stripe_subscription_id: live ? sub.id : null,
      current_period_end: live && end ? new Date(end * 1000).toISOString() : null,
      billing_interval: live ? interval : null,
    })
    .eq("id", workspaceId);
  if (error) throw new Error(`workspace update failed: ${error.message}`);
}
