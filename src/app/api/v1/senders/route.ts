import { apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { keyed } from "@/mail/lib/api/v1";
import { dbError } from "@/mail/lib/errors";

// Who the workspace can send as: any address on its ready domains, and the test sender, which reaches only the
// workspace's own people. GET with domains:read.
async function get_(request: Request) {
  const c = await keyed(request, "domains:read");
  if ("denied" in c) return c.denied;
  const { data, error } = await c.sb.rpc("api_senders", { p_ws: c.workspaceId });
  if (error) return apiFail(dbError(error), { requestId: c.rid });
  return apiJson({ ...(data as object), request_id: c.rid }, { requestId: c.rid });
}

export const GET = logged("/api/v1/senders", get_);
