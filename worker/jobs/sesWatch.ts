// Watches the Amazon SES account: paused, under review or nearly out of its daily quota stops everyone's email at once,
// so the people who run AgentSendly hear of it (opsAlerts). It looks every 10 minutes and says the same thing again after
// 6 hours. The state goes into the worker's beat, for /api/health.
import { call, type Rpc } from "../../src/mail/lib/jobs.ts";
import type { SesAccount } from "../../src/mail/lib/email/ses.ts";

const AGAIN_MS = 6 * 3_600_000;
/** The share of the daily quota that's worth an email. */
const NEAR = 0.9;
/** At this share nothing more goes out. */
const FULL = 1;

const BAD_KEY = /^(UnrecognizedClient|InvalidClientTokenId|SignatureDoesNotMatch)/;

export type SesState = "ok" | "off" | "key" | "paused" | "review" | "nearly_full" | "full";

export function sesState(a: SesAccount): SesState {
  if (!a.sending || a.enforcement === "SHUTDOWN") return "paused";
  const used = a.quota ? a.quota.used / a.quota.max : 0;
  if (used >= FULL) return "full";
  if (a.enforcement === "PROBATION") return "review";
  return used >= NEAR ? "nearly_full" : "ok";
}

const WORDS: Partial<Record<SesState, string>> = { key: "Amazon refused the key", paused: "Amazon paused sending", review: "Amazon put the account under review", nearly_full: "the daily quota is almost used", full: "the daily quota is used up" };

export function sesWatch(rpc: Rpc, ses: { account(): Promise<SesAccount> } | null, now: () => number = Date.now) {
  let state: SesState = ses ? "ok" : "off";
  let told: { state: SesState; at: number } | null = null;
  return {
    state: () => state,
    async look(): Promise<void> {
      if (!ses) return;
      try {
        state = sesState(await ses.account());
      } catch (e) {
        // A key that was deleted or turned off. Anything else says nothing about the account.
        if (!BAD_KEY.test((e as { code?: string }).code ?? "")) throw e;
        state = "key";
      }
      const words = WORDS[state];
      if (!words) {
        told = null;
        return;
      }
      if (told?.state === state && now() - told.at < AGAIN_MS) return;
      await call(rpc, "ops_fail", { p_kind: "ses", p_name: "Amazon SES", p_code: words });
      told = { state, at: now() };
    },
  };
}
