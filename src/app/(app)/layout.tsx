import { MailHost } from "@/components/MailHost";
import { PolicyNotice } from "@/components/PolicyNotice";
import { RailScript } from "@/components/Sidebar";
import { Shell } from "@/components/Shell";
import { pendingFor } from "@/lib/policies";
import { canManage, getCtx } from "@/lib/session";
import { welcomeOpen } from "@/lib/welcome";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getCtx();
  const [policy, setup] = await Promise.all([pendingFor(ctx.userId), welcomeOpen(ctx)]);
  return (
    <MailHost key={ctx.workspaceId} ws={{ id: ctx.workspaceId, name: ctx.workspaceName, features: [] }} role={canManage(ctx.role) ? "owner" : "member"} collab={process.env.COLLAB_URL?.trim() || null}>
      <RailScript />
      <Shell
        side={{ name: ctx.name, email: ctx.email, workspace: ctx.workspaceName, workspaceId: ctx.workspaceId, workspaces: ctx.workspaces, setup }}
        notice={policy.pending.length ? <PolicyNotice pending={policy.pending} first={policy.first} /> : null}
      >
        {children}
      </Shell>
    </MailHost>
  );
}
