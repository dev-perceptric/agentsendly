// Setting up Stripe. It proves: every plan gets its two prices at the amounts in plans.ts, running it again makes nothing
// twice, a changed price leaves the people on the old one their plan, and other products' things are left alone.
import { test } from "node:test";
import assert from "node:assert/strict";
import type Stripe from "stripe";
import { PAID, PLANS } from "../src/lib/plans";
import { setUp } from "../worker/setupStripe";

type Row = Record<string, unknown> & { id: string };
function fake() {
  const t: Record<"products" | "prices" | "pages" | "hooks", Row[]> = { products: [], prices: [], pages: [], hooks: [] };
  const made: string[] = [];
  let n = 0;
  const add = (k: keyof typeof t, p: object, extra: object = {}) => {
    const row = { id: `${k}_${++n}`, active: true, ...p, ...extra } as Row;
    made.push(k);
    t[k].push(row);
    return row;
  };
  const change = (k: keyof typeof t) => async (id: string, p: object) => {
    const row = t[k].find((r) => r.id === id);
    if (!row) throw Object.assign(new Error("No such thing"), { code: "resource_missing" });
    return Object.assign(row, p);
  };
  const list = (k: keyof typeof t) => async () => ({ data: t[k] });
  const s = {
    products: { update: change("products"), create: async (p: object) => add("products", p) },
    prices: {
      list: async (p: { lookup_keys: string[] }) => ({ data: t.prices.filter((r) => p.lookup_keys.includes(r.lookup_key as string)) }),
      create: async (p: { lookup_key: string }) => {
        for (const r of t.prices) if (r.lookup_key === p.lookup_key) r.lookup_key = null;
        return add("prices", p);
      },
    },
    billingPortal: { configurations: { list: list("pages"), update: change("pages"), create: async (p: object) => add("pages", p) } },
    webhookEndpoints: { list: list("hooks"), update: change("hooks"), create: async (p: object) => add("hooks", p, { secret: `whsec_${n}` }), del: async (id: string) => void (t.hooks = t.hooks.filter((h) => h.id !== id)) },
  } as unknown as Stripe;
  return { s, t, made, add };
}
const site = "https://agentsendly.com";

test("every plan gets a monthly and a yearly price, once", async () => {
  const { s, t, made } = fake();
  const env = await setUp(s, site);
  for (const id of PAID) for (const [end, interval, dollars] of [["", "month", PLANS[id].price], ["_YEARLY", "year", PLANS[id].yearly]] as const) {
    const p = t.prices.find((r) => r.id === env[`STRIPE_PRICE_${id.toUpperCase()}${end}`])!;
    assert.deepEqual([p.unit_amount, p.currency, p.recurring], [dollars * 100, "usd", { interval }], `${id} ${interval}`);
  }
  assert.equal(new Set(Object.values(env)).size, Object.keys(env).length);
  made.length = 0;
  assert.deepEqual(await setUp(s, site, env), env);
  assert.deepEqual(made, []);
});

test("a changed price is made anew, and the old one still means the same plan", async () => {
  const { s, t } = fake();
  const env = await setUp(s, site);
  const old = env.STRIPE_PRICE_50K!;
  t.prices.find((r) => r.id === old)!.unit_amount = 3500;
  const next = await setUp(s, site, env);
  assert.notEqual(next.STRIPE_PRICE_50K, old);
  assert.equal(next.STRIPE_LEGACY_PRICES, `${old}:50k`);
  assert.equal((await setUp(s, site, next)).STRIPE_LEGACY_PRICES, `${old}:50k`, "it stays there");
});

test("another product's webhook and billing page on the same account aren't touched", async () => {
  const { s, t, add } = fake();
  add("hooks", { url: "https://other.example/api/stripe/webhook" });
  add("pages", { metadata: {}, is_default: true });
  const before = structuredClone([t.hooks[0], t.pages[0]]);
  const first = await setUp(s, site);
  // Its secret wasn't saved: made again, and the one before goes.
  const second = await setUp(s, site);
  assert.notEqual(first.STRIPE_WEBHOOK_ID, second.STRIPE_WEBHOOK_ID);
  assert.deepEqual(t.hooks.map((h) => h.url), ["https://other.example/api/stripe/webhook", `${site}/api/stripe/webhook`]);
  assert.deepEqual([t.hooks[0], t.pages[0]], before);
  assert.equal(t.pages.length, 2);
});
