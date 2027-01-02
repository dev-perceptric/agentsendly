import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { keyed } from "@/mail/lib/api/v1";
import { domainsOf } from "@/mail/lib/email/domainApi";

// One sending domain and its DNS records, by its ID or its name. GET with domains:read.
async function get_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await keyed(request, "domains:read");
  if ("denied" in c) return c.denied;
  try {
    const [d] = await domainsOf(c.sb, c.workspaceId, (await params).id);
    return d ? apiJson({ ...d, request_id: c.rid }, { requestId: c.rid }) : apiError("not_found_error", "not_found", "This workspace has no such domain.", { requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const GET = logged("/api/v1/domains/{id}", get_);
