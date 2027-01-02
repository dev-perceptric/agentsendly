import { apiError, apiJson } from "@/mail/lib/api/errors";
import { isSendType, SEND_TYPES, txList } from "@/mail/lib/emails/transactional";
import { begin, txFail } from "@/mail/lib/emails/txApi";
import { logged } from "@/mail/lib/api/log";

// Sends, newest first: what the app sent, or with ?type=<campaign|automation|all> the others too (docs/transactional-build.md T3): GET with emails:read and
// ?email=<ID>&to=<address>&status=<status>&since=<time>&tag=<name:value>&limit=<1-100>&cursor=<next_cursor>.
const STATUSES = ["queued", "sending", "sent", "delivered", "opened", "clicked", "suppressed", "canceled", "bounced", "complained", "failed"];
const TAG = /^([A-Za-z0-9_-]{1,256}):([A-Za-z0-9_-]{1,256})$/;
const MAX = 100;
async function get_(request: Request) {
  const v = await begin(request, "emails:read");
  if ("denied" in v) return v.denied;
  const { c, rid } = v;
  const p = new URL(request.url).searchParams;
  const status = p.get("status") ?? undefined;
  if (status && !STATUSES.includes(status)) return apiError("validation_error", "invalid_fields", `status is one of ${STATUSES.join(", ")}.`, { requestId: rid, errors: [{ field: "status", message: "Unknown status." }] });
  const type = p.get("type") ?? undefined;
  if (type !== undefined && !isSendType(type)) return apiError("validation_error", "invalid_fields", `type is one of ${SEND_TYPES.join(", ")}.`, { requestId: rid, errors: [{ field: "type", message: "Unknown type." }] });
  const since = p.get("since") ?? undefined;
  if (since && Number.isNaN(Date.parse(since))) return apiError("validation_error", "invalid_fields", "since must be an ISO 8601 time.", { requestId: rid, errors: [{ field: "since", message: "Use an ISO 8601 time." }] });
  // A tag's name and value hold letters, digits, _ and - only, so the first colon is the one between them.
  const tag = p.get("tag") || undefined;
  const [, tagName, tagValue] = tag ? (TAG.exec(tag) ?? []) : [];
  if (tag && !tagName) return apiError("validation_error", "invalid_fields", "tag is a name and a value, like team:billing.", { requestId: rid, errors: [{ field: "tag", message: "Use name:value." }] });
  const limit = Math.min(MAX, Math.max(1, Number(p.get("limit")) || MAX));
  try {
    const page = await txList(c.sb, c.workspaceId, { type, email: p.get("email") ?? undefined, to: p.get("to") ?? undefined, status, since: since ? new Date(since).toISOString() : undefined, tag: tagName ? { name: tagName, value: tagValue! } : undefined, limit, cursor: p.get("cursor") ?? undefined });
    return apiJson({ ...page, request_id: rid }, { requestId: rid });
  } catch (e) {
    return txFail(e, rid);
  }
}

export const GET = logged("/api/v1/emails/sends", get_);
