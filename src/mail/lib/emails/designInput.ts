// The body of POST /api/v1/emails and PATCH /api/v1/emails/{id}, checked. A design comes in as html (or MJML), which is
// read into blocks the same way as Import in the editor, or as the editor's own blocks. Both go through readEmailDoc
// (design/email/doc.ts), so only known blocks, safe links and clean HTML are ever kept. Pure, so unit tests read it.

import type { FieldError } from "../api/errors.ts";
import { EMAIL_LIMITS, newEmailId, readEmailDoc, type EmailDoc } from "../design/email/doc.ts";
import { importAny } from "../design/email/import.ts";

/** What mail.api_email_save takes: only the keys to set. */
export type EmailValues = { slug?: string; name?: string; subject?: string; preheader?: string; doc?: EmailDoc; from_email?: string | null; from_name?: string | null; reply_to?: string | null };
export type ParsedEmail = { values: EmailValues; notes: string[] } | { errors: FieldError[] };

const HTML_MAX = 500_000;
const DOC_MAX = 400_000;
const PREHEADER_MAX = 200;
const LENGTHS = { name: 200, subject: 300, preheader: PREHEADER_MAX, from_name: 80 } as const;
const SLUG = /^[a-z0-9][a-z0-9-]{0,59}$/;
const KNOWN = new Set(["id", "name", "subject", "preheader", "html", "design", "from", "from_name", "reply_to"]);

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
export const hasBlocks = (doc: EmailDoc) => doc.sections.some((s) => s.columns.some((c) => c.blocks.length));
const countBlocks = (doc: EmailDoc) => doc.sections.reduce((n, s) => n + s.columns.reduce((m, c) => m + c.blocks.length, 0), 0);

/** Blocks as someone wrote them, with an id on each part that has none, and the sections and columns around a bare list. */
function withIds(raw: Record<string, unknown>): { doc: Record<string, unknown>; blocks: number } {
  let blocks = 0;
  const own = (x: Record<string, unknown>) => ({ ...x, id: typeof x.id === "string" && x.id ? x.id : newEmailId() });
  const sections = list(raw.sections).filter(isObject).map((s) => {
    const columns = Array.isArray(s.columns) ? s.columns : [{ width: 100, blocks: s.blocks }];
    return own({
      ...s,
      columns: columns.filter(isObject).map((c) => {
        const inside = list(c.blocks);
        blocks += inside.length;
        return own({ ...c, width: c.width ?? Math.round(100 / columns.length), blocks: inside.filter(isObject).map(own) });
      }),
    });
  });
  return { doc: { ...raw, sections }, blocks };
}

function designOf(b: Record<string, unknown>, errors: FieldError[], notes: string[]): { doc: EmailDoc; subject?: string } | null {
  if (b.html !== undefined && b.design !== undefined) {
    errors.push({ field: "design", message: "Pass html or design, not both." });
    return null;
  }
  if (b.html !== undefined) {
    if (typeof b.html !== "string" || !b.html.trim()) errors.push({ field: "html", message: "Pass the email's HTML." });
    else if (b.html.length > HTML_MAX) errors.push({ field: "html", message: "Up to 500,000 characters." });
    else {
      const r = importAny(b.html);
      // Import always adds a footer, so a page with nothing else in it came in empty.
      if (!r.doc.sections.some((s) => s.columns.some((c) => c.blocks.some((x) => x.type !== "footer")))) errors.push({ field: "html", message: "There is nothing to show in this HTML." });
      else {
        notes.push(...r.notes);
        return r;
      }
    }
    return null;
  }
  if (b.design === undefined) return null;
  if (!isObject(b.design)) {
    errors.push({ field: "design", message: "Pass an object with sections." });
    return null;
  }
  const given = withIds(b.design);
  const doc = readEmailDoc(given.doc, { allowHtml: true });
  const left = given.blocks - countBlocks(doc);
  if (!hasBlocks(doc)) errors.push({ field: "design", message: "No blocks we know in it. Each section needs columns, and each column blocks with a type, like heading, text or button." });
  else if (left > 0) notes.push(`${left === 1 ? "1 block was" : `${left} blocks were`} left out. An email holds up to ${EMAIL_LIMITS.blocks} blocks, each with its own ID and a type we know.`);
  return { doc };
}

/** `making` for a new email, which needs a name. */
export function parseEmail(raw: unknown, making: boolean): ParsedEmail {
  if (!isObject(raw)) return { errors: [{ field: "body", message: "Send a JSON object." }] };
  const errors: FieldError[] = [];
  const notes: string[] = [];
  const values: EmailValues = {};
  for (const k of Object.keys(raw)) if (!KNOWN.has(k)) errors.push({ field: k, message: "Not a field of an email." });

  for (const k of ["name", "subject", "preheader", "from_name"] as const) {
    const v = raw[k];
    if (v === undefined) continue;
    if (k === "from_name" && v === null) values.from_name = null;
    else if (typeof v !== "string") errors.push({ field: k, message: "Pass text." });
    else if (v.length > LENGTHS[k]) errors.push({ field: k, message: `Up to ${LENGTHS[k]} characters.` });
    else if ((k === "name" || k === "subject") && !v.trim()) errors.push({ field: k, message: "Can't be empty." });
    else values[k] = v.replace(/[\r\n]+/g, " ").trim();
  }
  for (const [k, to] of [["from", "from_email"], ["reply_to", "reply_to"]] as const) {
    const v = raw[k];
    if (v === undefined) continue;
    if (v !== null && typeof v !== "string") errors.push({ field: k, message: "Pass an address, or null to clear it." });
    else values[to] = v;
  }
  if (making && values.name === undefined && !errors.some((e) => e.field === "name")) errors.push({ field: "name", message: "Name the email." });
  if (raw.id !== undefined) {
    if (!making) errors.push({ field: "id", message: "An email's ID can't change here, because your app sends with it." });
    else if (typeof raw.id !== "string" || !SLUG.test(raw.id)) errors.push({ field: "id", message: "Lowercase letters, digits and dashes, up to 60." });
    else values.slug = raw.id;
  }

  const design = designOf(raw, errors, notes);
  if (design) {
    const doc = values.preheader === undefined ? design.doc : { ...design.doc, settings: { ...design.doc.settings, preheader: values.preheader } };
    if (JSON.stringify(doc).length > DOC_MAX) errors.push({ field: raw.html === undefined ? "design" : "html", message: "This email is too big. Use fewer blocks or shorter text." });
    values.doc = doc;
    values.preheader = doc.settings.preheader;
    if (making && values.subject === undefined && design.subject) values.subject = design.subject.slice(0, LENGTHS.subject);
  }
  if (!errors.length && !Object.keys(values).length) errors.push({ field: "body", message: "Pass something to change." });
  return errors.length ? { errors } : { values, notes };
}
