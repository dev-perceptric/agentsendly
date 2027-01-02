import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { jsonBody, keyed } from "@/mail/lib/api/v1";
import { emailRow, emailView } from "@/mail/lib/emails/designApi";
import { parseEmail } from "@/mail/lib/emails/designInput";
import { dbError } from "@/mail/lib/errors";
import { neededData } from "@/mail/lib/emails/merge";
import { begin } from "@/mail/lib/emails/txApi";

// The workspace's emails, by the ID a send takes, with the {{data}} each one uses. GET with emails:read. A workspace has
// up to 200, so there are no pages. POST makes one from html or blocks, with emails:write; a test key's is checked and
// not kept.
type Row = { slug: string; name: string; subject: string; preheader: string | null; doc: unknown; html: string | null; updated_at: string };

async function get_(request: Request) {
  const v = await begin(request, "emails:read");
  if ("denied" in v) return v.denied;
  const { data, error } = await v.c.sb.from("emails").select("slug, name, subject, preheader, doc, html, updated_at").eq("workspace_id", v.c.workspaceId).eq("kind", "transactional").neq("status", "archived").not("slug", "is", null).order("created_at");
  if (error) return apiFail(dbError(error), { requestId: v.rid });
  const rows = (data ?? []) as Row[];
  return apiJson(
    { data: rows.map((r) => ({ id: r.slug, name: r.name, subject: r.subject, data: neededData(r.subject, r.preheader ?? "", r.doc ? JSON.stringify(r.doc) : (r.html ?? "")), updated_at: r.updated_at })), request_id: v.rid },
    { requestId: v.rid },
  );
}

async function post_(request: Request) {
  const c = await keyed(request, "emails:write");
  if ("denied" in c) return c.denied;
  const b = await jsonBody(request);
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const parsed = parseEmail(b, true);
  if ("errors" in parsed) return apiError("validation_error", "invalid_fields", parsed.errors[0]!.message, { requestId: c.rid, errors: parsed.errors });
  const { values, notes } = parsed;
  if (c.test) return apiJson({ id: values.slug ?? null, name: values.name, subject: values.subject ?? values.name, design: values.doc ?? null, notes, test: true, request_id: c.rid }, { status: 201, requestId: c.rid });
  try {
    const { data, error } = await c.sb.rpc("api_email_save", { p_ws: c.workspaceId, p_ref: null, p_values: values });
    if (error) throw dbError(error);
    const row = await emailRow(c.sb, c.workspaceId, data as string);
    return apiJson({ ...emailView(row!), notes, test: false, request_id: c.rid }, { status: 201, requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const GET = logged("/api/v1/emails", get_);
export const POST = logged("/api/v1/emails", post_);
