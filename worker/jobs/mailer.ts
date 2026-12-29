// The worker's raw mailer for the app's own emails to workspace owners, over SMTP, and the address they come from.

import { smtpFromEnv, smtpSend, smtpSession, type SmtpOpts } from "../../src/mail/lib/email/smtp.ts";
import { validAddress } from "../../src/mail/lib/email/mime.ts";

export type Mail = { from: string; to: string; raw: string; tags: Record<string, string> };
/**
 * Sends one raw message; returns the provider's id ("" when it gave none). Throws SendError: retry (not now) or
 * unknown (may have gone). `session` sends several over one connection; close it when done.
 */
export type Mailer = { send(m: Mail): Promise<string>; session?(): { send(m: Mail): Promise<string>; close(): void } };

/** Raw sends over SMTP. */
export function smtpMailer(o: SmtpOpts): Mailer {
  return { send: (m) => smtpSend(o, m), session: () => smtpSession(o) };
}

export function mailerFromEnv(env: NodeJS.ProcessEnv = process.env): Mailer | null {
  const o = smtpFromEnv(env);
  return o ? smtpMailer(o) : null;
}

/** The address the app's own mail goes from: SYSTEM_FROM. */
export const systemFrom = (env: NodeJS.ProcessEnv = process.env) => {
  const v = env.SYSTEM_FROM?.trim().toLowerCase();
  return v && validAddress(v) ? v : "hello@agentsendly.com";
};
