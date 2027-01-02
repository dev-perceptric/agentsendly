import { jsonBody } from "@/mail/lib/body";
import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { keyed, PEOPLE_PER_MINUTE } from "@/mail/lib/api/v1";
import type { ApiCaller } from "@/mail/lib/apiAuth";
import type { Scope } from "@/mail/lib/apiKeys";
import { validAddress } from "@/mail/lib/email/mime";
import { dbError } from "@/mail/lib/errors";
import { logged } from "@/mail/lib/api/log";
import { isUuid } from "@/mail/lib/uuid";

// The people campaigns go to.
//   GET    ?list=<id>&email=<address>&limit=<1-500>&cursor=<email>   with contacts:read
//   POST   { contacts: [{ email, first_name, ... }], list }   with contacts:write: adds new people and updates the rest
//   DELETE ?email=ana@example.com   with contacts:write
// A test key checks the call and changes nobody.
const MAX = 500;
const ADD_MAX = 1000;

/** The caller and the request id, or the answer that refuses them: no key, no scope, or too many calls this minute. */
async function begin(request: Request, scope: Scope): Promise<{ c: ApiCaller; rid: string } | { denied: Response }> {
  const c = await keyed(request, scope, PEOPLE_PER_MINUTE);
  return "denied" in c ? c : { c, rid: c.rid };
}
const fail = (e: unknown, rid: string) => apiFail(e, { requestId: rid });
const badField = (field: string, message: string, rid: string) => apiError("validation_error", "invalid_fields", message, { requestId: rid, errors: [{ field, message }] });

type Row = { id: string; email: string; first_name: string | null; last_name: string | null; company: string | null; title: string | null; fields: Record<string, string>; created_at: string };

async function get_(request: Request) {
  const v = await begin(request, "contacts:read");
  if ("denied" in v) return v.denied;
  const p = new URL(request.url).searchParams;
  const limit = Math.min(MAX, Math.max(1, Number(p.get("limit")) || 100));
  const list = p.get("list");
  if (list && !isUuid(list)) return badField("list", "Pass a list's ID, from GET /api/v1/lists.", v.rid);
  const cols = "id, email, first_name, last_name, company, title, fields, created_at";
  let q = v.c.sb.from("contacts").select(list ? `${cols}, list_members!inner(list_id)` : cols).eq("workspace_id", v.c.workspaceId);
  if (list) q = q.eq("list_members.list_id", list);
  const email = p.get("email");
  if (email) q = q.eq("email", email.trim().toLowerCase());
  const cursor = p.get("cursor");
  if (cursor) q = q.gt("email", cursor.toLowerCase());
  const { data, error } = await q.order("email").limit(limit + 1);
  if (error) return fail(dbError(error), v.rid);
  const rows = (data ?? []) as unknown as Row[];
  const page = rows.slice(0, limit);
  const blocked = await v.c.sb.from("suppressions").select("email_clean").eq("workspace_id", v.c.workspaceId).in("email_clean", page.map((r) => r.email));
  if (blocked.error) return fail(dbError(blocked.error), v.rid);
  const off = new Set((blocked.data ?? []).map((b) => b.email_clean as string));
  return apiJson(
    {
      data: page.map((r) => ({ id: r.id, email: r.email, first_name: r.first_name, last_name: r.last_name, company: r.company, title: r.title, fields: r.fields, subscribed: !off.has(r.email), created_at: r.created_at })),
      next_cursor: rows.length > limit ? page[page.length - 1]!.email : null,
      request_id: v.rid,
    },
    { requestId: v.rid },
  );
}

async function post_(request: Request) {
  const v = await begin(request, "contacts:write");
  if ("denied" in v) return v.denied;
  const b = (await jsonBody(request)) as { contacts?: unknown; list?: unknown } | null;
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: v.rid });
  const people = b.contacts;
  if (!Array.isArray(people) || !people.length) return badField("contacts", "Pass contacts: a list of { email }.", v.rid);
  if (people.length > ADD_MAX) return badField("contacts", `Up to ${ADD_MAX} contacts a call.`, v.rid);
  if (b.list != null && !isUuid(b.list)) return badField("list", "Pass a list's ID, from GET /api/v1/lists.", v.rid);
  const errors = people.flatMap((x, i) => {
    const e = (x as { email?: unknown } | null)?.email;
    return typeof e === "string" && validAddress(e.trim().toLowerCase()) ? [] : [{ field: `contacts[${i}].email`, message: "Check this address." }];
  });
  if (errors.length) return apiError("validation_error", "invalid_fields", "Check the addresses.", { requestId: v.rid, errors: errors.slice(0, 100) });
  if (b.list != null) {
    const on = await v.c.sb.from("lists").select("id").eq("workspace_id", v.c.workspaceId).eq("id", b.list).maybeSingle();
    if (on.error) return fail(dbError(on.error), v.rid);
    if (!on.data) return badField("list", "No list has this ID. GET /api/v1/lists has them.", v.rid);
  }
  if (v.c.test) return apiJson({ added: 0, updated: 0, unsubscribed: 0, skipped: 0, test: true, request_id: v.rid }, { status: 201, requestId: v.rid });
  const { data, error } = await v.c.sb.rpc("contacts_import", { p_ws: v.c.workspaceId, p_source: "api", p_list: b.list ?? null, p_rows: people });
  if (error) return fail(dbError(error), v.rid);
  const r = data as { added: number; updated: number; unsubscribed: number; invalid: number };
  return apiJson({ added: r.added, updated: r.updated, unsubscribed: r.unsubscribed, skipped: r.invalid, test: false, request_id: v.rid }, { status: 201, requestId: v.rid });
}

async function delete_(request: Request) {
  const v = await begin(request, "contacts:write");
  if ("denied" in v) return v.denied;
  const email = (new URL(request.url).searchParams.get("email") ?? "").trim().toLowerCase();
  if (!validAddress(email)) return badField("email", "Pass ?email=.", v.rid);
  const people = v.c.sb.from("contacts");
  const { data, error } = await (v.c.test ? people.select("id") : people.delete().select("id")).eq("workspace_id", v.c.workspaceId).eq("email", email);
  if (error) return fail(dbError(error), v.rid);
  if (!data?.length) return apiError("not_found_error", "not_found", "No contact has this address.", { requestId: v.rid });
  return apiJson({ deleted: true, email, test: !!v.c.test, request_id: v.rid }, { requestId: v.rid });
}

export const GET = logged("/api/v1/contacts", get_);
export const POST = logged("/api/v1/contacts", post_);
export const DELETE = logged("/api/v1/contacts", delete_);
