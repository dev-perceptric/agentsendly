import { logged } from "@/mail/lib/api/log";
import { readPageCursor } from "@/mail/lib/api/cursor";
import { apiError, keyed, limitOf } from "@/mail/lib/api/v1";
import { HookError, hookEvents } from "@/mail/lib/webhooks/api";

// Every endpoint's sends of the last 30 days, newest first (T4): GET ?endpoint=&status=&cursor=&limit=. webhooks:read.
async function get(request: Request) {
  const c = await keyed(request, "webhooks:read");
  if ("denied" in c) return c.denied;
  const q = new URL(request.url).searchParams;
  const cursor = q.get("cursor");
  const before = cursor ? readPageCursor(cursor) : null;
  if (cursor && !before) return apiError(c.rid, 400, "invalid_cursor", "Use the next_cursor of the page before.");
  try {
    return Response.json(await hookEvents(c.sb, c.workspaceId, { endpoint: q.get("endpoint"), status: q.get("status"), before, limit: limitOf(q) }));
  } catch (e) {
    return e instanceof HookError ? apiError(c.rid, e.status, e.code, e.message) : apiError(c.rid, 500, "server_error", "Something went wrong. Try again.");
  }
}

export const GET = logged("/api/v1/webhook-events", get);
