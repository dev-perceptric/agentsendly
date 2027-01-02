import type { SupabaseClient } from "@supabase/supabase-js";
import { invalidate, must, useQuery } from "@/mail/components/app/ui";
import { savesDone } from "@/mail/lib/emails/leaving";
import type { Ab, Version } from "@/mail/lib/campaigns/ab";
import type { Goal } from "@/mail/lib/campaigns/goal";
import type { Audience, Preview, Setup } from "@/mail/lib/campaigns/ready";

type Times = { status: "draft" | "scheduled" | "sending" | "sent"; paused: boolean; send_at: string | null; started_at: string | null; finished_at: string | null; stopped_at: string | null; recipients: number };
export type CampaignRow = Times & { id: string; name: string; subject: string; updated_at: string; sent: number; delivered: number; opened: number; clicked: number; unsubscribed: number; /** Both versions of an A/B test are still out. */ testing: boolean };
export type Counts = { queued: number; sent: number; delivered: number; opened: number; clicked: number; unsubscribed: number; bounced: number; complained: number; skipped: number; failed: number; /** Waiting for the winner of an A/B test. */ held: number; converted: number; value: number };
/** The other version of an A/B test. */
export type VersionB = { id: string; name: string; subject: string; preheader: string | null; doc: unknown; html: string | null; sample_data: Record<string, unknown> | null; draft_rev: number };
export type Campaign = Times & {
  id: string;
  name: string;
  subject: string;
  preheader: string | null;
  audience: Audience;
  paused_why: string | null;
  from_name: string | null;
  from_email: string | null;
  reply_to: string | null;
  doc: unknown;
  html: string | null;
  sample_data: Record<string, unknown> | null;
  draft_rev: number;
  domain_ready: boolean;
  counts: Counts | null;
  goal: Goal | null;
  ab: Ab | null;
  b: VersionB | null;
  /** When the winner is picked; null until the last test email has gone. */
  ab_ends_at: string | null;
  winner: Version | null;
  versions: Partial<Record<Version, Counts>> | null;
  links: { url: string; people: number }[];
};

export const useCampaigns = (sb: SupabaseClient, ws: string) => useQuery(`campaigns:${ws}`, async () => must(await sb.rpc("campaigns_overview", { p_ws: ws })) as CampaignRow[]);
export const useSetup = (sb: SupabaseClient, ws: string) => useQuery(`campaigns_setup:${ws}`, async () => must(await sb.rpc("campaigns_setup", { p_ws: ws })) as Setup);
/** One campaign, once the editor's last save is in. `gone` when it was deleted. */
export function useCampaign(sb: SupabaseClient, ws: string, id: string) {
  const q = useQuery(`campaign:${ws}:${id}`, async () => (await savesDone(), { campaign: must(await sb.rpc("campaign_get", { p_ws: ws, p_id: id })) as Campaign | null }), { staleMs: 0 });
  return { data: q.data?.campaign ?? null, gone: !!q.data && !q.data.campaign, error: q.error, reload: q.reload };
}
export const usePreview = (sb: SupabaseClient, ws: string, a: Audience | undefined) => useQuery(a ? `campaign_preview:${ws}:${JSON.stringify(a)}` : null, async () => must(await sb.rpc("campaign_preview", { p_ws: ws, p_audience: a })) as Preview, { staleMs: 0 });
/** After a campaign or an automation changes, every screen that shows one reads again. */
export const campaignsChanged = () => invalidate((k) => k.startsWith("campaign") || k.startsWith("automation"));

/** What the {{fields}} read in the editor's preview and in a test, for a campaign made here. */
export const sampleOf = (fields: string[]) => ({ ...Object.fromEntries(fields.map((f) => [f, ""])), first_name: "Ana", last_name: "Ruiz", company: "Acme", title: "Founder", email: "ana@example.com" });
