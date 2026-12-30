import { apiFail, apiJson, requestId } from "@/mail/lib/api/errors";
import { requireKey, requireScope } from "@/mail/lib/apiAuth";
import { dbError } from "@/mail/lib/errors";
import { logged } from "@/mail/lib/api/log";

// The workspace's lists, by name, with how many people are on each. At most 200 of them, so one page.
async function get_(request: Request) {
  const rid = requestId(request);
  const c = await requireKey(request, { shape: "v2", requestId: rid });
  if ("denied" in c) return c.denied;
  const no = requireScope(c, "contacts:read", { shape: "v2", requestId: rid });
  if (no) return no;
  const { data, error } = await c.sb.from("lists").select("id, name, created_at, list_members(count)").eq("workspace_id", c.workspaceId).order("name");
  if (error) return apiFail(dbError(error), { requestId: rid });
  const rows = (data ?? []) as unknown as { id: string; name: string; created_at: string; list_members: { count: number }[] }[];
  return apiJson({ data: rows.map((l) => ({ id: l.id, name: l.name, contacts: l.list_members[0]?.count ?? 0, created_at: l.created_at })), request_id: rid }, { requestId: rid });
}

export const GET = logged("/api/v1/lists", get_);
