import { textLimited } from "@/mail/lib/readLimited";
import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { applySubscription, stripe } from "@/lib/billing";
import { adminClient } from "@/lib/supabase/server";
import { SYSTEM, record } from "@/lib/auditActor";

/** The workspace a subscription belongs to, the way applySubscription finds it. */
async function workspaceOf(sub: Stripe.Subscription, hint?: string | null): Promise<string | null> {
  const id = hint || (sub.metadata?.workspace_id as string | undefined) || null;
  if (id) return id;
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const { data } = await adminClient().from("workspaces").select("id").eq("stripe_customer_id", customer).maybeSingle();
  return (data?.id as string | undefined) ?? null;
}

const planOf = async (workspaceId: string) => {
  const { data } = await adminClient().from("workspaces").select("plan, plan_status, billing_interval").eq("id", workspaceId).maybeSingle();
  return data as { plan: string; plan_status: string | null; billing_interval: string | null } | null;
};

/** applySubscription, then the audit log's billing.plan_changed when the plan, its status or its interval moved. */
async function apply(sub: Stripe.Subscription, hint?: string | null) {
  const ws = await workspaceOf(sub, hint).catch(() => null);
  const before = ws ? await planOf(ws).catch(() => null) : null;
  await applySubscription(sub, hint);
  if (!ws || !before) return;
  const after = await planOf(ws).catch(() => null);
  if (!after || (after.plan === before.plan && after.plan_status === before.plan_status && after.billing_interval === before.billing_interval)) return;
  await record(
    { workspaceId: ws, action: "billing.plan_changed", target: { type: "plan", label: after.plan }, meta: { from: before.plan, to: after.plan, status: after.plan_status, interval: after.billing_interval } },
    SYSTEM,
  );
}

// Stripe events. A failure answers 500, so Stripe sends the event again. Each event re-reads the subscription from
// Stripe, so replays and out-of-order deliveries end at the same, current state.
export async function POST(request: NextRequest) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return NextResponse.json({ error: "Billing isn't set up" }, { status: 503 });
  const raw = await textLimited(request, 2_000_000);
  if (raw === null) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let event: Stripe.Event;
  try {
    event = await s.webhooks.constructEventAsync(raw, request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed") {
      const cs = event.data.object;
      const subId = typeof cs.subscription === "string" ? cs.subscription : cs.subscription?.id;
      if (cs.mode === "subscription" && subId) await apply(await s.subscriptions.retrieve(subId), cs.client_reference_id);
    } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object;
      // Deleted subscriptions can't always be fetched fresh; the event's copy is final.
      const fresh = event.type === "customer.subscription.deleted" ? sub : await s.subscriptions.retrieve(sub.id).catch(() => sub);
      await apply(fresh);
    }
  } catch (e) {
    console.error("stripe webhook", event.type, event.id, e);
    return NextResponse.json({ error: "Try again" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
