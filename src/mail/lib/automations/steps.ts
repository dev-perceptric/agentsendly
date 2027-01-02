// An automation's steps: their shapes, and changes to them. A fork (a wait for a click, if and else, a split) holds two
// lists of steps, and the step after a list's last one is the step after its fork. The database runs the same shape
// (mail.automation_flow in 006_automations.sql). Pure: every change returns a new body.
import type { Goal } from "../campaigns/goal.ts";
import type { Cond } from "../contacts/rules.ts";

export type Trigger = { kind: "list"; list_id: string } | { kind: "event"; name: string } | { kind: "click"; url: string };
export type WaitUnit = "minutes" | "hours" | "days";
type Fork = { yes: Step[]; no: Step[] };
export type Step = { id: string } & (
  | { kind: "email"; email_id: string }
  | { kind: "wait"; amount: number; unit: WaitUnit }
  | ({ kind: "click"; days: number } & Fork)
  | ({ kind: "branch"; match: "all" | "any"; conds: Cond[] } & Fork)
  /** `percent` go down the first path. */
  | ({ kind: "split"; percent: number } & Fork)
  | { kind: "list"; action: "add" | "remove"; list_id: string }
  | { kind: "webhook"; endpoint_id: string }
  | { kind: "end" }
);
export type StepKind = Step["kind"];
export type StepOf<K extends StepKind> = Extract<Step, { kind: K }>;
export type ForkStep = StepOf<"click" | "branch" | "split">;
export type Body = {
  trigger: Trigger;
  /** Days before the same person may start again; null is once ever. */
  again: number | null;
  /** An event that takes people out early; "" for none. */
  stop_event: string;
  /** What counts as worked. */
  goal?: Goal;
  /** What its emails are about: people who turned this topic off don't get them. */
  topic?: string;
  steps: Step[];
};
export type PathName = "yes" | "no";
/** A place for a step: a list (the top, or a fork's path) and where in it. */
export type At = { parent: string | null; path?: PathName; index: number };

/** The database's own limits. */
export const MAX_STEPS = 50;
export const MAX_DEPTH = 3;

export const isFork = (s: Step): s is ForkStep => s.kind === "click" || s.kind === "branch" || s.kind === "split";
export const newStepId = () => `s${Math.random().toString(36).slice(2, 12).padEnd(10, "0")}`;

export function newStep(kind: StepKind, id = newStepId()): Step {
  switch (kind) {
    case "email":
      return { id, kind, email_id: "" };
    case "wait":
      return { id, kind, amount: 1, unit: "days" };
    case "click":
      return { id, kind, days: 3, yes: [], no: [] };
    case "branch":
      return { id, kind, match: "all", conds: [{ kind: "opened", op: "did", days: 0 }], yes: [], no: [] };
    case "split":
      return { id, kind, percent: 50, yes: [], no: [] };
    case "list":
      return { id, kind, action: "add", list_id: "" };
    case "webhook":
      return { id, kind, endpoint_id: "" };
    case "end":
      return { id, kind };
  }
}

export type Where = { step: Step; list: Step[]; index: number; parent: string | null; path?: PathName; depth: number };

/** Every step, top to bottom, with where it is. */
export function walk(steps: Step[], parent: string | null = null, path?: PathName, depth = 0): Where[] {
  return steps.flatMap((step, index) => [
    { step, list: steps, index, parent, path, depth },
    ...(isFork(step) ? [...walk(step.yes, step.id, "yes", depth + 1), ...walk(step.no, step.id, "no", depth + 1)] : []),
  ]);
}
export const find = (steps: Step[], id: string): Where | null => walk(steps).find((w) => w.step.id === id) ?? null;

/** How many levels of forks a step holds: 0 for one that isn't a fork. */
const tall = (s: Step): number => (isFork(s) ? 1 + Math.max(0, ...[...s.yes, ...s.no].map(tall)) : 0);
/** How deep a place is: 0 at the top. */
const depthOf = (steps: Step[], at: At) => (at.parent ? (find(steps, at.parent)?.depth ?? 0) + 1 : 0);

/** Changes one list of steps, wherever it is. */
function inList(steps: Step[], parent: string | null, path: PathName | undefined, fn: (list: Step[]) => Step[]): Step[] {
  if (!parent) return fn(steps);
  return steps.map((s) => {
    if (!isFork(s)) return s;
    if (s.id === parent && path) return { ...s, [path]: fn(s[path]) };
    return { ...s, yes: inList(s.yes, parent, path, fn), no: inList(s.no, parent, path, fn) };
  });
}

/** Whether a step fits at a place, inside the limits. */
export function fits(steps: Step[], at: At, step: Step, moving = false): boolean {
  if (!moving && walk(steps).length + walk([step]).length > MAX_STEPS) return false;
  return depthOf(steps, at) + tall(step) <= MAX_DEPTH;
}
export function insert(steps: Step[], at: At, step: Step): Step[] {
  return inList(steps, at.parent, at.path, (l) => [...l.slice(0, at.index), step, ...l.slice(at.index)]);
}
export function remove(steps: Step[], id: string): Step[] {
  const w = find(steps, id);
  return w ? inList(steps, w.parent, w.path, (l) => l.filter((s) => s.id !== id)) : steps;
}
export function replace(steps: Step[], next: Step): Step[] {
  const w = find(steps, next.id);
  return w ? inList(steps, w.parent, w.path, (l) => l.map((s) => (s.id === next.id ? next : s))) : steps;
}

/** Whether a step can go to a place: never inside itself, and never deeper than forks may go. */
export function canMove(steps: Step[], id: string, at: At): boolean {
  const w = find(steps, id);
  if (!w || (at.parent && walk([w.step]).some((x) => x.step.id === at.parent))) return false;
  return fits(steps, at, w.step, true);
}
export function move(steps: Step[], id: string, at: At): Step[] {
  const w = find(steps, id);
  if (!w || !canMove(steps, id, at)) return steps;
  // Down its own list, the gap it leaves shifts the place by one.
  const same = at.parent === w.parent && at.path === w.path && at.index > w.index;
  return insert(remove(steps, id), same ? { ...at, index: at.index - 1 } : at, w.step);
}
/** One place up or down its own list. */
export function nudge(steps: Step[], id: string, by: -1 | 1): Step[] {
  const w = find(steps, id);
  if (!w || w.index + by < 0 || w.index + by >= w.list.length) return steps;
  return move(steps, id, { parent: w.parent, path: w.path, index: by > 0 ? w.index + 2 : w.index - 1 });
}

/** A copy of a step and everything in it, with IDs of its own. `emails` maps each email to its copy. */
export function copyOf(s: Step, emails: Record<string, string>): Step {
  const id = newStepId();
  if (s.kind === "email") return { ...s, id, email_id: emails[s.email_id] ?? s.email_id };
  if (isFork(s)) return { ...s, id, yes: s.yes.map((x) => copyOf(x, emails)), no: s.no.map((x) => copyOf(x, emails)) };
  return { ...s, id };
}
export const emailsIn = (steps: Step[]) => [...new Set(walk(steps).flatMap((w) => (w.step.kind === "email" && w.step.email_id ? [w.step.email_id] : [])))];
