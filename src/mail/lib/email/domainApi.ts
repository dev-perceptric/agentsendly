import type { SupabaseClient } from "@supabase/supabase-js";
import { dbError } from "../errors.ts";
import { recordsFor } from "./dnsTips.ts";
import type { DnsRecord } from "./domains.ts";
import { domainNote } from "./domainWords.ts";

// A sending domain as the API shows it: whether it's ready, and its DNS records in the words a DNS provider asks for them.

type Row = { id: string; domain: string; ready: boolean; records: DnsRecord[] | null; error: string | null; checked_at: string | null; created_at: string };

export const domainView = (d: Row) => ({
  id: d.id, domain: d.domain, ready: d.ready, error: domainNote(d.error) || null,
  records: recordsFor(d.records ?? [], null).map((r) => ({ type: r.type, name: r.name, value: r.value, ...(r.priority ? { priority: Number(r.priority) } : {}), status: r.status, ...(r.seen ? { seen: r.seen } : {}) })),
  checked_at: d.checked_at, created_at: d.created_at,
});

/** The workspace's domains, or the one with this ID or name. */
export async function domainsOf(sb: SupabaseClient, ws: string, ref: string | null = null) {
  const { data, error } = await sb.rpc("api_domains", { p_ws: ws, p_ref: ref });
  if (error) throw dbError(error);
  return ((data ?? []) as Row[]).map(domainView);
}
