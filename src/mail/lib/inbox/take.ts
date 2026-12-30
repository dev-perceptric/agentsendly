// A reply that came in goes to the webhooks and the Inbox (mail.inbox_take), its files to the private "inbox" bucket
// first. Each step can be repeated: Amazon sends a notification again when an answer took too long.

import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { dbError } from "../errors.ts";
import type { Parsed } from "../email/replies.ts";

export const INBOX_BUCKET = "inbox";

/** How many webhooks were told. Throws when any of it failed. */
export async function takeReply(db: SupabaseClient, send: string, ref: string, r: Parsed): Promise<number> {
  const paths: string[] = [];
  let files: { name: string; type: string; size: number; path: string }[] = [];
  if (r.files.length) {
    const { data: ws, error } = await db.rpc("inbox_wants", { p_message: send, p_auto: r.reply.auto });
    if (error) throw dbError(error);
    if (typeof ws === "string") {
      // The same email always lands in the same place, however often it comes.
      const dir = `${ws}/${createHash("sha256").update(`${send}:${r.reply.message_id ?? ref}`).digest("hex").slice(0, 32)}`;
      files = r.files.map((f, i) => ({ name: f.name.slice(0, 200), type: f.type.slice(0, 200), size: f.size, path: `${dir}/${i}` }));
      for (const [i, f] of files.entries()) {
        // Never as what it says it is: a page someone sent must not open as one on our storage's address.
        const up = await db.storage.from(INBOX_BUCKET).upload(f.path, r.files[i]!.content, { contentType: "application/octet-stream", upsert: true });
        if (up.error) throw new Error(`inbox file: ${up.error.message}`);
        paths.push(f.path);
      }
    }
  }
  const { data, error } = await db.rpc("inbox_take", { p_message: send, p_ref: ref, p_reply: r.reply, p_kept: { refs: r.refs, files } });
  if (error) throw dbError(error);
  const done = data as { told: number; kept: boolean };
  if (!done.kept && paths.length) await db.storage.from(INBOX_BUCKET).remove(paths);
  return done.told;
}
