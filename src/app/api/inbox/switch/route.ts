import { bodyOf } from "@/mail/lib/body";
import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";

// Turns a workspace's Inbox on or off. Through the server, because only it knows whether this server takes email in.
//   POST { workspaceId, on } → { on }

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; on?: unknown };
  if (!(await roleIn(auth, b.workspaceId))) return bad("Workspace not found.", 404);
  if (typeof b.on !== "boolean") return bad("Pick on or off.");
  if (b.on && !process.env.REPLY_DOMAIN?.trim()) return bad("Replies aren't set up on this server.", 503);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const { error } = await db.rpc("inbox_switch", { p_ws: b.workspaceId, p_by: auth.user.id, p_on: b.on });
  return error ? fail(dbError(error)) : Response.json({ on: b.on });
}
