// The worker: sends the emails, checks the domains and delivers the webhooks. Several claim loops share one pool. SIGTERM
// lets running jobs finish.
//   DATABASE_URL=… SECRETS_KEY=… node worker/index.ts
// Sending needs AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and AWS_REGION (Amazon SES), or RESEND_API_KEY; SECRETS_KEY signs
// the links and opens the webhook addresses; APP_URL is where the links go.

import { hostname } from "node:os";
import pg from "pg";
import { call, startLoops, Wake, type Job } from "../src/mail/lib/jobs.ts";
import { linkBase } from "../src/mail/lib/email/render.ts";
import { routedMailer, sendersFromEnv, sesMoveOn } from "../src/mail/lib/email/senders.ts";
import { Beat, BEAT_MS, healthServer } from "./beat.ts";
import { deadFromEnv, deadLetters } from "./jobs/deadLetters.ts";
import { campaignSend, domainCheck, domainRemove, send } from "./jobs/email.ts";
import { inboxNote } from "./jobs/inboxNote.ts";
import { mailerFromEnv, systemFrom } from "./jobs/mailer.ts";
import { opsAlerts, opsEmails } from "./jobs/opsAlerts.ts";
import { sendingNote } from "./jobs/sendingNote.ts";
import { sesWatch } from "./jobs/sesWatch.ts";
import { webhookDeliver, webhookOff } from "./jobs/webhooks.ts";
import { pgRpc } from "./rpc.ts";

const log = (msg: string, extra: Record<string, unknown> = {}) => console.log(JSON.stringify({ at: new Date().toISOString(), msg, ...extra }));
const port = Number(process.env.PORT || 8080);

if (!process.env.DATABASE_URL) {
  log("not configured", { missing: ["DATABASE_URL"] });
  healthServer(port, () => ({ ok: false, missing: ["DATABASE_URL"] }));
  await new Promise(() => {});
}

const count = (name: string, usual: number) => Math.min(50, Math.max(1, Math.floor(Number(process.env[name])) || usual));
// Each queue has loops of its own, so campaigns and slow webhook addresses never hold up a receipt.
const LOOPS = { send: count("SEND_LOOPS", 4), webhooks: count("WEBHOOK_LOOPS", 6), campaigns: count("CAMPAIGN_LOOPS", 2), care: 1 };
// A loop makes one call at a time, and most of its time goes to waiting for Amazon or an endpoint. The rest is for the
// calls that keep a job's lease, and the timers. Postgres takes 100 connections in all.
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: Object.values(LOOPS).reduce((a, n) => a + n, 6), keepAlive: true, statement_timeout: 30_000, connectionTimeoutMillis: 10_000, idleTimeoutMillis: 60_000 });
pool.on("error", (e) => log("pool error", { error: e.message }));
const rpc = pgRpc(pool);
const { resend, ses, onSes, sender } = sendersFromEnv();
const replyDomain = process.env.REPLY_DOMAIN?.trim().toLowerCase();
// The app's own emails to workspace owners.
const mail = { mailer: routedMailer({ smtp: mailerFromEnv(), ses, onSes }), base: linkBase(), from: systemFrom() };
const sends = { send: send(rpc, { sender, base: linkBase(), replyDomain, takeTurns: true }) };
const campaigns = { campaign_send: campaignSend(rpc, { sender, base: linkBase(), replyDomain, takeTurns: true }) };
// Events to the customer's endpoints.
const webhooks = { webhook_deliver: webhookDeliver(rpc, { base: mail.base }) };
const care = {
  domain_check: domainCheck(rpc, resend, undefined, { ses, sesNew: sesMoveOn() }),
  domain_remove: domainRemove(pool, resend, { ses }),
  // A domain's records went missing or it was turned off, or sending was paused or used up: the owners hear about it.
  sending_note: sendingNote(rpc, mail),
  // Someone answered: the people who look after the Inbox hear about it.
  inbox_note: inboxNote(rpc, { ...mail, replyDomain }),
  // An endpoint was turned off.
  webhook_off_email: webhookOff(rpc, mail),
};
const stop = new AbortController();
const worker = `mail-${hostname()}-${process.pid}`;
const beat = new Beat();
const watch = sesWatch(rpc, ses);

healthServer(port, () => ({ ...beat.state(), worker, loops: LOOPS, ses: watch.state() }));
log("worker started", { worker, loops: LOOPS, secrets: !!process.env.SECRETS_KEY, resend: !!resend, ses: !!ses });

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
// Idle loops wait 5 seconds when the listener is up, 1 second when it isn't.
const group = (name: keyof typeof LOOPS, handlers: Parameters<typeof startLoops>[0]["handlers"], claim?: (worker: string, leaseS: number) => Promise<Job | undefined>) =>
  startLoops({ rpc, worker: `${worker}-${name}`, handlers, loops: LOOPS[name], reserved: 0, bulkMax: LOOPS[name], leaseS: 120, idleMs: () => (listening ? 5000 : 1000), wake, signal: stop.signal, log: (m) => log(m), claim });
const running = [
  ...group("send", sends),
  ...group("care", care),
  ...group("campaigns", campaigns),
  // One endpoint has three under way at most.
  ...group("webhooks", webhooks, async (w, leaseS) => (await call<Job[] | null>(rpc, "claim_webhook_job", { p_worker: w, p_lease_s: leaseS, p_per_endpoint: 3 }))?.[0]),
];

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

// The worker is alive, and what it knows of Amazon. Beats that stop for good: start again.
const alive = every("beat", BEAT_MS, async () => {
  try {
    await call(rpc, "worker_beat", { p_worker: worker, p_info: { ses: watch.state(), loops: LOOPS } });
    beat.ok();
  } finally {
    if (beat.state().giveUp) {
      log("no beat for 5 minutes, starting again");
      process.exit(1);
    }
  }
});
const account = every("SES account", 10 * 60_000, () => watch.look());
const dead = every("events from Amazon", 5 * 60_000, deadLetters(rpc, deadFromEnv(process.env, mail.base, log)));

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

// Keys in use that end within a week (mail.keys_ending).
const ending = every("ending keys", 60 * 60_000, async () => void (await call(rpc, "keys_ending", {})));

// A send's data goes after 30 days, a few thousand at a time with a moment between (mail.retention_step).
const clean = every("clean-up", 6 * 60 * 60_000, async () => {
  for (let i = 0; i < 2000 && !stop.signal.aborted; i++) {
    if (!(await call<boolean>(rpc, "retention_step", {}))) return;
    await new Promise((r) => setTimeout(r, 200));
  }
});

const shutdown = async (sig: string) => {
  log("stopping", { sig });
  stop.abort();
  for (const t of [alive, account, dead, recover, tick, ops, ending, clean]) clearInterval(t);
  await Promise.race([Promise.all(running), new Promise((r) => setTimeout(r, 25_000))]);
  await pool.end().catch(() => {});
  process.exit(0);
};
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
