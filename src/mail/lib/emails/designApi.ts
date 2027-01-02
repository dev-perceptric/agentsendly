import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { applyConditions } from "../design/email/compile.ts";
import { readEmailDoc } from "../design/email/doc.ts";
import { dbError } from "../errors.ts";
import { isUuid } from "../uuid.ts";
import { hasBlocks } from "./designInput.ts";
import { fillData, neededData } from "./merge.ts";
import { sendCheck } from "./sendCheck.ts";
import { buildForSend } from "./server.ts";
import { fillValues } from "./snippets.ts";

// One designed email for the API: its settings and blocks (GET /api/v1/emails/{id}), and how it comes out (preview).

type Row = { slug: string | null; id: string; name: string; subject: string; preheader: string | null; doc: unknown; html: string | null; from_email: string | null; from_name: string | null; reply_to: string | null; updated_at: string };

/** The email by its ID or its row's id, or null. */
export async function emailRow(db: SupabaseClient, ws: string, ref: string): Promise<Row | null> {
  const q = db.from("emails").select("id, slug, name, subject, preheader, doc, html, from_email, from_name, reply_to, updated_at").eq("workspace_id", ws).eq("kind", "transactional").neq("status", "archived").not("slug", "is", null);
  const { data, error } = await (isUuid(ref) ? q.eq("id", ref) : q.eq("slug", ref.toLowerCase())).maybeSingle();
  if (error) throw dbError(error);
  return data as Row | null;
}

const dataOf = (r: Pick<Row, "subject" | "preheader" | "doc" | "html">) => neededData(r.subject, r.preheader ?? "", r.doc ? JSON.stringify(r.doc) : (r.html ?? ""));

export const emailView = (r: Row) => ({
  id: r.slug, name: r.name, subject: r.subject, preheader: r.preheader ?? "", from: r.from_email, from_name: r.from_name, reply_to: r.reply_to,
  data: dataOf(r), design: r.doc ? readEmailDoc(r.doc, { allowHtml: true }) : null, updated_at: r.updated_at,
});

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Preview = { subject: string; preheader: string; html: string; text: string; missing_data: string[]; problems: string[]; warnings: string[] };

/**
 * The email as it comes out with this data. A value nobody gave stays as {{name}} and is listed in missing_data.
 * `problems` stop a real send. Links aren't tracked and the unsubscribe link goes nowhere.
 */
export async function previewEmail(db: SupabaseClient, ws: string, r: Row, data: Record<string, string>): Promise<Preview | { error: string }> {
  const doc = readEmailDoc(r.doc ?? {}, { allowHtml: true });
  if (!hasBlocks(doc)) return { error: "This email is empty. Design it first." };
  const built = await buildForSend(db, ws, doc);
  if ("error" in built) return built;
  const missing = neededData(r.subject, built.preheader, built.html, built.text).filter((k) => !data[k]);
  const vars: Record<string, string> = { ...data, ...Object.fromEntries(missing.map((k) => [k, `{{${k}}}`])) };
  const html = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, esc(v)]));
  const out = (body: string, asHtml: boolean) =>
    fillData(
      fillValues(applyConditions(body, vars), vars, asHtml).replace(/\{\{(unsubscribe_url|preferences_url)\}\}/g, "#").replace(/\{\{company_address\}\}/g, ""),
      asHtml ? html : vars,
    );
  const check = sendCheck(doc, r.subject);
  return { subject: fillData(r.subject, vars), preheader: fillData(built.preheader, vars), html: out(built.html, true), text: out(built.text, false), missing_data: missing, problems: check.stops, warnings: check.warns };
}
