// A segment's rule: what can be asked about a contact, and how it reads. The database turns it into a query and refuses
// anything else (mail.segment_sql in 004_audience.sql). Pure.
import { SOURCE_WORDS } from "./columns.ts";

export type Cond =
  | { kind: "field"; key: string; op: FieldOp; value?: string }
  | { kind: "added"; op: "within" | "before"; days: number }
  | { kind: "source"; op: "is" | "is_not"; value: string }
  | { kind: "list"; op: "in" | "not_in"; value: string }
  | { kind: "sent" | "opened" | "clicked"; op: "did" | "did_not"; days: number };
export type FieldOp = "is" | "is_not" | "contains" | "not_contains" | "ends" | "empty" | "not_empty";
export type Rule = { match: "all" | "any"; conds: Cond[] };

export const FIELD_OPS: { value: FieldOp; label: string }[] = [
  { value: "is", label: "is" },
  { value: "is_not", label: "isn't" },
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "doesn't contain" },
  { value: "ends", label: "ends with" },
  { value: "empty", label: "is empty" },
  { value: "not_empty", label: "isn't empty" },
];
export const takesValue = (op: FieldOp) => op !== "empty" && op !== "not_empty";

const BUILT_IN: [string, string][] = [["email", "Email"], ["first_name", "First name"], ["last_name", "Last name"], ["company", "Company"], ["title", "Job title"]];
export const fieldLabel = (key: string) => BUILT_IN.find(([k]) => k === key)?.[1] ?? key;
/** What a condition can be about, as one menu: "opened", "list", "field:company", "field:plan". */
export function subjects(fields: string[]): { value: string; label: string }[] {
  return [
    { value: "opened", label: "Opened an email" },
    { value: "clicked", label: "Clicked a link" },
    { value: "sent", label: "Was sent an email" },
    { value: "added", label: "Added" },
    { value: "list", label: "List" },
    { value: "source", label: "Came from" },
    ...BUILT_IN.map(([k, label]) => ({ value: `field:${k}`, label })),
    ...fields.map((k) => ({ value: `field:${k}`, label: k })),
  ];
}
export const subjectOf = (c: Cond) => (c.kind === "field" ? `field:${c.key}` : c.kind);
/** A new condition about a subject, ready to fill in. */
export function condFor(subject: string): Cond {
  if (subject.startsWith("field:")) return { kind: "field", key: subject.slice(6), op: "is", value: "" };
  if (subject === "added") return { kind: "added", op: "within", days: 30 };
  if (subject === "list") return { kind: "list", op: "in", value: "" };
  if (subject === "source") return { kind: "source", op: "is", value: "signups" };
  return { kind: subject as "opened", op: "did", days: 30 };
}

/** Why a rule can't be saved yet, or null. */
export function ruleGap(r: Rule): string | null {
  if (!r.conds.length) return "Add a condition";
  const empty = r.conds.some((c) => (c.kind === "field" ? takesValue(c.op) && !c.value?.trim() : c.kind === "list" ? !c.value : c.kind === "added" ? !(c.days > 0) : false));
  return empty ? "Fill in every condition" : null;
}

const VERB = { sent: ["was sent an email", "wasn't sent an email"], opened: ["opened an email", "didn't open an email"], clicked: ["clicked a link", "didn't click a link"] } as const;
const span = (days: number) => (days ? ` in the last ${days === 1 ? "day" : `${days} days`}` : "");
function condWords(c: Cond, lists: Map<string, string>): string {
  if (c.kind === "field") return `${fieldLabel(c.key)} ${FIELD_OPS.find((o) => o.value === c.op)?.label ?? c.op}${takesValue(c.op) ? ` ${c.value}` : ""}`;
  if (c.kind === "added") return c.op === "within" ? `added${span(c.days)}` : `added more than ${c.days} days ago`;
  if (c.kind === "source") return `${c.op === "is" ? "came from" : "didn't come from"} ${SOURCE_WORDS[c.value] ?? c.value}`;
  if (c.kind === "list") return `${c.op === "in" ? "on" : "not on"} ${lists.get(c.value) ?? "a deleted list"}`;
  return VERB[c.kind][c.op === "did" ? 0 : 1] + (c.days ? span(c.days) : c.op === "did" ? " ever" : "");
}
/** "Opened an email in the last 30 days, and Company is Acme". */
export function ruleWords(r: Rule, lists: { id: string; name: string }[]): string {
  const names = new Map(lists.map((l) => [l.id, l.name]));
  const s = r.conds.map((c) => condWords(c, names)).join(r.match === "all" ? ", and " : ", or ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
