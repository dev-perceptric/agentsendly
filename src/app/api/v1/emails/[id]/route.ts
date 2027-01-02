import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { jsonBody, keyed } from "@/mail/lib/api/v1";
import { emailRow, emailView } from "@/mail/lib/emails/designApi";
import { parseEmail } from "@/mail/lib/emails/designInput";
import { dbError } from "@/mail/lib/errors";

// One designed email. GET with emails:read; PATCH changes the fields it's given, with emails:write. A design it replaces
// stays in the email's versions. Archiving an email stays in the app. A test key's change is checked and not kept.

type Ctx = { params: Promise<{ id: string }> };
const missing = (rid: string) => apiError("not_found_error", "email_not_found", "No email has this ID.", { requestId: rid });

async function get_(request: Request, { params }: Ctx) {
  const c = await keyed(request, "emails:read");
  if ("denied" in c) return c.denied;
  try {
    const row = await emailRow(c.sb, c.workspaceId, (await params).id);
    return row ? apiJson({ ...emailView(row), request_id: c.rid }, { requestId: c.rid }) : missing(c.rid);
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

async function patch_(request: Request, { params }: Ctx) {
  const c = await keyed(request, "emails:write");
  if ("denied" in c) return c.denied;
  const b = await jsonBody(request);
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const parsed = parseEmail(b, false);
  if ("errors" in parsed) return apiError("validation_error", "invalid_fields", parsed.errors[0]!.message, { requestId: c.rid, errors: parsed.errors });
  const { values, notes } = parsed;
  try {
    const was = await emailRow(c.sb, c.workspaceId, (await params).id);
    if (!was) return missing(c.rid);
    if (!c.test) {
      const { error } = await c.sb.rpc("api_email_save", { p_ws: c.workspaceId, p_ref: was.id, p_values: values });
      if (error) throw dbError(error);
    }
    const row = c.test ? { ...was, ...values } : await emailRow(c.sb, c.workspaceId, was.id);
    return row ? apiJson({ ...emailView(row), notes, test: !!c.test, request_id: c.rid }, { requestId: c.rid }) : missing(c.rid);
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const GET = logged("/api/v1/emails/{id}", get_);
export const PATCH = logged("/api/v1/emails/{id}", patch_);
