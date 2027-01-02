// The first steps of a new workspace: what counts as done, and who is taken there. Pure, so tests/welcome.test.ts runs it.

/** What the database says about a workspace. Times are ISO. */
export type WelcomeFacts = {
  /** When the mail service first took one of its emails, tests included. A test key's pretend sends don't count. */
  firstSent: string | null;
  hasKey: boolean;
  /** When its first verified domain was ready. A domain that only waits for its DNS isn't there yet. */
  domainSince: string | null;
  /** Its newest email that wasn't a test. */
  lastReal: string | null;
};

/** Send to yourself, get a key, verify a domain, go live: in order, whether each one is done. */
export function welcomeDone(f: WelcomeFacts): [boolean, boolean, boolean, boolean] {
  // Live is an email sent after the domain was ready. One before that could only reach the workspace's own people.
  const live = Boolean(f.domainSince && f.lastReal && Date.parse(f.lastReal) >= Date.parse(f.domainSince));
  // Someone who is live has sent, with or without a test before it.
  return [Boolean(f.firstSent), f.hasKey, Boolean(f.domainSince), live];
}

/** Set by src/proxy.ts when /welcome opens: for a while after, Emails opens as usual, so the steps can be done there. */
export const SEEN_COOKIE = "agentsendly_welcome";
export const SEEN_SECONDS = 12 * 60 * 60;
/** Set by "Skip setup", one for each workspace. */
export const skipCookie = (workspaceId: string) => `agentsendly_welcome_skip_${workspaceId}`;
export const SKIP_SECONDS = 365 * 24 * 60 * 60;
