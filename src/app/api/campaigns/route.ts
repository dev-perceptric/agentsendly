import { bodyOf } from "@/mail/lib/body";
import { readEmailDoc } from "@/mail/lib/design/email/doc";
import { buildForSend } from "@/mail/lib/emails/server";
import { dbError } from "@/mail/lib/errors";
import { bad, fail } from "@/mail/lib/http";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";

// Sending a campaign, from the app: the design is built here, then handed to the database, which checks the rest and
// queues it (005_campaigns.sql, and 010_goals.sql for an A/B test).
//   POST { workspaceId, id, action: "send", rev, revB?: version B's, at?: ISO time } → { status, people }
//   POST { workspaceId, id, action: "test", to: [addresses] } → { sent: [{ id, to }] }, for an automation's email too

type Row = { doc: unknown; subject: string; draft_rev: number; status: string; sample_data: Record<string, unknown> | null };
const must = <T>(r: { data: T; error: { message: string; code?: string } | null }): T => {
  if (r.error) throw dbError(r.error);
  return r.data;
};
const uuid = (v: unknown) => (typeof v === "string" && isUuid(v) ? v : null);

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; id?: unknown; action?: unknown; rev?: unknown; revB?: unknown; at?: unknown; to?: unknown };
  const [ws, id] = [uuid(b.workspaceId), uuid(b.id)];
  if (!ws || !(await roleIn(auth, ws))) return bad("Workspace not found.", 404);
  if (!id) return bad("Campaign not found.", 404);
  if (b.action !== "send" && b.action !== "test") return bad("Unknown action.");
  const at = b.at === undefined || b.at === null ? null : typeof b.at === "string" ? new Date(b.at) : new Date(NaN);
  if (at && Number.isNaN(at.getTime())) return bad("Check the date and time.");
  if (at && at.getTime() < Date.now()) return bad("Pick a time that hasn't passed.");
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  try {
    const e = must(await db.from("emails").select("doc, subject, draft_rev, status, sample_data").eq("workspace_id", ws).eq("id", id).in("kind", b.action === "test" ? ["broadcast", "journey"] : ["broadcast"]).maybeSingle()) as Row | null;
    if (!e) return bad("Campaign not found.", 404);
    if (e.status !== "draft") return bad("This campaign is not a draft anymore.", 409);
    // What the person looked at is what goes: a change since, to who gets it or to the email, has to be seen first.
    if (b.action === "send" && b.rev !== e.draft_rev) return bad("This campaign changed since you opened it. Look it over, then send.", 409);
    if (!e.doc) return bad("Design the email first.");
    const built = await buildForSend(db, ws, readEmailDoc(e.doc), b.action === "send" ? { subject: e.subject } : undefined);
    if ("error" in built) return bad(built.error);
    const p_build = { rev: e.draft_rev, ...built };
    if (b.action === "test") {
      const to = (Array.isArray(b.to) ? b.to : []).filter((x): x is string => typeof x === "string" && !!x.trim());
      return Response.json({ sent: must(await db.rpc("campaign_test", { p_ws: ws, p_id: id, p_to: to, p_vars: e.sample_data ?? {}, p_build })) });
    }
    // Version B goes through the same checks.
    const c = must(await db.from("campaigns").select("b_email_id").eq("workspace_id", ws).eq("email_id", id).maybeSingle()) as { b_email_id: string | null } | null;
    let other: object | null = null;
    if (c?.b_email_id) {
      const v = must(await db.from("emails").select("doc, subject, draft_rev, status, sample_data").eq("workspace_id", ws).eq("id", c.b_email_id).maybeSingle()) as Row | null;
      if (!v || b.revB !== v.draft_rev) return bad("This campaign changed since you opened it. Look it over, then send.", 409);
      if (!v.doc) return bad("Design version B first.");
      const made = await buildForSend(db, ws, readEmailDoc(v.doc), { subject: v.subject });
      if ("error" in made) return bad(`Version B: ${made.error}`);
      other = { rev: v.draft_rev, ...made };
    }
    return Response.json(must(await db.rpc("campaign_send", { p_ws: ws, p_id: id, p_by: auth.user.id, p_send_at: at?.toISOString() ?? null, p_build: other ? { ...p_build, b: other } : p_build })));
  } catch (e) {
    return fail(e);
  }
}
