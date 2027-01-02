// A goal: an event from the app that says an email worked, on a campaign or an automation. The database checks the same
// (mail.goal_clean in 010_goals.sql). Pure.

export type Goal = {
  /** The event's name. */
  event: string;
  /** Only when this property is `is`, or is there at all when `is` is empty. */
  prop?: string;
  is?: string;
  /** How many days after an email it still counts. */
  days: number;
  /** The property with an amount, such as an order's total. */
  value?: string;
};
export const NEW_GOAL: Goal = { event: "", days: 7 };
export const GOAL_DAYS = 90;

const EVENT = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$/;
const PROP = /^[A-Za-z_][A-Za-z0-9_]{0,59}$/;

/** What a goal still misses, or "". */
export function goalGap(g: Goal | null | undefined): string {
  if (!g) return "";
  if (!g.event) return "Name the goal's event";
  if (!EVENT.test(g.event)) return "Use letters, digits, dots, dashes and underscores in the goal's event";
  if ((g.prop && !PROP.test(g.prop)) || (g.value && !PROP.test(g.value))) return "Use letters, digits and underscores in the goal's property";
  if (!Number.isInteger(g.days) || g.days < 1 || g.days > GOAL_DAYS) return `Count the goal for 1 to ${GOAL_DAYS} days`;
  return "";
}
/** "order_paid with plan Pro, within 7 days". */
export function goalWords(g: Goal): string {
  const only = g.prop ? ` with ${g.prop}${g.is?.trim() ? ` ${g.is.trim()}` : ""}` : "";
  return `${g.event || "An event"}${only}, within ${g.days} ${g.days === 1 ? "day" : "days"}`;
}
