import { bodyOf } from "@/mail/lib/body";
import { fromDb } from "@/mail/lib/emails/transactional";
import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { writeAnswer, type Last } from "@/mail/lib/inbox/answer";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";

// An answer from the Inbox. The email is written here; the database checks who it goes to, counts it and queues it with
// the conversation in one step (mail.inbox_answer in 007_inbox.sql). The same key again sends nothing twice.
//   POST { workspaceId, id, to, text, key, done? } → { id }

const uuid = (v: unknown) => (typeof v === "string" && isUuid(v) ? v : null);
const TEXT_MAX = 50_000;
/** Ours, written for the person. The rest are what any send is refused for (fromDb). */
const OURS = /^(Conversation not found|Write your answer first|Up to 50,000 characters|They're not in this conversation|This address is in Blocked, so it can't be written to)$/;

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as Record<string, unknown>;
  const [ws, id, key] = [uuid(b.workspaceId), uuid(b.id), uuid(b.key)];
  if (!ws || !(await roleIn(auth, ws))) return bad("Workspace not found.", 404);
  if (!id) return bad("Conversation not found.", 404);
  if (!key) return bad("Reload the page and try again.");
  const text = typeof b.text === "string" ? b.text.trim() : "";
  const to = typeof b.to === "string" ? b.to.trim().toLowerCase() : "";
  if (!text) return bad("Write your answer first.");
  if (text.length > TEXT_MAX) return bad("Up to 50,000 characters.");
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const domain = process.env.REPLY_DOMAIN?.trim().toLowerCase();
  if (!domain) return bad("Replies aren't set up on this server.", 503);
  try {
    const c = await db.from("inbox_conversations").select("subject").eq("workspace_id", ws).eq("id", id).maybeSingle();
    if (c.error) throw dbError(c.error);
    if (!c.data) return bad("Conversation not found.", 404);
    // The newest one from the person it goes to: that's the message this answers.
    const l = await db.from("inbox_messages").select("from_email, from_name, subject, text, created_at, header_id, refs").eq("conversation_id", id).eq("kind", "in").eq("from_email", to).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (l.error) throw dbError(l.error);
    const last: Last | null = l.data ? { ...l.data, from: l.data.from_email as string, at: l.data.created_at as string } as unknown as Last : null;
    const mail = writeAnswer(text, last, (c.data as { subject: string }).subject);
    const { data, error } = await db.rpc("inbox_answer", {
      p_ws: ws,
      p_by: auth.user.id,
      p_id: id,
      p_key: key,
      p_mail: { to, subject: mail.subject, text, body: { html: mail.html, text: mail.text }, headers: mail.headers, reply_domain: domain },
      p_done: b.done === true,
    });
    if (error) {
      if (OURS.test(error.message)) return bad(`${error.message}.`);
      const e = fromDb(error.message);
      return bad(e.message, e.status);
    }
    return Response.json({ id: (data as { id: string }).id });
  } catch (e) {
    return fail(e);
  }
}
