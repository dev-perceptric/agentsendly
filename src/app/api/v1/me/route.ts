import { logged } from "@/mail/lib/api/log";
import { apiError } from "@/mail/lib/api/v1";
import { requireKey } from "@/mail/lib/apiAuth";
import { requestId } from "@/mail/lib/api/errors";

// Whose key this is: its workspace, plan and scopes. GET with any working key.
async function get(request: Request) {
  const rid = requestId(request);
  const c = await requireKey(request, { shape: "v2", requestId: rid });
  if ("denied" in c) return c.denied;
  const { data, error } = await c.sb.schema("public").from("workspaces").select("id, name, plan").eq("id", c.workspaceId).maybeSingle();
  if (error || !data) return apiError(rid, 500, "server_error", "The workspace couldn't be loaded. Try again.");
  return Response.json({ workspace: { id: data.id, name: data.name }, plan: data.plan, key: { name: c.keyName ?? "", scopes: c.scopes ?? null, test: c.test ?? false }, request_id: rid });
}

export const GET = logged("/api/v1/me", get);
