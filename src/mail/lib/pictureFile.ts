import "server-only";
import { hostIsPrivate } from "./privateNet.ts";
import { readLimited } from "./readLimited.ts";
import { safeFetch } from "./safeFetch.ts";

const MAX_BYTES = 5_000_000;
const TIMEOUT_MS = 8000;
const CLIENT_ERROR = 400;
const SERVER_ERROR = 500;

/** A picture from the web, for one pasted into an email, or null when it can't be had. Its bytes are checked by the caller. */
export async function pictureFile(url: string): Promise<{ type: string; bytes: Uint8Array } | null> {
  for (let i = 0; i < 2; i++) {
    try {
      const u = new URL(url);
      if (u.protocol !== "https:" || (await hostIsPrivate(u.hostname))) return null;
      const res = await safeFetch(u, { redirect: "follow", signal: AbortSignal.timeout(TIMEOUT_MS), headers: { "user-agent": "AgentSendly/1.0", accept: "image/*" } });
      // A missing or refused picture won't come on a second try.
      if (res.status >= CLIENT_ERROR && res.status < SERVER_ERROR) return null;
      if (!res.ok) throw new Error(String(res.status));
      const type = (res.headers.get("content-type") ?? "").split(";")[0]!.trim();
      if (!/^image\/(png|jpeg|webp|gif)$/.test(type)) return null;
      const bytes = await readLimited(res, MAX_BYTES);
      return bytes?.length ? { type, bytes } : null;
    } catch {
      if (i === 0) await new Promise((r) => setTimeout(r, 600));
    }
  }
  return null;
}
