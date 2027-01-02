import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { jsonBody, keyed, PEOPLE_PER_MINUTE } from "@/mail/lib/api/v1";
import { dbError } from "@/mail/lib/errors";
import { logged } from "@/mail/lib/api/log";

// The workspace's lists, by name, with how many people are on each. At most 200 of them, so one page. GET with
// contacts:read; POST { name } makes one with lists:write. A test key's list is checked and not made.
const NAME_MAX = 80;

async function get_(request: Request) {
  const c = await keyed(request, "contacts:read", PEOPLE_PER_MINUTE);
  if ("denied" in c) return c.denied;
  const { data, error } = await c.sb.from("lists").select("id, name, created_at, list_members(count)").eq("workspace_id", c.workspaceId).order("name");
  if (error) return apiFail(dbError(error), { requestId: c.rid });
  const rows = (data ?? []) as unknown as { id: string; name: string; created_at: string; list_members: { count: number }[] }[];
  return apiJson({ data: rows.map((l) => ({ id: l.id, name: l.name, contacts: l.list_members[0]?.count ?? 0, created_at: l.created_at })), request_id: c.rid }, { requestId: c.rid });
}

async function post_(request: Request) {
  const c = await keyed(request, "lists:write", PEOPLE_PER_MINUTE);
  if ("denied" in c) return c.denied;
  const b = await jsonBody(request);
  if (!b) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name || name.length > NAME_MAX) return apiError("validation_error", "invalid_fields", `Name the list, in up to ${NAME_MAX} characters.`, { requestId: c.rid, errors: [{ field: "name", message: `1 to ${NAME_MAX} characters.` }] });
  if (c.test) return apiJson({ id: null, name, contacts: 0, test: true, request_id: c.rid }, { status: 201, requestId: c.rid });
  const { data, error } = await c.sb.rpc("list_save", { p_ws: c.workspaceId, p_id: null, p_name: name });
  if (error) return apiFail(dbError(error), { requestId: c.rid });
  return apiJson({ id: data as string, name, contacts: 0, test: false, request_id: c.rid }, { status: 201, requestId: c.rid });
}

export const GET = logged("/api/v1/lists", get_);
export const POST = logged("/api/v1/lists", post_);
