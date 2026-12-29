// Compiling an email on the server with its brand kit: the kit the document names, else the workspace's first; its
// published styles for real sends, its draft for a test. Callers store or send the result as it is.

import type { SupabaseClient } from "@supabase/supabase-js";
import { designFonts, fontUrl, tokenFonts } from "../fonts.ts";
import { readSystem } from "../model.ts";
import { compileEmail, type Compiled } from "./compile.ts";
import type { EmailDoc } from "./doc.ts";
import { emailTokens } from "./look.ts";
import { isUuid } from "../../uuid.ts";

export type KitRow = { id: string; tokens: unknown; logo_url: string | null; design?: unknown; design_live?: unknown; book_name?: string | null; brand_name?: string | null };

const KIT_COLS = "id, tokens, logo_url, design, design_live, book_name:book->>name";

/**
 * The workspace's brand kits, its brand first. With `ids` (the kits the emails name), only those and the brand (the
 * fallback in compileWithKit) are kept. Never cached: kits change in the browser, and a send must use what the person
 * just saved.
 */
export async function loadKits(db: SupabaseClient, workspaceId: string, ids?: (string | undefined)[]): Promise<KitRow[]> {
  const [w, all] = await Promise.all([
    db.rpc("workspace_name", { p_ws: workspaceId }),
    db.from("brand_kits").select(KIT_COLS).eq("workspace_id", workspaceId).order("created_at"),
  ]);
  // The name an email without a logo shows: its styles' own, else the workspace's.
  const team = typeof w.data === "string" ? w.data.trim() || null : null;
  if (!all.data?.length) return team ? [{ id: "", tokens: null, logo_url: null, brand_name: team }] : [];
  const list = (all.data as KitRow[]).map((k) => ({ ...k, brand_name: k.book_name?.trim() || team }));
  const named = ids ? new Set(ids.filter((x): x is string => !!x && isUuid(x))) : null;
  // The oldest leads: compileWithKit falls back to it for an email that names none.
  return list.filter((k, i) => i === 0 || !named || named.has(k.id));
}

/** Compile with the document's kit: `live` styles for sends, `draft` for tests. Throws when the compiler does. */
export function compileWithKit(doc: EmailDoc, kits: KitRow[], styles: "live" | "draft"): Compiled {
  const kit = kits.find((k) => k.id === doc.kitId) ?? kits[0];
  const tokens = emailTokens(kit?.tokens);
  const system = readSystem((styles === "live" ? kit?.design_live : kit?.design) ?? {}, tokens);
  return compileEmail(system, doc, { tokens, logo: kit?.logo_url ?? null, brandName: kit?.brand_name ?? null, fontUrl: fontUrl([...designFonts(system, doc.styles ?? null), ...tokenFonts(tokens)]) });
}

export const hasHtmlBlock = (doc: EmailDoc) => doc.sections.some((s) => s.columns.some((c) => c.blocks.some((b) => b.type === "html")));
