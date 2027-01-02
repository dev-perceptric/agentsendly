import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { keyed } from "@/mail/lib/api/v1";
import { domainsOf } from "@/mail/lib/email/domainApi";
import { dbError } from "@/mail/lib/errors";

// Look a domain's DNS records up again: POST with domains:write. The worker does it in a few seconds, so the answer is the
// domain as it is now (202), and GET /api/v1/domains/{id} has the result. A test key's call starts nothing.
async function post_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await keyed(request, "domains:write");
  if ("denied" in c) return c.denied;
  try {
    const [d] = await domainsOf(c.sb, c.workspaceId, (await params).id);
    if (!d) return apiError("not_found_error", "not_found", "This workspace has no such domain.", { requestId: c.rid });
    if (!c.test) {
      const { error } = await c.sb.rpc("api_domain_check", { p_ws: c.workspaceId, p_ref: d.id });
      if (error) throw dbError(error);
    }
    return apiJson({ ...d, checking: !c.test, test: !!c.test, request_id: c.rid }, { status: 202, requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const POST = logged("/api/v1/domains/{id}/check", post_);
