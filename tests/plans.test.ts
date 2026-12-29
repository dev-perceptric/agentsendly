// The plans. They prove: a bigger plan never has less than a smaller one, a year costs less than twelve months, and the
// database refuses at the same numbers the pricing page shows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAID, PLANS, planById, type PlanId } from "../src/lib/plans";

const IDS = Object.keys(PLANS) as PlanId[];
const sql = readFileSync(new URL("../supabase/migrations/003_volume_plans.sql", import.meta.url), "utf8");
/** A plan function's `when 'x' then 1` lines, and its `else`. */
function inDb(fn: string): Record<string, number> {
  const body = new RegExp(`function mail\\.${fn}\\([\\s\\S]*?\\$[a-z_]*\\$([\\s\\S]*?)\\$[a-z_]*\\$`, "i").exec(sql)?.[1]?.split(/\bend\b/)[0] ?? "";
  const out: Record<string, number> = Object.fromEntries([...body.matchAll(/when '(\w+)' then (\d+)/g)].map((m) => [m[1], Number(m[2])]));
  const rest = /else (\d+)/.exec(body)?.[1];
  if (rest) out.free ??= Number(rest);
  return out;
}

test("the plans for sale go up in price and never give less", () => {
  assert.deepEqual(IDS.filter((id) => PLANS[id].sold), [...PAID]);
  for (let i = 1; i < PAID.length; i++) for (const k of ["price", "yearly", "emails", "perSecond"] as const) assert.ok(PLANS[PAID[i]!][k] > PLANS[PAID[i - 1]!][k], `${PAID[i]} ${k}`);
  // The screens say 20% off, and show a year's price by the month in whole dollars.
  for (const id of PAID) {
    assert.ok(PLANS[id].yearly <= PLANS[id].price * 12 * 0.8, id);
    assert.equal(PLANS[id].yearly % 12, 0, id);
  }
  assert.equal(PLANS.free.price, 0);
  assert.equal(planById("made-up"), PLANS.free);
});

test("every paid plan has its two Stripe prices in .env.example", () => {
  const env = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
  for (const id of PAID) for (const end of ["", "_YEARLY"]) assert.match(env, new RegExp(`^STRIPE_PRICE_${id.toUpperCase()}${end}=`, "m"));
});

test("the database has the same limits", () => {
  const cap = inDb("tx_month_cap");
  const rate = inDb("api_rate_plan");
  for (const id of IDS) {
    assert.equal(cap[id], PLANS[id].emails, `${id} emails a month`);
    assert.equal(rate[id], PLANS[id].perSecond, `${id} a second`);
  }
});
