import type { Tokens } from "@/mail/lib/design/tokens";

/** A workspace's email styles, as the editor reads them. */
export type Kit = { id: string; name: string; tokens: Partial<Tokens>; logo_url: string | null; notes: string[]; source_url: string | null; scan_status: "scanning" | "done" | "failed" | null; scan_error: string | null; scanned_at: string | null; design?: unknown; design_live?: unknown; design_rev?: number; social?: { kind: string; url: string }[] };
