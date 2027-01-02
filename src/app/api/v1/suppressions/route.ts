import { jsonBody } from "@/mail/lib/body";
import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { keyed, PEOPLE_PER_MINUTE } from "@/mail/lib/api/v1";
import type { ApiCaller } from "@/mail/lib/apiAuth";
import type { Scope } from "@/mail/lib/apiKeys";
import { validAddress } from "@/mail/lib/email/mime";
import { dbError } from "@/mail/lib/errors";
import { logged } from "@/mail/lib/api/log";

// The block list (docs/transactional-newsletter-v4-plan.md T8). Addresses on it get no email.
//   GET    ?limit=<1-500>&cursor=<email>   with blocked:read: { data: [{ email, reason, source, created_at }], next_cursor }
//   POST   { "emails": ["ana@example.com"] } (or "email")   with blocked:write: { added }
//   DELETE ?email=ana@example.com   with blocked:write: { removed }. An unsubscribe is the person's own choice and stays.
// A test key checks the call and blocks or unblocks nobody.
const MAX = 500;
const ADD_MAX = 5000;

/** The caller and the request id, or the answer that refuses them: no key, no scope, or too many calls this minute. */
async function begin(request: Request, scope: Scope): Promise<{ c: ApiCaller; rid: string } | { denied: Response }> {
  const c = await keyed(request, scope, PEOPLE_PER_MINUTE);
  return "denied" in c ? c : { c, rid: c.rid };
}
const fail = (e: unknown, rid: string) => apiFail(e, { requestId: rid });

async function get_(request: Request) {
  const v = await begin(request, "blocked:read");
  if ("denied" in v) return v.denied;
  const p = new URL(request.url).searchParams;
  const limit = Math.min(MAX, Math.max(1, Number(p.get("limit")) || 100));
  let q = v.c.sb.from("suppressions").select("email_clean, reason, source, at").eq("workspace_id", v.c.workspaceId);
  const cursor = p.get("cursor");
  if (cursor) q = q.gt("email_clean", cursor.toLowerCase());
  const { data, error } = await q.order("email_clean").limit(limit + 1);
  if (error) return fail(dbError(error), v.rid);
  const rows = (data ?? []) as { email_clean: string; reason: string; source: string | null; at: string }[];
  const page = rows.slice(0, limit);
  return apiJson(
    { data: page.map((r) => ({ email: r.email_clean, reason: r.reason, source: r.source, created_at: r.at })), next_cursor: rows.length > limit ? page[page.length - 1]!.email_clean : null, request_id: v.rid },
    { requestId: v.rid },
  );
}

async function post_(request: Request) {
  const v = await begin(request, "blocked:write");
  if ("denied" in v) return v.denied;
  const b = (await jsonBody(request)) as { emails?: unknown; email?: unknown } | null;
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: v.rid });
  const raw = Array.isArray(b.emails) ? b.emails : typeof b.email === "string" ? [b.email] : null;
  if (!raw || !raw.length) return apiError("validation_error", "invalid_fields", "Pass emails: a list of addresses.", { requestId: v.rid, errors: [{ field: "emails", message: "Required." }] });
  if (raw.length > ADD_MAX) return apiError("validation_error", "invalid_fields", `Up to ${ADD_MAX} addresses a call.`, { requestId: v.rid, errors: [{ field: "emails", message: `Up to ${ADD_MAX}.` }] });
  const list = raw.map((x) => (typeof x === "string" ? x.trim().toLowerCase() : ""));
  const errors = list.flatMap((x, i) => (validAddress(x) ? [] : [{ field: `emails[${i}]`, message: "Check this address." }]));
  if (errors.length) return apiError("validation_error", "invalid_fields", "Check the addresses.", { requestId: v.rid, errors });
  if (v.c.test) return apiJson({ added: 0, test: true, request_id: v.rid }, { status: 201, requestId: v.rid });
  const { data, error } = await v.c.sb.rpc("suppressions_add", { p_ws: v.c.workspaceId, p_emails: list });
  if (error) return fail(dbError(error), v.rid);
  return apiJson({ added: data as number, test: false, request_id: v.rid }, { status: 201, requestId: v.rid });
}

async function delete_(request: Request) {
  const v = await begin(request, "blocked:write");
  if ("denied" in v) return v.denied;
  const email = (new URL(request.url).searchParams.get("email") ?? "").trim().toLowerCase();
  if (!validAddress(email)) return apiError("validation_error", "invalid_fields", "Pass ?email=.", { requestId: v.rid, errors: [{ field: "email", message: "Check this address." }] });
  // A test key only looks whether there is a block to lift.
  const { data, error } = v.c.test
    ? await v.c.sb.from("suppressions").select("email_clean").eq("workspace_id", v.c.workspaceId).eq("email_clean", email).neq("reason", "unsubscribed").maybeSingle()
    : await v.c.sb.rpc("suppressions_remove", { p_ws: v.c.workspaceId, p_email: email });
  if (error) return fail(dbError(error), v.rid);
  if (!data) return apiError("not_found_error", "not_blocked", "That address isn't blocked.", { requestId: v.rid });
  return apiJson({ removed: true, email, test: !!v.c.test, request_id: v.rid }, { requestId: v.rid });
}

export const GET = logged("/api/v1/suppressions", get_);
export const POST = logged("/api/v1/suppressions", post_);
export const DELETE = logged("/api/v1/suppressions", delete_);
