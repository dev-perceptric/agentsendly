import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { jsonBody, keyed } from "@/mail/lib/api/v1";
import { domainsOf } from "@/mail/lib/email/domainApi";
import { sendingHost } from "@/mail/lib/email/domainWords";
import { dbError } from "@/mail/lib/errors";

// The workspace's sending domains. GET with domains:read; POST { domain } adds one with domains:write and starts its first
// check, which makes its DNS records. Removing a domain stops its emails, so that stays in the app. A test key's domain
// is checked and not added.

async function get_(request: Request) {
  const c = await keyed(request, "domains:read");
  if ("denied" in c) return c.denied;
  try {
    return apiJson({ data: await domainsOf(c.sb, c.workspaceId), request_id: c.rid }, { requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

async function post_(request: Request) {
  const c = await keyed(request, "domains:write");
  if ("denied" in c) return c.denied;
  const b = await jsonBody(request);
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const domain = typeof b.domain === "string" ? sendingHost(b.domain) : "";
  if (!domain) return apiError("validation_error", "invalid_fields", "Pass a domain, like acme.com.", { requestId: c.rid, errors: [{ field: "domain", message: "Pass a domain, like acme.com." }] });
  if (c.test) return apiJson({ id: null, domain, ready: false, error: null, records: [], checked_at: null, created_at: null, test: true, request_id: c.rid }, { status: 201, requestId: c.rid });
  try {
    const { data, error } = await c.sb.rpc("api_domain_add", { p_ws: c.workspaceId, p_domain: domain });
    if (error) throw dbError(error);
    const [d] = await domainsOf(c.sb, c.workspaceId, data as string);
    return apiJson({ ...d, test: false, request_id: c.rid }, { status: 201, requestId: c.rid });
  } catch (e) {
    return apiFail(e, { requestId: c.rid });
  }
}

export const GET = logged("/api/v1/domains", get_);
export const POST = logged("/api/v1/domains", post_);
