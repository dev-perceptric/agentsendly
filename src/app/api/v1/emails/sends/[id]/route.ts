import { apiError, apiJson } from "@/mail/lib/api/errors";
import { isSendType, SEND_TYPES, txCancel, txStatus } from "@/mail/lib/emails/transactional";
import { begin, txFail } from "@/mail/lib/emails/txApi";
import { logged } from "@/mail/lib/api/log";

// One transactional send (docs/transactional-build.md T3, T13). GET with emails:read: its state, subject
// as sent, provider id, tags, data (values over 100 characters shortened) and every event. DELETE with emails:send
// cancels a send that hasn't gone yet (a scheduled one); one that went answers 409.
async function get_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const v = await begin(request, "emails:read");
  if ("denied" in v) return v.denied;
  const type = new URL(request.url).searchParams.get("type") ?? undefined;
  if (type !== undefined && !isSendType(type)) return apiError("validation_error", "invalid_fields", `type is one of ${SEND_TYPES.join(", ")}.`, { requestId: v.rid, errors: [{ field: "type", message: "Unknown type." }] });
  try {
    const s = await txStatus(v.c.sb, v.c.workspaceId, (await params).id, type);
    if (!s) return apiError("not_found_error", "send_not_found", "Send not found.", { requestId: v.rid });
    return apiJson({ ...s, request_id: v.rid }, { requestId: v.rid });
  } catch (e) {
    return txFail(e, v.rid);
  }
}

async function delete_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const v = await begin(request, "emails:send");
  if ("denied" in v) return v.denied;
  try {
    const id = (await params).id;
    if (await txCancel(v.c.sb, v.c.workspaceId, id)) return apiJson({ id, status: "canceled", request_id: v.rid }, { requestId: v.rid });
    const s = await txStatus(v.c.sb, v.c.workspaceId, id);
    if (!s) return apiError("not_found_error", "send_not_found", "Send not found.", { requestId: v.rid });
    return apiError("conflict_error", "already_sent", `This send is ${s.status} and can't be canceled.`, { requestId: v.rid });
  } catch (e) {
    return txFail(e, v.rid);
  }
}

export const GET = logged("/api/v1/emails/sends/{id}", get_);
export const DELETE = logged("/api/v1/emails/sends/{id}", delete_);
