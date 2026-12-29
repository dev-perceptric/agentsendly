import { apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { dbError } from "@/mail/lib/errors";
import { neededData } from "@/mail/lib/emails/merge";
import { begin } from "@/mail/lib/emails/txApi";

// The workspace's emails, by the ID a send takes, with the {{data}} each one uses. GET with emails:read. A workspace has
// up to 200, so there are no pages.
type Row = { slug: string; name: string; subject: string; preheader: string | null; doc: unknown; html: string | null; updated_at: string };

async function get_(request: Request) {
  const v = await begin(request, "emails:read");
  if ("denied" in v) return v.denied;
  const { data, error } = await v.c.sb.from("emails").select("slug, name, subject, preheader, doc, html, updated_at").eq("workspace_id", v.c.workspaceId).eq("kind", "transactional").neq("status", "archived").not("slug", "is", null).order("created_at");
  if (error) return apiFail(dbError(error), { requestId: v.rid });
  const rows = (data ?? []) as Row[];
  return apiJson(
    { data: rows.map((r) => ({ id: r.slug, name: r.name, subject: r.subject, data: neededData(r.subject, r.preheader ?? "", r.doc ? JSON.stringify(r.doc) : (r.html ?? "")), updated_at: r.updated_at })), request_id: v.rid },
    { requestId: v.rid },
  );
}

export const GET = logged("/api/v1/emails", get_);
