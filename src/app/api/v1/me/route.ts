import { logged } from "@/mail/lib/api/log";
import { apiError, keyed } from "@/mail/lib/api/v1";

// Whose key this is: its workspace, plan and scopes. GET with any working key.
async function get(request: Request) {
  const c = await keyed(request, null);
  if ("denied" in c) return c.denied;
  const { data, error } = await c.sb.schema("public").from("workspaces").select("id, name, plan").eq("id", c.workspaceId).maybeSingle();
  if (error || !data) return apiError(c.rid, 500, "server_error", "The workspace couldn't be loaded. Try again.");
  return Response.json({ workspace: { id: data.id, name: data.name }, plan: data.plan, key: { name: c.keyName ?? "", scopes: c.scopes ?? null, test: c.test ?? false }, request_id: c.rid });
}

export const GET = logged("/api/v1/me", get);
