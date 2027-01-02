import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { jsonBody, keyed } from "@/mail/lib/api/v1";
import { emailRow, previewEmail } from "@/mail/lib/emails/designApi";
import { LIMITS } from "@/mail/lib/emails/txInput";

// How a designed email comes out with some data: POST { data? } with emails:read. Nothing is sent or saved.

const isPlain = (v: unknown) => v === null || ["string", "number", "boolean"].includes(typeof v);

async function post_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await keyed(request, "emails:read");
  if ("denied" in c) return c.denied;
  const b = await jsonBody(request);
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const data = b.data ?? {};
  const bad = (message: string) => apiError("validation_error", "invalid_fields", message, { requestId: c.rid, errors: [{ field: "data", message }] });
  if (typeof data !== "object" || Array.isArray(data) || !Object.values(data as object).every(isPlain)) return bad("Pass an object of text, numbers and true or false.");
  const given = Object.entries(data as Record<string, string | number | boolean | null>);
  if (given.length > LIMITS.dataFields) return bad(`Up to ${LIMITS.dataFields} values.`);
  if (given.some(([, v]) => String(v).length > LIMITS.dataValue)) return bad(`Up to ${LIMITS.dataValue} characters a value.`);
  try {
    const row = await emailRow(c.sb, c.workspaceId, (await params).id);
    if (!row) return apiError("not_found_error", "email_not_found", "No email has this ID.", { requestId: c.rid });
    const p = await previewEmail(c.sb, c.workspaceId, row, Object.fromEntries(given.flatMap(([k, v]) => (v === null ? [] : [[k, String(v)]]))));
    if ("error" in p) return apiError("conflict_error", "email_empty", p.error, { requestId: c.rid });
    return apiJson({ ...p, request_id: c.rid }, { requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const POST = logged("/api/v1/emails/{id}/preview", post_);
