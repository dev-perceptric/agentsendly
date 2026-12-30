import { bodyOf } from "@/mail/lib/body";
import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { INBOX_BUCKET } from "@/mail/lib/inbox/take";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";

// A file someone sent with an answer: a link that downloads it and works for a minute.
//   POST { workspaceId, id } → { url }

const LINK_S = 60;

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; id?: unknown };
  if (!(await roleIn(auth, b.workspaceId))) return bad("Workspace not found.", 404);
  if (typeof b.id !== "string" || !isUuid(b.id)) return bad("File not found.", 404);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const { data, error } = await db.from("inbox_files").select("name, path").eq("workspace_id", b.workspaceId as string).eq("id", b.id).maybeSingle();
  if (error) return fail(dbError(error));
  const f = data as { name: string; path: string | null } | null;
  if (!f?.path) return bad("File not found.", 404);
  const link = await db.storage.from(INBOX_BUCKET).createSignedUrl(f.path, LINK_S, { download: f.name });
  return link.data ? Response.json({ url: link.data.signedUrl }) : bad("Try again in a moment.", 503);
}
