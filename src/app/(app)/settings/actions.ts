"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { revokeConnectedApp } from "@/lib/oauth/store";
import { redirect, unstable_rethrow } from "next/navigation";
import { WORKSPACE_COOKIE, canManage, getCtx, managerCtx, type Ctx, type Role } from "@/lib/session";
import { deleteAccount, requestWorkspaceDelete } from "@/lib/workspaceDelete";
import { createInvite, removeMember, revokeInvite, setMemberRole } from "@/lib/team";
import { adminClient, userClient } from "@/lib/supabase/server";
import { record } from "@/lib/auditActor";

export async function saveWorkspace(name: string, timezone: string): Promise<{ error?: string }> {
  const ctx = await getCtx();
  if (!name.trim()) return { error: "Enter a name" };
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    return { error: "Unknown time zone" };
  }
  if (!canManage(ctx.role)) return { error: "Only owners and admins can change this" };
  const { data: old } = await adminClient().from("workspaces").select("name, timezone").eq("id", ctx.workspaceId).maybeSingle();
  const { error } = await adminClient().from("workspaces").update({ name: name.trim(), timezone }).eq("id", ctx.workspaceId);
  if (error) return { error: error.message };
  const ws = { type: "workspace", id: ctx.workspaceId, label: name.trim() };
  if (old && old.name !== name.trim()) await record({ workspaceId: ctx.workspaceId, action: "workspace.renamed", target: ws, meta: { from: old.name as string, to: name.trim() } }, ctx);
  if (old && old.timezone !== timezone) await record({ workspaceId: ctx.workspaceId, action: "workspace.settings_changed", target: ws, meta: { setting: "Time zone", from: old.timezone as string, to: timezone } }, ctx);
  revalidatePath("/", "layout");
  return {};
}

/** Sign out and forget the picked workspace, after a delete. */
async function leave(): Promise<never> {
  const jar = await cookies();
  jar.delete(WORKSPACE_COOKIE);
  await (await userClient()).auth.signOut();
  redirect("/login");
}

/** Owners only, with the workspace's name typed. Everyone loses access at once; a job deletes the rest. */
export async function deleteWorkspace(typed: string): Promise<{ error?: string }> {
  try {
    const ctx = await getCtx();
    if (ctx.role !== "owner") return { error: "Only owners can delete the workspace" };
    if (typed.trim() !== ctx.workspaceName.trim()) return { error: "The name doesn't match" };
    await requestWorkspaceDelete(ctx.workspaceId);
    await record({ workspaceId: ctx.workspaceId, action: "workspace.deletion_requested", target: { type: "workspace", id: ctx.workspaceId, label: ctx.workspaceName } }, ctx);
  } catch (e) {
    return fail(e);
  }
  return leave();
}

/** With the person's email typed. Refused while they own a workspace others use and no other owner is left. */
export async function deleteMyAccount(typed: string): Promise<{ error?: string }> {
  try {
    const ctx = await getCtx();
    if (typed.trim().toLowerCase() !== ctx.email.trim().toLowerCase()) return { error: "The email doesn't match" };
    const { blockedBy } = await deleteAccount(ctx.userId);
    if (blockedBy.length) return { error: `Make someone else an owner of ${blockedBy.join(", ")} or delete it first` };
    // In each workspace they were in. The account is gone, so the event keeps only their email.
    for (const w of ctx.workspaces) await record({ workspaceId: w.id, action: "account.deleted", target: { type: "member", label: ctx.email } }, { id: null, kind: "user", label: ctx.email, ip: undefined });
  } catch (e) {
    return fail(e);
  }
  return leave();
}

const fail = (e: unknown) => {
  unstable_rethrow(e);
  return { error: e instanceof Error ? e.message : String(e) };
};

/** Run an owner-or-admin change and refresh every screen (the sidebar shows the workspace). */
async function manage(fn: (ctx: Ctx) => Promise<unknown>): Promise<{ error?: string }> {
  try {
    await fn(await managerCtx());
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/", "layout");
  return {};
}

// Members and invites

export async function invite(email: string, role: Role): Promise<{ error?: string; link?: string; emailed?: boolean }> {
  let out: { link: string; emailed: boolean } | null = null;
  const r = await manage(async (ctx) => {
    out = await createInvite(ctx, { email, role });
  });
  return r.error ? r : out!;
}

export async function withdrawInvite(id: string) {
  return manage((ctx) => revokeInvite(ctx.workspaceId, id));
}
export async function saveMemberRole(userId: string, role: Role) {
  return manage((ctx) => setMemberRole(ctx, userId, role));
}
export async function removeMemberFrom(userId: string, revokeKeys = false) {
  return manage((ctx) => removeMember(ctx, userId, revokeKeys === true));
}

/** Remove an app connected with OAuth (Claude, an MCP client). It stops working at once. */
export async function removeConnectedApp(id: string): Promise<{ error?: string }> {
  try {
    const ctx = await managerCtx();
    await revokeConnectedApp(ctx.workspaceId, id);
    revalidatePath("/settings");
    return {};
  } catch (e) {
    unstable_rethrow(e);
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
