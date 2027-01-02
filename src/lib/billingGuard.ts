import type Stripe from "stripe";

// Nobody pays twice. Our database hears of a subscription a moment after Stripe makes it (or later, when a webhook
// was missed), so before a checkout Stripe itself is asked.

/** A subscription someone is paying for, or will be asked to. */
export const PAYING: readonly string[] = ["active", "trialing", "past_due", "unpaid"];

type Asks = { subscriptions: Pick<Stripe["subscriptions"], "list">; checkout: { sessions: Pick<Stripe["checkout"]["sessions"], "list" | "expire"> } };

/**
 * The subscription the customer already has, or null. When there's none, checkouts they left open are closed, so
 * two open tabs can't both be paid.
 */
export async function alreadyPaying(s: Asks, customer: string): Promise<Stripe.Subscription | null> {
  const { data } = await s.subscriptions.list({ customer, status: "all", limit: 100 });
  const live = data.find((x) => PAYING.includes(x.status));
  if (live) return live;
  const open = await s.checkout.sessions.list({ customer, status: "open", limit: 100 });
  for (const x of open.data) {
    // One that was paid or ran out just now can't be closed, and a paid one is found on the next look.
    await s.checkout.sessions.expire(x.id).catch((e: Error) => console.error("stripe: couldn't close a checkout", x.id, e.message));
  }
  return null;
}

/**
 * Which of two subscriptions on one workspace counts: the one it has keeps its place while it's paid. `twice` when both
 * are, which a person has to sort out in Stripe (one is refunded and canceled).
 */
export function whichCounts(has: { id: string; status: string } | null, next: { id: string; status: string }): { use: "has" | "next"; twice: boolean } {
  if (!has || has.id === next.id || !PAYING.includes(has.status)) return { use: "next", twice: false };
  return { use: "has", twice: PAYING.includes(next.status) };
}
