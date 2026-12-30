import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { INBOX_BUCKET } from "@/mail/lib/inbox/take";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";

// DELETE ?workspace=&id= deletes a conversation, its notes and its files for good. Answers that went out stay in Logs.

export async function DELETE(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const q = new URL(request.url).searchParams;
  const [ws, id] = [q.get("workspace"), q.get("id") ?? ""];
  if (!(await roleIn(auth, ws))) return bad("Workspace not found.", 404);
  if (!isUuid(id)) return bad("Conversation not found.", 404);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const { data, error } = await db.rpc("inbox_delete", { p_ws: ws, p_id: id });
  if (error) return fail(dbError(error));
  const paths = (data ?? []) as string[];
  if (paths.length) {
    const gone = await db.storage.from(INBOX_BUCKET).remove(paths);
    if (gone.error) console.error("inbox files left behind", { ws, files: paths.length, error: gone.error.message });
  }
  return Response.json({ ok: true });
}
