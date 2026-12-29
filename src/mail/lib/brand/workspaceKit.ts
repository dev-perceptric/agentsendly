import type { SupabaseClient } from "@supabase/supabase-js";

// The workspace's styles for its emails: colors, fonts and the look of each part. Each workspace starts with one
// (mail.kit_for, 003_mail.sql); the oldest is the one an email that names none uses.

type Rows<T> = { data: T[] | null; error: { message: string } | null };

export async function kitsBrandFirst<T = Record<string, unknown>>(sb: SupabaseClient, ws: string, cols: string): Promise<Rows<T>> {
  const select = /(^|,\s*)id(\s*,|$)/.test(cols) ? cols : `id, ${cols}`;
  const { data, error } = await sb.from("brand_kits").select(select).eq("workspace_id", ws).order("created_at");
  return { data: (data as unknown as T[] | null) ?? null, error };
}
