import type { SupabaseClient } from "@supabase/supabase-js";
import { invalidate, must, useQuery } from "@/mail/components/app/ui";

export type Tab = "open" | "mine" | "done" | "spam";
export type Row = { id: string; email: string; name: string | null; subject: string; state: "open" | "done" | "spam"; waiting: boolean; last_text: string; last_at: string; assignee: string | null };
export type InboxList = { on: boolean; any: boolean; open: number; mine: number; rows: Row[] };
export type InboxFile = { id: string; name: string; type: string | null; size: number; kept: boolean };
export type Item = {
  id: string;
  kind: "in" | "out" | "note";
  author: string | null;
  from_email: string | null;
  from_name: string | null;
  to_email: string | null;
  subject: string;
  text: string;
  html: string | null;
  verified: boolean;
  spam: boolean;
  auto: boolean;
  created_at: string;
  message_id: string | null;
  status: string | null;
  error: string | null;
  skip_reason: string | null;
  files: InboxFile[];
};
export type Conversation = {
  conversation: Row & { to_email: string; from_email: string; from_name: string | null };
  /** The email they answered; null once it's gone. */
  first: { id: string; email_id: string; kind: string; name: string; subject: string; at: string; campaign: string | null; automation: string | null } | null;
  items: Item[];
  contact: { id: string; email: string; first_name: string | null; last_name: string | null; company: string | null; title: string | null; lists: string[] } | null;
  blocked: string | null;
};
export type Mate = { id: string; email: string };

export const PAGE = 50;
export const readList = async (sb: SupabaseClient, ws: string, tab: Tab, q: string, after?: Row) =>
  must(await sb.rpc("inbox_list", { p_ws: ws, p_tab: tab, p_q: q, p_before: after?.last_at ?? null, p_before_id: after?.id ?? null, p_limit: PAGE })) as InboxList;
export const useConversation = (sb: SupabaseClient, ws: string, id: string) => useQuery(`inbox_one:${ws}:${id}`, async () => ({ got: must(await sb.rpc("inbox_get", { p_ws: ws, p_id: id })) as Conversation | null }), { staleMs: 0 });
export const useTeam = (sb: SupabaseClient, ws: string) => useQuery(`inbox_team:${ws}`, async () => must(await sb.rpc("workspace_people", { p_ws: ws })) as Mate[]);
/** Whether answers to campaigns and automations come to the Inbox. */
export const useInboxOn = (sb: SupabaseClient, ws: string) => useQuery(`inbox_on:${ws}`, async () => ({ on: !!(must(await sb.from("send_settings").select("inbox_on").eq("workspace_id", ws).maybeSingle()) as { inbox_on: boolean } | null)?.inbox_on }));
/** Which new answers this person gets an email about. */
export type Wants = "all" | "mine" | "none";
export const WANTS: { value: Wants; label: string; said: string }[] = [
  { value: "all", label: "Email me new answers", said: "You'll get an email when someone answers" },
  { value: "mine", label: "Email me only mine", said: "You'll get an email about your own conversations" },
  { value: "none", label: "Don't email me", said: "No more emails about new answers" },
];
export const useInboxNotify = (sb: SupabaseClient, ws: string) => useQuery(`inbox_notify:${ws}`, async () => ({ wants: must(await sb.rpc("inbox_notify_get", { p_ws: ws })) as Wants | null }));
/** After anything changes, the list and the open conversation read again. */
export const inboxChanged = () => invalidate((k) => k.startsWith("inbox_"));

/** A teammate's name in a row: what comes before the @. */
export const mateName = (id: string | null, team: Mate[] | null, me: string) => (!id ? "" : id === me ? "You" : (team?.find((m) => m.id === id)?.email.split("@")[0] ?? "Someone who left"));
