import { emailsIn, type Body } from "@/mail/lib/automations/steps";
import { bodyOf } from "@/mail/lib/body";
import { readEmailDoc } from "@/mail/lib/design/email/doc";
import { buildForSend } from "@/mail/lib/emails/server";
import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";

// An automation goes live, or takes its changes live: its emails are built here, then handed to the database, which
// checks the rest and freezes them as a version (mail.automation_publish in 006_automations.sql).
//   POST { workspaceId, id, rev, revs: { [email id]: rev } } → { version, was }

type Email = { id: string; name: string; doc: unknown; subject: string; draft_rev: number };
const must = <T>(r: { data: T; error: { message: string; code?: string } | null }): T => {
  if (r.error) throw dbError(r.error);
  return r.data;
};
const uuid = (v: unknown) => (typeof v === "string" && isUuid(v) ? v : null);
const CHANGED = "This automation changed since you opened it. Look it over, then try again.";

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; id?: unknown; rev?: unknown; revs?: unknown };
  const [ws, id] = [uuid(b.workspaceId), uuid(b.id)];
  if (!ws || !(await roleIn(auth, ws))) return bad("Workspace not found.", 404);
  if (!id) return bad("Automation not found.", 404);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  try {
    const a = must(await db.from("automations").select("draft, draft_rev").eq("workspace_id", ws).eq("id", id).neq("status", "archived").maybeSingle()) as { draft: Body; draft_rev: number } | null;
    if (!a) return bad("Automation not found.", 404);
    // What the person looked at is what goes live, in the steps and in every email.
    if (b.rev !== a.draft_rev) return bad(CHANGED, 409);
    const ids = emailsIn(a.draft.steps);
    if (!ids.every(isUuid)) return bad("An email in this automation was deleted.");
    const emails = ids.length ? (must(await db.from("emails").select("id, name, doc, subject, draft_rev").eq("workspace_id", ws).eq("kind", "journey").eq("status", "draft").in("id", ids)) as Email[]) : [];
    if (emails.length < ids.length) return bad("An email in this automation was deleted.");
    const revs = (b.revs ?? {}) as Record<string, unknown>;
    if (emails.some((e) => revs[e.id] !== e.draft_rev)) return bad(CHANGED, 409);
    const builds: Record<string, unknown> = {};
    for (const e of emails) {
      if (!e.doc) return bad(`Design ${e.name} first.`);
      const built = await buildForSend(db, ws, readEmailDoc(e.doc), { subject: e.subject });
      if ("error" in built) return bad(`${e.name}: ${built.error}`);
      builds[e.id] = { rev: e.draft_rev, ...built };
    }
    return Response.json(must(await db.rpc("automation_publish", { p_ws: ws, p_id: id, p_by: auth.user.id, p_rev: a.draft_rev, p_builds: builds })));
  } catch (e) {
    return fail(e);
  }
}
