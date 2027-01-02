import "server-only";
import { cookies } from "next/headers";
import { canManage, type Ctx } from "./session";
import { adminClient } from "./supabase/server";
import { SEEN_COOKIE, skipCookie, welcomeDone } from "./welcomeRules";

/** Which of the first steps a workspace has done, from what it really has (src/lib/welcomeRules.ts). */
export async function welcomeSteps(workspaceId: string) {
  const db = adminClient().schema("mail");
  const sent = () => db.from("email_messages").select("sent_at").eq("workspace_id", workspaceId).not("provider_id", "is", null).not("sent_at", "is", null);
  const [first, key, domain, real] = await Promise.all([
    sent().order("sent_at").limit(1),
    db.from("api_keys").select("id").eq("workspace_id", workspaceId).is("revoked_at", null).limit(1),
    db.from("sending_domains").select("verified_at, created_at").eq("workspace_id", workspaceId).or("status.eq.verified,tx_ready.is.true"),
    sent().eq("test", false).order("sent_at", { ascending: false }).limit(1),
  ]);
  for (const r of [first, key, domain, real]) if (r.error) throw new Error(r.error.message);
  const ready = (domain.data ?? []).map((d) => (d.verified_at ?? d.created_at) as string).sort();
  return welcomeDone({
    firstSent: (first.data?.[0]?.sent_at as string | undefined) ?? null,
    hasKey: Boolean(key.data?.length),
    domainSince: ready[0] ?? null,
    lastReal: (real.data?.[0]?.sent_at as string | undefined) ?? null,
  });
}

/** Whether setup is still open for this person: they run the workspace, didn't skip it and aren't live. A failed
 *  read never stands between someone and their emails. */
export async function welcomeOpen(ctx: Ctx): Promise<boolean> {
  if (!canManage(ctx.role) || (await cookies()).has(skipCookie(ctx.workspaceId))) return false;
  try {
    return !(await welcomeSteps(ctx.workspaceId))[3];
  } catch (e) {
    console.error("welcome:", e instanceof Error ? e.message : e);
    return false;
  }
}

/** Whether Emails, where everyone lands, should open the first steps instead. */
export const welcomeFirst = async (ctx: Ctx) => !(await cookies()).has(SEEN_COOKIE) && (await welcomeOpen(ctx));
