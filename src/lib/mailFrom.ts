// Who the app's own emails (sign-in, invites, alerts) come from: SYSTEM_FROM. Pure, so tests/mailFrom.test.ts runs it.

export const DEFAULT_FROM = "AgentSendly <hello@agentsendly.com>";

const ADDRESS = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const NAMED = /^[^<>]*<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>$/;

/** SYSTEM_FROM, with our name added when it's only an address, else the default. */
export function mailFrom(env: Record<string, string | undefined> = process.env): string {
  const v = env.SYSTEM_FROM?.trim() ?? "";
  if (NAMED.test(v)) return v;
  return ADDRESS.test(v) ? `AgentSendly <${v}>` : DEFAULT_FROM;
}
