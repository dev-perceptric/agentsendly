// What each column of a contacts file is, and its rows as contacts for mail.contacts_import. Pure.

/** `status` says who may be emailed ("subscribed", "no"); `left` says who may not ("yes", a date they left on). */
export type Target = "skip" | "email" | "name" | "first_name" | "last_name" | "company" | "title" | "status" | "left" | `f.${string}`;
export const TARGETS: { value: Target; label: string }[] = [
  { value: "skip", label: "Don't import" },
  { value: "email", label: "Email" },
  { value: "name", label: "Full name" },
  { value: "first_name", label: "First name" },
  { value: "last_name", label: "Last name" },
  { value: "company", label: "Company" },
  { value: "title", label: "Job title" },
  { value: "status", label: "Subscribed or not" },
  { value: "left", label: "Unsubscribed" },
];

/** Where people came from. "bought" can be picked, so the answer can be no (the database says the same). */
export const SOURCES = [
  { value: "signups", label: "They signed up on our website or in our app" },
  { value: "customers", label: "They're customers" },
  { value: "event", label: "They signed up at an event or webinar" },
  { value: "crm", label: "We emailed them from another tool" },
  { value: "partner", label: "A partner, and they agreed to hear from us" },
  { value: "bought", label: "We bought, rented or collected the list" },
] as const;
export type Source = (typeof SOURCES)[number]["value"];
/** A contact's saved source, in a word or two. */
export const SOURCE_WORDS: Record<string, string> = { manual: "Added by hand", api: "API", signups: "Signed up", customers: "Customer", event: "Event", crm: "Another tool", partner: "Partner" };

export type ContactIn = { email: string; first_name?: string; last_name?: string; company?: string; title?: string; fields?: Record<string, string>; unsubscribed?: true };

const RESERVED = new Set(["email", "first_name", "last_name", "company", "title", "unsubscribe_url", "company_address", "preferences_url"]);
const MAX_KEY = 60;
/** The column's own field: "Plan name" is plan_name, used in an email as {{plan_name}}. */
export function fieldKey(header: string): string {
  const k = header.trim().toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, MAX_KEY - 6);
  const named = !k ? "field" : /^[0-9]/.test(k) ? `_${k}` : k;
  return RESERVED.has(named) ? `${named}_2` : named;
}

const NAMES: Record<string, Target> = {
  email: "email", "e mail": "email", "email address": "email", "e mail address": "email", "work email": "email", mail: "email",
  name: "name", "full name": "name", "contact name": "name", contact: "name", "display name": "name",
  "first name": "first_name", firstname: "first_name", first: "first_name", "given name": "first_name", fname: "first_name",
  "last name": "last_name", lastname: "last_name", last: "last_name", surname: "last_name", "family name": "last_name", lname: "last_name",
  company: "company", "company name": "company", organization: "company", organisation: "company", account: "company", "account name": "company",
  title: "title", "job title": "title", position: "title", role: "title",
  subscribed: "status", "opt in": "status", "opted in": "status", consent: "status", "email consent": "status", "marketing consent": "status", "accepts marketing": "status", "accepts email marketing": "status", "email marketing consent": "status",
  unsubscribed: "left", "unsubscribed at": "left", "unsub time": "left", "unsubscribe date": "left", "opted out": "left", "opt out": "left", "clean time": "left", bounced: "left", suppressed: "left", "do not email": "left", "email opted out": "left",
};
const spaced = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const OUT = /unsub|opt(ed)?[ _-]?out|bounce|clean|complain|spam|suppress|not[ _-]subscribed|non[ _-]?subscribed|do not/i;
const NO = /^(no|n|false|f|0|never|none)$/i;
/** A column of statuses, by what's in it: "Subscribed", "Unsubscribed", "Bounced". */
const looksLikeStatus = (values: string[]) => {
  const v = values.map((x) => x.trim()).filter(Boolean);
  return v.length > 0 && v.every((x) => OUT.test(x) || /^(subscribed|active|pending|confirmed|opted[ _-]?in)$/i.test(x)) && v.some((x) => /subscribed|opted|bounce|clean/i.test(x));
};
const looksLikeEmail = (values: string[]) => {
  const v = values.filter((x) => x.trim());
  return v.length > 0 && v.every((x) => /^\s*<?[^@\s]+@[^@\s]+\.[^@\s]+>?\s*$/.test(x));
};

/** A column's own field, with a name no other column has. */
export function ownField(header: string, i: number, taken: Iterable<string>): Target {
  const used = new Set(taken);
  const k = fieldKey(header || `column ${i + 1}`);
  let name = k;
  for (let n = 2; used.has(`f.${name}`); n++) name = `${k}_${n}`;
  return `f.${name}`;
}

/** What each column most likely is. Anything unknown becomes a field of its own, so nothing in the file is lost. */
export function guessTargets(header: string[], sample: string[][]): Target[] {
  const used = new Set<string>();
  const out = header.map((h, i): Target => {
    const values = sample.map((r) => r[i] ?? "");
    let t: Target | undefined = NAMES[spaced(h)];
    if (!t && /\bstatus\b/.test(spaced(h)) && looksLikeStatus(values)) t = "status";
    // One column for each of the built-in parts; a second "email" is a field.
    if (t && !(used.has(t) && t !== "left")) {
      used.add(t);
      return t;
    }
    if (!h.trim() && !values.some((x) => x.trim())) return "skip";
    const own = ownField(h, i, used);
    used.add(own);
    return own;
  });
  if (!out.includes("email")) {
    const i = header.findIndex((_, c) => looksLikeEmail(sample.map((r) => r[c] ?? "")));
    if (i >= 0) out[i] = "email";
  }
  return out;
}

/** Whether the first row is people and not column names: it has an address in it. */
export const headless = (first: string[]) => first.some((x) => /^\s*[^@\s]+@[^@\s]+\.[^@\s]+\s*$/.test(x));

/** "Jane Doe" or "Doe, Jane". */
export function splitName(full: string): { first_name?: string; last_name?: string } {
  const s = full.trim();
  if (!s) return {};
  const comma = /^([^,]+),\s*(.+)$/.exec(s);
  if (comma) return { first_name: comma[2]!.trim(), last_name: comma[1]!.trim() };
  const [first, ...rest] = s.split(/\s+/);
  return { first_name: first, ...(rest.length ? { last_name: rest.join(" ") } : {}) };
}

/** One row as a contact. The database checks the address. */
export function contactOf(row: string[], targets: Target[]): ContactIn {
  const c: ContactIn = { email: "" };
  const fields: Record<string, string> = {};
  targets.forEach((t, i) => {
    const v = (row[i] ?? "").trim();
    if (!v || t === "skip") return;
    if (t === "name") {
      const n = splitName(v);
      c.first_name ??= n.first_name;
      c.last_name ??= n.last_name;
    } else if (t === "status") {
      if (OUT.test(v) || NO.test(v)) c.unsubscribed = true;
    } else if (t === "left") {
      if (!NO.test(v)) c.unsubscribed = true;
    } else if (t.startsWith("f.")) fields[t.slice(2)] = v;
    else c[t as "email" | "first_name" | "last_name" | "company" | "title"] = v;
  });
  if (Object.keys(fields).length) c.fields = fields;
  return c;
}

/** People typed or pasted, one a line: "ana@acme.com", "Ana Ruiz <ana@acme.com>" or "ana@acme.com, Ana, Ruiz". */
export function pasted(text: string): ContactIn[] {
  return text.split(/[\n;]+/).flatMap((line): ContactIn[] => {
    const s = line.trim();
    if (!s) return [];
    const angled = /^"?([^"<]*?)"?\s*<([^>]+)>[,\s]*$/.exec(s);
    if (angled) return [{ email: angled[2]!.trim(), ...splitName(angled[1]!) }];
    const parts = s.split(/[,\t]/).map((x) => x.trim()).filter(Boolean);
    if (parts.filter((p) => p.includes("@")).length > 1) return parts.map((email) => ({ email }));
    const [email, first, last] = parts;
    return [{ email: email!, ...(first ? (last ? { first_name: first, last_name: last } : splitName(first)) : {}) }];
  });
}
