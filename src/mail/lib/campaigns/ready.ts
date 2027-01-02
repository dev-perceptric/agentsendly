// What a campaign needs before it can go, as its page shows it: one line for each part, done or not, and what to fix.
// The database checks the same again when it starts (campaign_check in 005_campaigns.sql). Pure.

import { emailText } from "../design/email/compile.ts";
import type { EmailDoc } from "../design/email/doc.ts";
import { dataKey, dataTokens } from "../emails/merge.ts";
import { sendCheck } from "../emails/sendCheck.ts";

export type Audience = { everyone?: boolean; lists?: string[]; segments?: string[]; not_lists?: string[]; not_segments?: string[]; /** What it's about: people who turned this topic off are left out. */ topic?: string };
export type Preview = { people: number; skipped: number };
export type Setup = {
  paid: boolean;
  cap: number;
  used: number;
  /** How many campaign emails may go in a day: a new sender starts low. */
  day_cap: number;
  from_name: string | null;
  from_email: string | null;
  reply_to: string | null;
  address: string | null;
  paused: boolean;
  paused_reason: string | null;
};
type Named = { id: string; name: string };
export type PartKey = "to" | "subject" | "from" | "address" | "design";
export type Part = { key: PartKey; label: string; ok: boolean; /** What it's set to. */ value: string; /** What to fix, or what to look at when it's ok. */ note: string };

const n = (x: number) => x.toLocaleString("en-US");
export const people = (x: number) => `${n(x)} ${x === 1 ? "person" : "people"}`;
const and = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** "Everyone except June", "VIP and Pro plan". A deleted list or segment is left out; the count says it's gone. */
export function audienceWords(a: Audience, all: { lists: Named[]; segments: Named[] }): string {
  const name = (ids: string[] | undefined, from: Named[]) => (ids ?? []).flatMap((id) => from.find((x) => x.id === id)?.name ?? []);
  const yes = a.everyone ? ["Everyone"] : [...name(a.lists, all.lists), ...name(a.segments, all.segments)];
  const no = [...name(a.not_lists, all.lists), ...name(a.not_segments, all.segments)];
  return yes.length ? `${and(yes)}${no.length ? ` except ${and(no)}` : ""}` : "";
}

/** The fields every contact can have; the rest are the workspace's own. */
export const CONTACT_FIELDS = ["first_name", "last_name", "company", "title", "email"];
const BUILT_IN = new Set(["unsubscribe_url", "company_address", "preferences_url"]);

/** The {{fields}} in some text that no contact has and that have no fallback: they'd leave a gap in every email. */
export function unknownFields(text: string, own: string[]): string[] {
  const known = new Set([...CONTACT_FIELDS, ...own]);
  return [...new Set(dataTokens(text).filter((t) => !BUILT_IN.has(t.key) && t.fallback === undefined && !known.has(dataKey(t.key))).map((t) => `{{${t.key}}}`))];
}

export function campaignParts(o: {
  subject: string;
  preheader: string;
  doc: EmailDoc | null;
  from: { name: string; email: string };
  domainReady: boolean;
  audience: string;
  /** The topic's name, when it has one. */
  topic?: string;
  preview: Preview | null;
  /** Why there's no count, such as a list that was deleted. */
  previewError?: string;
  fields: string[];
  setup: Setup;
}): Part[] {
  const { preview: p, setup: s } = o;
  const left = Math.max(s.cap - s.used, 0);
  const blocked = p?.skipped ? `${people(p.skipped)} blocked, so left out` : "";
  const to: Part = {
    key: "to",
    label: "To",
    value: [o.audience, p && o.audience ? people(p.people) : "", o.audience && o.topic ? `topic: ${o.topic}` : ""].filter(Boolean).join(", "),
    ok: !!o.audience && !!p && p.people > 0 && !o.previewError && (!s.paid || p.people <= left),
    note: o.previewError || (!o.audience ? "Pick who gets it" : !p ? "" : !p.people ? blocked || "Nobody is in it yet" : s.paid && p.people > left ? `Your plan has ${n(left)} emails left this month` : blocked),
  };
  const words = `${o.subject}\n${o.preheader}`;
  const lost = unknownFields(words, o.fields);
  const subject: Part = { key: "subject", label: "Subject", value: o.subject.trim(), ok: !!o.subject.trim() && !lost.length, note: !o.subject.trim() ? "Add a subject" : lost.length ? `Your contacts don't have ${and(lost.slice(0, 2))}` : "" };
  const host = o.from.email.split("@").at(-1) ?? "";
  const from: Part = {
    key: "from",
    label: "From",
    value: o.from.email ? (o.from.name ? `${o.from.name} <${o.from.email}>` : o.from.email) : "",
    ok: !!o.from.email && o.domainReady,
    note: !o.from.email ? "Pick who it's from" : o.domainReady ? "" : `${host} isn't verified in Domains`,
  };
  const address: Part = { key: "address", label: "Postal address", value: s.address?.trim() ?? "", ok: !!s.address?.trim(), note: s.address?.trim() ? "" : "Add it. The law asks for one in every campaign." };
  const blocks = o.doc?.sections.some((x) => x.columns.some((c) => c.blocks.some((b) => b.type !== "footer")));
  const check = o.doc && blocks ? sendCheck(o.doc, "") : null;
  const gaps = o.doc && blocks ? unknownFields(emailText(o.doc), o.fields) : [];
  const stop = check?.stops[0] ?? (gaps.length ? `Your contacts don't have ${and(gaps.slice(0, 2))}` : "");
  const design: Part = { key: "design", label: "Design", value: blocks && !stop ? "Ready" : "", ok: !!blocks && !stop, note: !blocks ? "Design the email" : stop || (check?.warns[0] ?? "") };
  return [to, subject, from, address, design];
}

export type State = { label: string; tone: "gray" | "brand" | "amber" | "green" };
export function campaignState(c: { status: string; paused: boolean; stopped_at: string | null }): State {
  if (c.status === "draft") return { label: "Draft", tone: "gray" };
  if (c.status === "sent") return c.stopped_at ? { label: "Stopped", tone: "gray" } : { label: "Sent", tone: "green" };
  if (c.paused) return { label: "Paused", tone: "amber" };
  if (c.status === "scheduled") return { label: "Scheduled", tone: "brand" };
  return c.stopped_at ? { label: "Stopping", tone: "gray" } : { label: "Sending", tone: "brand" };
}

/** What a send uses of the plan, and how long it takes for a sender who can only send so many a day. */
export function sendLines(p: Preview, s: Setup): string[] {
  const left = Math.max(s.cap - s.used, 0);
  const days = Math.ceil(p.people / Math.max(s.day_cap, 1));
  return [
    `Uses ${n(p.people)} of the ${n(left)} emails your plan has left this month.`,
    ...(days > 1 ? [`Goes out over about ${days} days. New senders start at ${n(s.day_cap)} a day, and that doubles each week.`] : []),
  ];
}
