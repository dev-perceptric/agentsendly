import { NextResponse, type NextRequest } from "next/server";
import { canManage, getCtx } from "@/lib/session";
import { bodyOf } from "@/mail/lib/body";
import { alreadyPaying } from "@/lib/billingGuard";
import { appUrl } from "@/lib/appUrl";
import { PLANS, applySubscription, getBilling, isPlan, priceFor, stripe, stripeCustomer, type Interval } from "@/lib/billing";

// Start a subscription, monthly or yearly: make the Stripe customer once, then send the owner to Checkout.
export async function POST(request: NextRequest) {
  const s = stripe();
  if (!s) return NextResponse.json({ error: "Billing isn't set up" }, { status: 503 });
  const ctx = await getCtx();
  if (!canManage(ctx.role)) return NextResponse.json({ error: "Only owners and admins can change the plan" }, { status: 403 });
  const body = await bodyOf(request);
  const plan = isPlan(body.plan) && PLANS[body.plan].sold ? body.plan : null;
  const interval: Interval = body.interval === "year" ? "year" : "month";
  const price = plan ? priceFor(plan, interval) : null;
  if (!plan || !price) return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  try {
    const ws = await getBilling(ctx.workspaceId);
    // Someone who already pays changes their plan in the portal, so nobody ends up with two subscriptions.
    if (ws.stripe_subscription_id) return NextResponse.json({ error: "Change your plan in Card and invoices" }, { status: 409 });
    const customer = await stripeCustomer(s, ws, ctx);
    // Asked at Stripe too: a payment from a moment ago may not have reached us.
    const paying = await alreadyPaying(s, customer);
    if (paying) {
      await applySubscription(paying, ctx.workspaceId);
      return NextResponse.json({ error: "This workspace already has a plan. Change it in Card and invoices" }, { status: 409 });
    }
    const back = `${appUrl()}/settings?tab=billing`;
    const session = await s.checkout.sessions.create({
      mode: "subscription",
      customer,
      client_reference_id: ctx.workspaceId,
      line_items: [{ price, quantity: 1 }],
      subscription_data: { metadata: { workspace_id: ctx.workspaceId } },
      allow_promotion_codes: true,
      success_url: `${back}&done=1`,
      cancel_url: back,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("stripe checkout", e);
    return NextResponse.json({ error: "Couldn't start checkout" }, { status: 502 });
  }
}
