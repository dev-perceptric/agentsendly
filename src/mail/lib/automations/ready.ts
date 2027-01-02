// What an automation says about itself, and what's left to do before it goes live: the same list on its page and on the
// server. The database checks the parts that must never be missed again (mail.automation_check). Pure.
import { goalGap } from "../campaigns/goal.ts";
import { unknownFields } from "../campaigns/ready.ts";
import { ruleGap, ruleWords } from "../contacts/rules.ts";
import { emailText } from "../design/email/compile.ts";
import { readEmailDoc } from "../design/email/doc.ts";
import { sendCheck } from "../emails/sendCheck.ts";
import { isFork, type Body, type Step, type StepKind, type Trigger } from "./steps.ts";

export type AutoEmail = {
  id: string;
  name: string;
  subject: string;
  preheader: string | null;
  from_name: string | null;
  from_email: string | null;
  reply_to: string | null;
  draft_rev: number;
  doc: unknown;
  sample_data: Record<string, unknown> | null;
  domain_ready: boolean;
};
type Named = { id: string; name: string };
export type Names = { lists: Named[]; webhooks: { id: string; name: string; active: boolean }[]; /** The contacts' own fields. */ fields: string[]; topics?: Named[] };

export const EVENT_NAME = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,59}$/;
export const STEP_NAME: Record<StepKind, string> = { email: "Send an email", wait: "Wait", click: "Wait for a click", branch: "If/else", split: "A/B split", list: "Change a list", webhook: "Send a webhook", end: "End" };
/** What each step in the Add menu does, in one line. */
export const STEP_LINE: Record<StepKind, string> = {
  email: "One of your designs, to this person",
  wait: "Minutes, hours or days",
  click: "Go one way if they click, another if they don't",
  branch: "Pick a path from what you know about them",
  split: "Send part one way and the rest the other",
  list: "Add them to a list, or take them off",
  webhook: "Tell your own app they got here",
  end: "Stop here",
};
/** What a fork's two paths are called. */
export const pathWords = (s: Step): [string, string] => (s.kind === "split" ? [`A, ${s.percent}%`, `B, ${100 - s.percent}%`] : s.kind === "click" ? ["Clicked", "Didn't click"] : ["Yes", "No"]);

const n = (x: number, one: string) => `${x} ${x === 1 ? one : `${one}s`}`;
const nameOf = (id: string, from: Named[]) => from.find((x) => x.id === id)?.name;

export function triggerWords(t: Trigger, names: Pick<Names, "lists">): string {
  if (t.kind === "list") return t.list_id ? `Joins ${nameOf(t.list_id, names.lists) ?? "a deleted list"}` : "Joins a list";
  if (t.kind === "event") return t.name ? `Your app sends ${t.name}` : "Your app sends an event";
  return t.url.trim() ? `Clicks a link with ${t.url.trim()}` : "Clicks any link in an email";
}
/** A step in a line: "2 days", "On Trial users". */
export function stepWords(s: Step, names: Names, emails: AutoEmail[]): string {
  switch (s.kind) {
    case "email":
      return emails.find((e) => e.id === s.email_id)?.subject || "No subject yet";
    case "wait":
      return n(s.amount || 0, s.unit.slice(0, -1));
    case "click":
      return `Up to ${n(s.days || 0, "day")}`;
    case "branch":
      return ruleWords(s, names.lists);
    case "split":
      return `${s.percent}% and ${100 - s.percent}%`;
    case "list":
      return `${s.action === "add" ? "Add to" : "Take off"} ${s.list_id ? (nameOf(s.list_id, names.lists) ?? "a deleted list") : "a list"}`;
    case "webhook":
      return s.endpoint_id ? (nameOf(s.endpoint_id, names.webhooks) ?? "A deleted webhook") : "No webhook yet";
    case "end":
      return "They're done";
  }
}

const whole = (x: unknown, from: number, to: number) => Number.isInteger(x) && (x as number) >= from && (x as number) <= to;
const PER_DAY = { minutes: 1440, hours: 24, days: 1 } as const;
const YEAR = 365;

export function triggerGap(b: Body, names: Pick<Names, "lists" | "topics">): string {
  const t = b.trigger;
  if (t.kind === "list" && !t.list_id) return "Pick a list";
  if (t.kind === "list" && !nameOf(t.list_id, names.lists)) return "This list was deleted";
  if (t.kind === "event" && !t.name) return "Name the event";
  if (t.kind === "event" && !EVENT_NAME.test(t.name)) return "Use letters, digits, dots, dashes and underscores in the event's name";
  if (b.stop_event && !EVENT_NAME.test(b.stop_event)) return "Check the event that ends it early";
  if (b.topic && names.topics && !nameOf(b.topic, names.topics)) return "This topic was deleted";
  if (b.again !== null && !whole(b.again, 1, YEAR)) return "People can start again after 1 to 365 days";
  return goalGap(b.goal);
}
/** What an email still needs. `own` are the fields its {{names}} may use besides a contact's own. */
export function emailGap(e: AutoEmail | undefined, own: string[]): string {
  if (!e) return "This email was deleted";
  if (!e.subject.trim()) return "Add a subject";
  const doc = e.doc ? readEmailDoc(e.doc) : null;
  if (!doc?.sections.some((x) => x.columns.some((c) => c.blocks.some((b) => b.type !== "footer")))) return "Design the email";
  const stop = sendCheck(doc, e.subject).stops[0];
  if (stop) return stop.replace(/\.$/, "");
  const lost = unknownFields(`${e.subject}\n${e.preheader ?? ""}\n${emailText(doc)}`, own);
  if (lost.length) return `Give ${lost[0]} a fallback, like {{plan|your plan}}`;
  if (!e.domain_ready) return e.from_email ? `${e.from_email.split("@").at(-1)} isn't verified in Domains` : "Pick a verified address to send from";
  return "";
}
function stepGap(s: Step, names: Names, emails: AutoEmail[], mailed: boolean): string {
  switch (s.kind) {
    case "email":
      return emailGap(emails.find((e) => e.id === s.email_id), names.fields);
    case "wait":
      return whole(s.amount, 1, YEAR * PER_DAY[s.unit]) ? "" : "Wait between 1 minute and 365 days";
    case "click":
      return !mailed ? "Put an email before this" : whole(s.days, 1, 30) ? "" : "Wait 1 to 30 days";
    case "branch":
      return ruleGap(s) ?? (s.conds.some((c) => c.kind === "list" && !nameOf(c.value, names.lists)) ? "A list here was deleted" : "");
    case "split":
      return whole(s.percent, 1, 99) ? "" : "Use 1 to 99 percent";
    case "list":
      return !s.list_id ? "Pick a list" : nameOf(s.list_id, names.lists) ? "" : "This list was deleted";
    case "webhook": {
      const w = names.webhooks.find((x) => x.id === s.endpoint_id);
      return !s.endpoint_id ? "Pick a webhook" : !w ? "This webhook was deleted" : w.active ? "" : "This webhook is off";
    }
    case "end":
      return "";
  }
}

/** Every step that isn't ready, by its ID ("trigger" for the top one), with what to fix. */
export function gapsOf(b: Body, names: Names, emails: AutoEmail[]): Record<string, string> {
  const out: Record<string, string> = {};
  const top = triggerGap(b, names) || (b.steps.length ? "" : "Add a step");
  if (top) out.trigger = top;
  // Whether an email came before, on the way there. After a fork, one path having one is enough.
  const see = (steps: Step[], had: boolean): boolean =>
    steps.reduce((mailed, s) => {
      const gap = stepGap(s, names, emails, mailed);
      if (gap) out[s.id] = gap;
      if (!isFork(s)) return mailed || s.kind === "email";
      const [yes, no] = [see(s.yes, mailed), see(s.no, mailed)];
      return yes || no;
    }, had);
  see(b.steps, false);
  return out;
}

export type AutoState = { label: string; tone: "gray" | "brand" | "amber" | "green" };
export function autoState(a: { status: string; paused_why?: string | null }): AutoState {
  if (a.status === "live") return { label: "Live", tone: "green" };
  if (a.status === "paused") return { label: "Paused", tone: "amber" };
  return { label: "Draft", tone: "gray" };
}
/** Whether what's in the editor differs from what's running. */
export function changedSince(a: { draft: unknown; live_body: unknown; live_revs: Record<string, number>; emails: { id: string; draft_rev: number }[] }): boolean {
  if (!a.live_body) return false;
  return stable(a.draft) !== stable(a.live_body) || a.emails.some((e) => e.id in a.live_revs && a.live_revs[e.id] !== e.draft_rev);
}
/** The same text for the same value, whatever order its keys came in: the database sorts them. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join()}]`;
  if (v && typeof v === "object") return `{${Object.entries(v).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => `${JSON.stringify(k)}:${stable(x)}`).join()}}`;
  return JSON.stringify(v) ?? "null";
}
