import type { SupabaseClient } from "@supabase/supabase-js";
import type { Rule } from "@/mail/lib/contacts/rules";
import { invalidate, must, useQuery } from "@/mail/components/app/ui";

export type List = { id: string; name: string; people: number; updated_at: string };
/** `people` is null when the rule names a list that was deleted. */
export type Segment = { id: string; name: string; rule: Rule; people: number | null; updated_at: string };
export type Overview = { people: number; subscribed: number; fields: string[]; lists: List[]; segments: Segment[] };
export type Person = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  title: string | null;
  fields: Record<string, string>;
  source: string;
  created_at: string;
  blocked: string | null;
};

export const useAudience = (sb: SupabaseClient, ws: string) => useQuery(`audience:${ws}`, async () => must(await sb.rpc("audience_overview", { p_ws: ws })) as Overview);
/** What campaigns and automations can be about; `off` is how many people turned it off. */
export type Topic = { id: string; name: string; description: string; off: number };
export const useTopics = (sb: SupabaseClient, ws: string) => useQuery(`audience:${ws}:topics`, async () => must(await sb.rpc("topics_overview", { p_ws: ws })) as Topic[]);
/** After people, lists or segments change, every screen that shows them reads again. */
export const audienceChanged = () => invalidate((k) => k.startsWith("audience:") || k.startsWith("people:") || k.startsWith("person:") || k.startsWith("campaign") || k.startsWith("automation"));

export const fullName = (p: Pick<Person, "first_name" | "last_name">) => [p.first_name, p.last_name].filter(Boolean).join(" ");
/** Why an address gets no campaigns, or null when it does. */
export const BLOCKED: Record<string, { label: string; tone: "red" | "gray" }> = {
  unsubscribed: { label: "Unsubscribed", tone: "gray" },
  bounced: { label: "Bounced", tone: "red" },
  complained: { label: "Marked as spam", tone: "red" },
  cleaned: { label: "Bounced", tone: "red" },
  manual: { label: "Blocked", tone: "gray" },
};

export const TH = "h-10 px-4 text-left text-[13px] font-medium whitespace-nowrap text-muted";
export const TD = "h-12 px-4 text-[14px]";
export const NUM = "font-mono text-[13px] tabular-nums";
