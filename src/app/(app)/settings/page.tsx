import { Page } from "@/components/ui";
import { SettingsView, type SettingsData } from "@/components/SettingsView";
import type { BillingInfo } from "@/components/BillingSection";
import type { MembersInfo } from "@/components/TeamSettings";
import { canManage, getCtx, type Ctx } from "@/lib/session";
import { PLANS, billingReady, getBilling, usageOf, type PlanId } from "@/lib/billing";
import { listInvites, listMembers } from "@/lib/team";
import { listConnectedApps } from "@/lib/oauth/store";
import { appUrl } from "@/lib/appUrl";
import { lastExports } from "@/lib/exports";
import { openTab, type SettingsTab } from "./tabs";

// Settings reads only the open tab's data (`?tab=`). Picking another tab changes the address, so this runs again for
// that one; the actions' revalidatePath("/settings") reads the open tab again.
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const [ctx, { tab: raw }] = await Promise.all([getCtx(), searchParams]);
  // Members who don't run the workspace see only their own account.
  const manager = canManage(ctx.role);
  const data = await load(ctx, openTab(raw, manager));
  return (
    <Page title="Settings">
      <SettingsView name={ctx.workspaceName} timezone={ctx.timezone} data={data} owner={ctx.role === "owner"} email={ctx.email} accountOnly={!manager} />
    </Page>
  );
}

const noExports = { account: null, workspace: null };

async function load(ctx: Ctx, tab: SettingsTab): Promise<SettingsData> {
  switch (tab) {
    case "general":
      // Only owners see Export workspace here.
      return { tab, exports: ctx.role === "owner" ? await lastExports(ctx.userId, ctx.workspaceId, true).catch(() => noExports) : noExports };
    case "account":
      return { tab, exports: await lastExports(ctx.userId, ctx.workspaceId, false).catch(() => noExports) };
    case "members":
      return { tab, team: await membersTab(ctx) };
    case "audit": {
      const members = await listMembers(ctx.workspaceId);
      return { tab, people: members.map((m) => ({ userId: m.userId, name: m.name, email: m.email })) };
    }
    case "apps":
      return { tab, apps: await listConnectedApps(ctx.workspaceId), url: `${appUrl()}/api/mcp` };
    case "billing":
      return { tab, billing: await billingTab(ctx) };
  }
}

async function membersTab(ctx: Ctx): Promise<MembersInfo> {
  const [members, invites] = await Promise.all([listMembers(ctx.workspaceId), listInvites(ctx.workspaceId)]);
  return { me: ctx.userId, members, invites };
}

async function billingTab(ctx: Ctx): Promise<BillingInfo> {
  // If this month's count can't be read, the rest of the tab still shows.
  const [ws, usage] = await Promise.all([getBilling(ctx.workspaceId), usageOf(ctx.workspaceId).catch(() => null)]);
  return {
    plan: ws.plan,
    status: ws.plan_status,
    interval: ws.billing_interval,
    periodEnd: ws.current_period_end,
    paying: ws.plan !== "free" && !!ws.stripe_subscription_id,
    ready: billingReady(),
    usage,
    // The plan they have is always there, even when it isn't sold any more.
    plans: (Object.keys(PLANS) as PlanId[]).filter((p) => PLANS[p].sold || (p === ws.plan && p !== "free")).map((p) => ({ id: p, ...PLANS[p] })),
  };
}
