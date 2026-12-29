// Sets up Stripe for this server: what ops/stripe.sh runs, inside the worker's container. Every step can be repeated.
//   echo <secret key> | node worker/setupStripe.ts <https address>
// It makes a product and two prices for each plan in plans.ts, the webhook, and a billing page of our own (an account's
// default one may belong to another product). It prints "account" and an "env" line for each setting to save; a problem
// goes to stderr. The settings saved now come in as the environment.
import { pathToFileURL } from "node:url";
import Stripe from "stripe";
import { PAID, PLANS } from "../src/lib/plans.ts";

const APP = "agentsendly";
const EVENTS = ["checkout.session.completed", "customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"] as const;

type Env = Record<string, string | undefined>;

export async function setUp(s: Stripe, site: string, saved: Env = {}): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const legacy = new Set((saved.STRIPE_LEGACY_PRICES ?? "").split(",").filter(Boolean));
  const products: Stripe.BillingPortal.ConfigurationCreateParams.Features.SubscriptionUpdate.Product[] = [];

  for (const id of PAID) {
    const plan = PLANS[id];
    const product = await productFor(s, `${APP}_${id}`, `AgentSendly, ${plan.emails.toLocaleString("en-US")} emails a month`);
    const prices: string[] = [];
    for (const interval of ["month", "year"] as const) {
      const amount = (interval === "year" ? plan.yearly : plan.price) * 100;
      const key = `${APP}_${id}_${interval}`;
      const old = (await s.prices.list({ lookup_keys: [key], limit: 1 })).data[0];
      const same = old?.active && old.unit_amount === amount && old.currency === "usd" && old.recurring?.interval === interval;
      // A price can't be changed. The new one takes over the name, and people on the old one keep it and their plan.
      const price = same ? old : await s.prices.create({ product, currency: "usd", unit_amount: amount, recurring: { interval }, lookup_key: key, transfer_lookup_key: true, metadata: { app: APP } });
      if (old && !same) legacy.add(`${old.id}:${id}`);
      out[`STRIPE_PRICE_${id.toUpperCase()}${interval === "year" ? "_YEARLY" : ""}`] = price.id;
      prices.push(price.id);
    }
    products.push({ product, prices });
  }
  if (legacy.size) out.STRIPE_LEGACY_PRICES = [...legacy].join(",");

  const portal: Stripe.BillingPortal.ConfigurationCreateParams = {
    business_profile: { privacy_policy_url: `${site}/privacy`, terms_of_service_url: `${site}/terms` },
    features: {
      customer_update: { enabled: true, allowed_updates: ["email", "name", "address", "tax_id"] },
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
      // A bigger plan is paid for at once: its emails can be sent at once.
      subscription_update: { enabled: true, default_allowed_updates: ["price"], proration_behavior: "always_invoice", products },
    },
    metadata: { app: APP },
  };
  const page = (await s.billingPortal.configurations.list({ active: true, limit: 100 })).data.find((c) => c.metadata?.app === APP);
  out.STRIPE_PORTAL_CONFIG = (page ? await s.billingPortal.configurations.update(page.id, portal) : await s.billingPortal.configurations.create(portal)).id;

  // Stripe shows a webhook's secret only when it's made, so one whose secret isn't saved here is made again.
  const url = `${site}/api/stripe/webhook`;
  const ours = (await s.webhookEndpoints.list({ limit: 100 })).data.filter((w) => w.url === url);
  const known = ours.find((w) => w.id === saved.STRIPE_WEBHOOK_ID && saved.STRIPE_WEBHOOK_SECRET);
  if (known) {
    await s.webhookEndpoints.update(known.id, { enabled_events: [...EVENTS], disabled: false });
    out.STRIPE_WEBHOOK_ID = known.id;
    out.STRIPE_WEBHOOK_SECRET = saved.STRIPE_WEBHOOK_SECRET!;
  } else {
    const made = await s.webhookEndpoints.create({ url, enabled_events: [...EVENTS], description: "AgentSendly: plans", api_version: Stripe.API_VERSION as Stripe.WebhookEndpointCreateParams.ApiVersion });
    if (!made.secret) throw new Error("Stripe gave no secret for the webhook");
    out.STRIPE_WEBHOOK_ID = made.id;
    out.STRIPE_WEBHOOK_SECRET = made.secret;
  }
  for (const w of ours) if (w.id !== out.STRIPE_WEBHOOK_ID) await s.webhookEndpoints.del(w.id);
  return out;
}

async function productFor(s: Stripe, id: string, name: string): Promise<string> {
  try {
    return (await s.products.update(id, { name, active: true })).id;
  } catch (e) {
    if ((e as Stripe.errors.StripeError).code !== "resource_missing") throw e;
    return (await s.products.create({ id, name, metadata: { app: APP } })).id;
  }
}

async function main() {
  const site = process.argv[2] ?? "";
  if (!/^https:\/\/[a-z0-9.-]+$/.test(site)) throw new Error("Give the app's https address");
  let key = "";
  for await (const part of process.stdin) key += part;
  key = key.trim();
  const s = new Stripe(key, { maxNetworkRetries: 2, timeout: 30_000 });
  const account = await s.accounts.retrieveCurrent();
  const live = key.startsWith("sk_live_");
  if (live && !account.charges_enabled) throw new Error("Stripe hasn't turned on payments for this account yet. Finish activating it in Stripe, then run this again.");
  // Settings from the test side, or from another account, mean nothing to this key.
  const sameSide = process.env.STRIPE_ACCOUNT === account.id && (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_") === live;
  const env = await setUp(s, site, sameSide ? process.env : {});
  console.log(`account\t${account.id}\t${account.settings?.dashboard?.display_name || account.business_profile?.name || "no name"}`);
  for (const [k, v] of Object.entries(env)) console.log(`env\t${k}=${v}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((e: Error) => {
    console.error(e.message.replace(/\bsk_(live|test)_\w+/g, "sk_…"));
    process.exitCode = 1;
  });
