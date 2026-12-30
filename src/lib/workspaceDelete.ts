import "server-only";
import { adminClient } from "./supabase/server";
import { stripe } from "./billing";
import { enqueue } from "./jobs";
import { accountPlan, deleteWorkspaceWith, type AccountWorkspace } from "./retention";

// Deleting a workspace or an account (rules and order in retention.ts). The request removes everyone's access at
// once; a "workspace_delete" job does the rest, so a slow network or Stripe never holds up the person.

/** Pictures people put in their emails (src/app/api/assets) and files in the Inbox, one folder for each workspace in both. */
const BUCKETS = ["assets", "inbox"];

/** Cancels every live subscription of the workspace's Stripe customer. An already cancelled one counts as done. */
async function cancelBilling(workspaceId: string) {
  const s = stripe();
  if (!s) return;
  const { data, error } = await adminClient().from("workspaces").select("stripe_customer_id, stripe_subscription_id").eq("id", workspaceId).maybeSingle();
  if (error) throw new Error(error.message);
  const subs = new Set<string>();
  if (data?.stripe_subscription_id) subs.add(data.stripe_subscription_id as string);
  if (data?.stripe_customer_id) {
    for await (const sub of s.subscriptions.list({ customer: data.stripe_customer_id as string, status: "all", limit: 100 })) {
      if (sub.status !== "canceled" && sub.status !== "incomplete_expired") subs.add(sub.id);
    }
  }
  for (const id of subs) {
    try {
      await s.subscriptions.cancel(id);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === "resource_missing" || /canceled/i.test(e instanceof Error ? e.message : "")) continue;
      throw e;
    }
  }
}

/** Every file under the workspace's folders in Storage, as "bucket/path". */
async function filesOf(workspaceId: string) {
  return (await Promise.all(BUCKETS.map(async (b) => (await filesIn(b, workspaceId)).map((p) => `${b}/${p}`)))).flat();
}

async function filesIn(bucket: string, workspaceId: string) {
  const db = adminClient();
  const out: string[] = [];
  const dirs = [workspaceId];
  while (dirs.length) {
    const dir = dirs.pop()!;
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await db.storage.from(bucket).list(dir, { limit: 1000, offset });
      if (error) throw new Error(error.message);
      // A folder has no id.
      for (const f of data ?? []) (f.id ? out : dirs).push(`${dir}/${f.name}`);
      if ((data ?? []).length < 1000) break;
    }
  }
  return out;
}

/** The "workspace_delete" job. Throws to retry; a repeat after it finished does nothing. */
export async function runWorkspaceDelete(payload: Record<string, string>) {
  const id = payload.workspaceId;
  if (!id) return;
  const db = adminClient();
  const r = await deleteWorkspaceWith({
    exists: async () => {
      const { data, error } = await db.from("workspaces").select("id").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      return !!data;
    },
    cancelBilling: () => cancelBilling(id),
    domains: async () => {
      const { data, error } = await db.schema("mail").rpc("workspace_domains_remove", { p_ws: id });
      if (error) throw new Error(error.message);
      return Number(data) || 0;
    },
    files: () => filesOf(id),
    removeFiles: async (paths) => {
      for (const b of BUCKETS) {
        const mine = paths.filter((p) => p.startsWith(`${b}/`)).map((p) => p.slice(b.length + 1));
        if (!mine.length) continue;
        const { error } = await db.storage.from(b).remove(mine);
        if (error) throw new Error(error.message);
      }
    },
    deleteRows: async () => {
      const { error } = await db.from("workspaces").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
  });
  if (r.deleted) console.log(`workspace ${id} deleted: ${r.domains} domains, ${r.files} files`);
}

/**
 * Starts deleting a workspace: marks it, turns its API keys off, takes everyone out (members and invites,
 * so the app and connected apps stop working at once) and queues the job.
 */
export async function requestWorkspaceDelete(workspaceId: string) {
  const db = adminClient();
  const { error } = await db.from("workspaces").update({ deleting_at: new Date().toISOString() }).eq("id", workspaceId);
  if (error) throw new Error(error.message);
  const now = new Date().toISOString();
  const { error: k } = await db.schema("mail").from("api_keys").update({ revoked_at: now }).eq("workspace_id", workspaceId).is("revoked_at", null);
  if (k) throw new Error(k.message);
  for (const t of ["members", "invites"]) {
    const { error: e } = await db.from(t).delete().eq("workspace_id", workspaceId);
    if (e) throw new Error(e.message);
  }
  await enqueue("workspace_delete", { workspaceId });
}

/** The workspaces a person belongs to, with how many members and owners each has. */
async function accountWorkspaces(userId: string): Promise<AccountWorkspace[]> {
  const db = adminClient();
  const { data: mine, error } = await db.from("members").select("workspace_id, role, workspaces(name)").eq("user_id", userId);
  if (error) throw new Error(error.message);
  const ids = (mine ?? []).map((m) => m.workspace_id as string);
  if (!ids.length) return [];
  const { data: all, error: e2 } = await db.from("members").select("workspace_id, role").in("workspace_id", ids);
  if (e2) throw new Error(e2.message);
  return (mine ?? []).map((m) => {
    const here = (all ?? []).filter((a) => a.workspace_id === m.workspace_id);
    return {
      workspaceId: m.workspace_id as string,
      name: (m.workspaces as unknown as { name: string } | null)?.name ?? "a workspace",
      role: m.role as string,
      members: here.length,
      owners: here.filter((a) => a.role === "owner").length,
    };
  });
}

/**
 * Deletes a person's account: workspaces where they're the only member go with it, they leave the rest, then their
 * sign-in is deleted. Returns the workspaces that block it (owned, used by others, no other owner) without changing
 * anything.
 */
export async function deleteAccount(userId: string): Promise<{ blockedBy: string[] }> {
  const plan = accountPlan(await accountWorkspaces(userId));
  if (plan.blockedBy.length) return { blockedBy: plan.blockedBy };
  for (const id of plan.deleteWorkspaces) await requestWorkspaceDelete(id);
  const db = adminClient();
  const { error } = await db.from("members").delete().eq("user_id", userId);
  if (error) throw new Error(error.message);
  const { error: e2 } = await db.auth.admin.deleteUser(userId);
  if (e2) throw new Error(e2.message);
  return { blockedBy: [] };
}
