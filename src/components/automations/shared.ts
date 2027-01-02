import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { must, postJson, useQuery } from "@/mail/components/app/ui";
import type { AutoEmail } from "@/mail/lib/automations/ready";
import type { Body, Step, Trigger } from "@/mail/lib/automations/steps";
import { savesDone } from "@/mail/lib/emails/leaving";

type Status = "draft" | "live" | "paused";
export type AutomationRow = { id: string; name: string; status: Status; paused_why: string | null; trigger: Trigger; created_at: string; updated_at: string; steps: number; inside: number; entered: number; sent: number; delivered: number; opened: number; clicked: number };
export type Automation = {
  id: string;
  name: string;
  status: Status;
  paused_why: string | null;
  draft: Body;
  draft_rev: number;
  live_version: number | null;
  live_body: Body | null;
  live_revs: Record<string, number>;
  emails: AutoEmail[];
};
export type StepStats = { reached: number; here: number; yes: number; no: number; sent: number; delivered: number; opened: number; clicked: number; bounced: number; unsubscribed: number; converted: number; value: number; yes_converted: number; yes_value: number; no_converted: number; no_value: number };
export type Stats = { entered: number; inside: number; done: number; left: number; /** Times through that reached the goal, and what they add up to. */ converted: number; value: number; steps: Record<string, StepStats> };
export type Run = { id: string; email: string; name: string | null; status: "active" | "done" | "left" | "failed"; why: string | null; waits: "email" | "time" | "click" | null; entered_at: string; ended_at: string | null; next_at: string | null; step: Step | null };
export type SeenEvent = { name: string; times: number; last_at: string; props: string[] };
export type Hook = { id: string; name: string; active: boolean };

export const useAutomations = (sb: SupabaseClient, ws: string) => useQuery(`automations:${ws}`, async () => must(await sb.rpc("automations_overview", { p_ws: ws })) as AutomationRow[], { staleMs: 0 });
/** One automation, once the editor's last save is in. `gone` when it was deleted. */
export function useAutomation(sb: SupabaseClient, ws: string, id: string) {
  const q = useQuery(`automation:${ws}:${id}`, async () => (await savesDone(), { a: must(await sb.rpc("automation_get", { p_ws: ws, p_id: id })) as Automation | null }), { staleMs: 0 });
  return { data: q.data?.a ?? null, gone: !!q.data && !q.data.a, error: q.error, reload: q.reload };
}
export const useStats = (sb: SupabaseClient, ws: string, id: string, on: boolean) => useQuery(on ? `automation_stats:${ws}:${id}` : null, async () => must(await sb.rpc("automation_stats", { p_ws: ws, p_id: id })) as Stats, { staleMs: 0 });
export const useSeenEvents = (sb: SupabaseClient, ws: string) => useQuery(`automation_events:${ws}`, async () => must(await sb.rpc("app_events_seen", { p_ws: ws })) as SeenEvent[]);
/** The workspace's webhooks, named by where they go. */
export const useHooks = (session: Session, ws: string) =>
  useQuery(`automation_hooks:${ws}`, async () => {
    const r = await postJson<{ endpoints: { id: string; host: string; description?: string | null; active: boolean }[] }>(session, "/api/webhooks", { workspaceId: ws, action: "list" });
    return r.endpoints.map((e): Hook => ({ id: e.id, name: e.description || e.host, active: e.active }));
  });
