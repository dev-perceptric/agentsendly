// What someone picked on the site's pricing cards (?plan=pro&billing=year on the sign-up link), kept in their browser
// until they open Billing, so the same plan is already picked there. Only a head start: checkout reads what they press.

const KEY = "agentsendly_plan_pick";
export type PlanPick = { plan: "growth" | "pro" | "scale"; interval: "month" | "year" };

/** Reads a pick from anywhere. Anything unknown is left out; without a plan there's no pick. */
export function asPick(o: { plan?: unknown; billing?: unknown }): PlanPick | null {
  if (o.plan !== "growth" && o.plan !== "pro" && o.plan !== "scale") return null;
  return { plan: o.plan, interval: o.billing === "year" ? "year" : "month" };
}

export function keepPick(search: string) {
  const pick = asPick(Object.fromEntries(new URLSearchParams(search)));
  if (!pick) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ plan: pick.plan, billing: pick.interval }));
  } catch {
    // no storage: Billing starts with nothing picked
  }
}

export function readPick(): PlanPick | null {
  try {
    return asPick(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>);
  } catch {
    return null;
  }
}
