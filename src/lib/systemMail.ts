import nodemailer, { type Transporter } from "nodemailer";
import { sesFromEnv, type Ses } from "@/mail/lib/email/ses";
import { mailFrom } from "./mailFrom";

// The app's own emails: sign-in codes, invites, new devices, data exports. They go through the same Amazon SES account
// as everyone's mail, or through SMTP_HOST when that's set (a server without AWS keys, or a second road when SES is down).

export type SystemMail = { to: string; subject: string; html: string; text: string };

let smtp: Transporter | null = null;
let ses: Ses | null | undefined;

const smtpPort = (env: Env) => Number(env.SMTP_PORT || 465);
type Env = Record<string, string | undefined>;

const smtpClient = (env: Env) =>
  (smtp ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: smtpPort(env),
    secure: smtpPort(env) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  }));

const sesClient = () => (ses === undefined ? (ses = sesFromEnv()) : ses);

export const mailReady = (env: Env = process.env) => !!env.SMTP_HOST || !!(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY);

/** Sends one email to one address. Throws when it couldn't go. */
export async function sendSystemMail(m: SystemMail): Promise<void> {
  const env = process.env;
  if (env.SMTP_HOST) return void (await smtpClient(env).sendMail({ from: mailFrom(), ...m }));
  const client = sesClient();
  if (!client) throw new Error("Email isn't set up");
  await client.send({ from: mailFrom(), to: m.to, subject: m.subject, html: m.html, text: m.text, headers: [], tags: { kind: "system" } });
}
