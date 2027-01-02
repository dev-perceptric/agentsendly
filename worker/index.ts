// The worker: sends the emails, checks the domains and delivers the webhooks. Several claim loops share one pool. SIGTERM
// lets running jobs finish.
//   DATABASE_URL=… SECRETS_KEY=… node worker/index.ts
// Sending needs AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_REGION (Amazon SES), or RESEND_API_KEY; SECRETS_KEY signs
// the links and opens the webhook addresses; APP_URL is where the links go.

import { createServer } from "node:http";
import { hostname } from "node:os";
import pg from "pg";
import { startLoops, Wake } from "../src/mail/lib/jobs.ts";
import { linkBase } from "../src/mail/lib/email/render.ts";
import { routedMailer, sendersFromEnv, sesMoveOn } from "../src/mail/lib/email/senders.ts";
import { campaignSend, domainCheck, domainRemove, send } from "./jobs/email.ts";
import { inboxNote } from "./jobs/inboxNote.ts";
import { mailerFromEnv, systemFrom } from "./jobs/mailer.ts";
import { opsAlerts, opsEmails } from "./jobs/opsAlerts.ts";
import { sendingNote } from "./jobs/sendingNote.ts";
import { webhookDeliver, webhookOff } from "./jobs/webhooks.ts";
import { pgRpc } from "./rpc.ts";

const log = (msg: string, extra: Record<string, unknown> = {}) => console.log(JSON.stringify({ at: new Date().toISOString(), msg, ...extra }));
const port = Number(process.env.PORT || 8080);
const health = (body: object) => createServer((_req, res) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body))).listen(port, "0.0.0.0");

if (!process.env.DATABASE_URL) {
  log("not configured", { missing: ["DATABASE_URL"] });
  health({ ok: false, missing: ["DATABASE_URL"] });
  await new Promise(() => {});
}

const loops = Math.max(1, Number(process.env.CONCURRENCY || 4));
// Two connections a loop (a job can hold one while it calls the database through another), plus the timers.
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: loops * 2 + 2, statement_timeout: 30_000, connectionTimeoutMillis: 10_000, idleTimeoutMillis: 60_000 });
pool.on("error", (e) => log("pool error", { error: e.message }));
const rpc = pgRpc(pool);
const { resend, ses, onSes, sender } = sendersFromEnv();
const replyDomain = process.env.REPLY_DOMAIN?.trim().toLowerCase();
// The app's own emails to workspace owners.
const mail = { mailer: routedMailer({ smtp: mailerFromEnv(), ses, onSes }), base: linkBase(), from: systemFrom() };
const handlers = {
  send: send(rpc, { sender, base: linkBase(), replyDomain }),
  campaign_send: campaignSend(rpc, { sender, base: linkBase(), replyDomain }),
  domain_check: domainCheck(rpc, resend, undefined, { ses, sesNew: sesMoveOn() }),
  domain_remove: domainRemove(pool, resend, { ses }),
  // A domain's records went missing or it was turned off, or sending was paused or used up: the owners hear about it.
  sending_note: sendingNote(rpc, mail),
  // Someone answered: the people who look after the Inbox hear about it.
  inbox_note: inboxNote(rpc, { ...mail, replyDomain }),
  // Events to the customer's endpoints, and the email when one turns off.
  webhook_deliver: webhookDeliver(rpc, { base: mail.base }),
  webhook_off_email: webhookOff(rpc, mail),
};
const stop = new AbortController();
const worker = `mail-${hostname()}-${process.pid}`;
const reserved = Math.max(0, Math.min(Number(process.env.URGENT_LOOPS ?? 2), loops - 1));

health({ ok: true, worker, kinds: Object.keys(handlers), loops, reserved });
log("worker started", { worker, loops, reserved, secrets: !!process.env.SECRETS_KEY, resend: !!resend, ses: !!ses });

// enqueue_job NOTIFYs agentsendly_jobs when a job is ready now; idle loops wake at once. Without it (a pooler that drops
// LISTEN, or while reconnecting) they look every second.
const wake = new Wake();
let listening = false;
let listenFailures = 0;
const listen = async (): Promise<void> => {
  if (stop.signal.aborted) return;
  const c = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10_000 });
  let over = false;
  const again = (e: Error) => {
    if (over) return;
    over = true;
    listening = false;
    log("job wake listener stopped", { error: e.message });
    c.end().catch(() => {});
    listenFailures++;
    if (!stop.signal.aborted) setTimeout(() => void listen(), Math.min(30_000, 1000 * 2 ** Math.min(listenFailures, 5))).unref();
  };
  c.on("error", again);
  c.on("end", () => again(new Error("The connection ended")));
  c.on("notification", (n) => wake.ring(Number(n.payload ?? "")));
  try {
    await c.connect();
    await c.query("listen agentsendly_jobs");
    listening = true;
    listenFailures = 0;
    // Anything queued while the listener was down.
    wake.ring();
    stop.signal.addEventListener("abort", () => {
      over = true;
      void c.end().catch(() => {});
    }, { once: true });
  } catch (e) {
    again(e as Error);
  }
};
void listen();
// Campaigns never take every loop: one is always free for receipts.
// Idle loops wait 5 seconds when the listener is up, 1 second when it isn't.
const running = startLoops({ rpc, worker, handlers, loops, reserved, bulkMax: Math.max(1, loops - reserved - 1), leaseS: 120, idleMs: () => (listening ? 5000 : 1000), wake, signal: stop.signal, log: (m) => log(m) });

// Timers: each runs alone in this process (a slow one is skipped, not stacked) and on one worker at a time.
const every = (name: string, ms: number, fn: () => Promise<void>) => {
  let busy = false;
  const tick = async () => {
    if (busy || stop.signal.aborted) return;
    busy = true;
    try {
      await fn();
    } catch (e) {
      log(`${name} failed`, { error: String((e as Error).message ?? e) });
    } finally {
      busy = false;
    }
  };
  setTimeout(() => void tick(), 1000).unref();
  return setInterval(() => void tick(), ms);
};

// Leases that ran out go back in line (recover_jobs takes its own lock, so one worker does it).
const recover = every("job recovery", 30_000, async () => {
  const { data, error } = await rpc("recover_jobs", {});
  if (error) throw new Error(error.message);
  if (Number(data)) log("jobs recovered", { jobs: Number(data) });
});

// Scheduled emails that are due, domains to look at again, and the clean-up (mail.minute_tick).
const tick = every("minute tick", 60_000, async () => {
  const { error } = await rpc("minute_tick", {});
  if (error) throw new Error(error.message);
});

// What failed, to OPS_EMAIL: one email for everything new, each kind at most once an hour.
const ops = every("failure emails", 5 * 60_000, () => opsAlerts(rpc, { mailer: mail.mailer, from: mail.from, to: opsEmails(), log }));

// A send's data goes after 30 days.
const txDaily = every("transactional_daily", 6 * 60 * 60_000, async () => {
  const { error } = await rpc("transactional_daily", {});
  if (error) throw new Error(error.message);
});

const shutdown = async (sig: string) => {
  log("stopping", { sig });
  stop.abort();
  for (const t of [recover, tick, ops, txDaily]) clearInterval(t);
  await Promise.race([Promise.all(running), new Promise((r) => setTimeout(r, 25_000))]);
  await pool.end().catch(() => {});
  process.exit(0);
};
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
