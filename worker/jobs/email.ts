// The jobs that send email and look after sending domains.
//   send: one workspace at a time. Each second it claims up to the workspace's rate and hands them to Amazon SES one by
//         one, or to Resend in one batch call (src/mail/lib/email/senders.ts picks), then records each answer. Runs
//         about 50 seconds, or until another workspace waits for a free loop, then queues the next round if more wait. A rate limit ends the round and the rest go back
//         in line without using a try.
//   campaign_send: the same for a workspace's automations and campaigns, in the bulk lane, on its own so they never hold back a receipt.
//   domain_check: makes the domain's SES identity and MAIL FROM and checks every DNS record; or does it on Resend, when
//         the server has no SES keys.
//   domain_remove: deletes a removed domain from SES and Resend, unless it was added again.

import type pg from "pg";
import { checkRecords, checkSesRecords, ownDomain, systemResolver, type DomainRow, type Resolver } from "../../src/mail/lib/email/domains.ts";
import { outcomeOf, SendError, type Outcome, type Outgoing, type Sender } from "../../src/mail/lib/email/provider.ts";
import { renderMessage, type Claimed } from "../../src/mail/lib/email/render.ts";
import type { Resend, ResendDomain } from "../../src/mail/lib/email/resend.ts";
import type { Ses } from "../../src/mail/lib/email/ses.ts";
import { call, JobError, type Handler, type Rpc } from "../../src/mail/lib/jobs.ts";
import { isUuid } from "../../src/mail/lib/uuid.ts";
import { setTimeout as sleepFor } from "node:timers/promises";

/** How long a message waits when the provider said not now without saying how long. */
const LATER_S = 60;
const NOT_SET = "Sending isn't set up on the worker (AWS_ACCESS_KEY_ID, or RESEND_API_KEY).";

export type { Sender };
export type SendOpts = { sender: Sender | null; base: string; secret?: string; /** Where answers come in (REPLY_DOMAIN). */ replyDomain?: string; roundMs?: number; /** Stop after a second when another workspace waits for a loop. */ takeTurns?: boolean; sleep?: (ms: number) => Promise<void> };

type Result = { id: string; outcome: Outcome; providerId: string | null; error: string | null; delayS?: number };

/**
 * Hand one round to the provider. Every message gets exactly one result. A single send carries its message's key,
 * so a timeout or server error on it goes back in line and the repeat can't make a second email. A message that
 * was tried before always goes alone with that same key; only first tries share a batch.
 */
export async function sendRound(sender: Sender, batch: Claimed[], render: (m: Claimed) => Outgoing): Promise<Result[]> {
  const one = async (m: Claimed): Promise<Result> => {
    let out: Outgoing | null = null;
    try {
      out = render(m);
      return { id: m.id, outcome: "ok", providerId: await sender.send(out, `msg:${m.id}`), error: null };
    } catch (e) {
      const se = e instanceof SendError ? e : null;
      let outcome = outcomeOf(e);
      // The same key makes a repeat harmless, unless Resend said the key was used for other content (409). SES keeps
      // no keys (keyed is false), so an unclear answer there stays unknown and is never sent again.
      if (outcome === "unknown" && se?.status !== 409 && out && (sender.keyed?.(out) ?? true)) outcome = "retry";
      // Unless the app asked for another try (253): a sign-in code may come twice, but it comes.
      if (outcome === "unknown" && m.retry_unclear) outcome = "retry";
      return { id: m.id, outcome, providerId: null, error: (e as Error).message, delayS: se?.retryAfterS };
    }
  };
  const fresh0 = batch.filter((m) => (m.attempts ?? 1) <= 1);
  const again = batch.filter((m) => (m.attempts ?? 1) > 1);
  let outs: Outgoing[];
  try {
    outs = fresh0.map(render);
  } catch {
    // One message that won't render shouldn't hold the rest: send them one by one.
    return Promise.all(batch.map(one));
  }
  // Only first tries that may share a batch call do (Resend); the rest (SES, or no batch call) go one by one.
  const can = (i: number) => !!sender.batch && (sender.batchable?.(outs[i]) ?? true);
  const fresh = fresh0.filter((_, i) => can(i));
  const out = outs.filter((_, i) => can(i));
  const alone = Promise.all([...again, ...fresh0.filter((_, i) => !can(i))].map(one));
  if (fresh.length <= 1) return [...(await Promise.all(fresh.map(one))), ...(await alone)];
  let results: Result[];
  try {
    const ids = await sender.batch!(fresh.map((m, i) => ({ out: out[i], key: `msg:${m.id}` })));
    results = fresh.map((m, i) => ({ id: m.id, outcome: "ok", providerId: ids[i], error: null }));
  } catch (e) {
    const se = e instanceof SendError ? e : null;
    if (se?.invalid) {
      // Resend refused the whole batch for something in it, and sent none: find the bad one by sending each.
      results = await Promise.all(fresh.map(one));
    } else {
      // A batch's messages may not travel together again, so its key can't protect a repeat: a server error is as
      // unclear as a timeout. A rate limit sent nothing.
      const outcome: Outcome = se?.later ? "later" : se?.retry || se?.unknown ? "unknown" : "failed";
      results = fresh.map((m) => ({ id: m.id, outcome, providerId: null, error: (e as Error).message, delayS: se?.retryAfterS }));
    }
  }
  return [...results, ...(await alone)];
}

/** One claimed round: sent, with every answer recorded. Answers the seconds to wait when the provider said not now. */
async function sendClaimed(rpc: Rpc, sender: Sender, o: SendOpts, batch: Claimed[]): Promise<number | null> {
  // A failure to record an answer leaves the message 'sending'; the next claim turns it 'unknown', never resent.
  const results = await sendRound(sender, batch, (m) => renderMessage(m, { base: o.base, secret: o.secret, replyDomain: o.replyDomain }));
  await call(rpc, "send_done_many", { p_rows: results.map((r) => ({ id: r.id, outcome: r.outcome, provider_id: r.providerId, error: r.error, delay_s: r.delayS ?? LATER_S })) });
  const later = results.find((r) => r.outcome === "later");
  return later ? (later.delayS ?? LATER_S) : null;
}

/** Whether to give up the loop: another workspace's job is ready and nobody takes it. When that can't be read, no. */
const othersWait = (rpc: Rpc, kind: string, ws: string) => call<boolean>(rpc, "jobs_waiting", { p_kind: kind, p_ws: ws }).catch(() => false);

export const send =
  (rpc: Rpc, o: SendOpts): Handler =>
  async (job, signal) => {
    const ws = job.workspace_id;
    if (!ws) throw new JobError("send needs a workspace", { retry: false });
    if (!o.sender) throw new JobError(NOT_SET, { retry: false });
    const sender = o.sender;
    const sleep = o.sleep ?? ((ms: number) => sleepFor(ms));
    const until = Date.now() + (o.roundMs ?? 50_000);
    let limit = 14;
    let yieldNow = false;
    while (!signal.aborted) {
      if (yieldNow || Date.now() >= until) {
        // The rest goes to the back of the line, so workspaces take turns.
        await call(rpc, "enqueue_job", { p_workspace: ws, p_kind: "send", p_key: ws, p_payload: {}, p_delay_s: 0, p_max_attempts: 3 });
        return;
      }
      const started = Date.now();
      const batch = await call<Claimed[]>(rpc, "send_claim", { p_ws: ws, p_limit: Math.min(limit, 100) });
      if (!batch?.length) return;
      limit = batch[0].per_second || limit;
      const later = await sendClaimed(rpc, sender, o, batch);
      if (later !== null) {
        // Rate limited: stop, and come back when Resend said to.
        await call(rpc, "enqueue_job", { p_workspace: ws, p_kind: "send", p_key: ws, p_payload: {}, p_delay_s: later, p_max_attempts: 3 });
        return;
      }
      const wait = 1000 - (Date.now() - started);
      if (wait > 0) await sleep(wait);
      yieldNow = !!o.takeTurns && (await othersWait(rpc, "send", ws));
    }
  };

/**
 * A workspace's automations (006_automations.sql) and campaigns (005_campaigns.sql), in a queue of their own (worker/index.ts),
 * so receipts go first. Each time round, one step of each (move people on; start what's due, queue the next few thousand people,
 * finish) and one second's worth of emails, the automations' before any campaign's.
 */
export const campaignSend =
  (rpc: Rpc, o: SendOpts): Handler =>
  async (job, signal) => {
    const ws = job.workspace_id;
    if (!ws) throw new JobError("campaign_send needs a workspace", { retry: false });
    if (!o.sender) throw new JobError(NOT_SET, { retry: false });
    const sleep = o.sleep ?? ((ms: number) => sleepFor(ms));
    const until = Date.now() + (o.roundMs ?? 50_000);
    const again = (s: number) => call(rpc, "enqueue_job", { p_workspace: ws, p_kind: "campaign_send", p_key: ws, p_payload: { lane: "bulk" }, p_delay_s: s, p_max_attempts: 3 });
    let limit = 14;
    let yieldNow = false;
    while (!signal.aborted) {
      if (yieldNow || Date.now() >= until) return void (await again(0));
      const started = Date.now();
      const p = { p_ws: ws, p_limit: Math.min(limit, 100) };
      const moving = await call<boolean>(rpc, "automations_step", { p_ws: ws });
      const more = await call<boolean>(rpc, "campaigns_step", { p_ws: ws });
      const auto = await call<Claimed[] | null>(rpc, "automation_claim", p);
      const batch = auto?.length ? auto : await call<Claimed[] | null>(rpc, "campaign_claim", p);
      // Null: it only skipped people this time, and there may be more.
      if (!batch?.length) {
        if (moving || more || auto === null || batch === null) continue;
        return;
      }
      limit = batch[0].per_second || limit;
      const later = await sendClaimed(rpc, o.sender, o, batch);
      if (later !== null) return void (await again(later));
      const wait = 1000 - (Date.now() - started);
      if (wait > 0) await sleep(wait);
      yieldNow = !!o.takeTurns && (await othersWait(rpc, "campaign_send", ws));
    }
  };

const NO_DOMAIN = /already|exists|registered/i;

/** The SES part of domain_check. */
export type SesDomains = Pick<Ses, "getIdentity" | "createIdentity" | "putMailFrom" | "deleteIdentity" | "region">;

async function sesCheck(rpc: Rpc, d: DomainRow, ses: SesDomains, resolver: Resolver, env: NodeJS.ProcessEnv): Promise<void> {
  const mailFrom = d.ses_mail_from || `bounce.${d.domain}`;
  // `tx`: whether transactional emails can go; left out when the check couldn't tell, and the database keeps its own.
  const update = (a: { records?: unknown; status: string; tx?: boolean; error: string | null }) =>
    call(rpc, "sending_domain_ses_update", { p_id: d.id, p_records: a.records ?? null, p_status: a.status, p_mail_from: mailFrom, p_error: a.error, p_tx: a.tx ?? null });
  // Our own domains are never a workspace's: their SES identity is verified for the whole account.
  if (ownDomain(d.domain, env)) {
    await update({ status: "failed", error: "This domain belongs to AgentSendly and can't be added." });
    return;
  }
  try {
    let id = await ses.getIdentity(d.domain);
    if (id?.foreign) {
      await update({ status: "failed", error: "This domain is already in use with another service on our side. Write to support@agentsendly.com." });
      return;
    }
    // The first check for this workspace: an identity that already exists (left by a workspace that removed the
    // domain, or made outside the app) is made again, so its new DKIM records prove this workspace holds the DNS.
    if (id && !(d.ses_records ?? []).length) {
      await ses.deleteIdentity(d.domain);
      id = null;
    }
    if (!id) id = await ses.createIdentity(d.domain);
    if ((id.mailFrom ?? "").toLowerCase() !== mailFrom.toLowerCase()) {
      await ses.putMailFrom(d.domain, mailFrom);
      id = (await ses.getIdentity(d.domain)) ?? id;
    }
    const { records, status, tx } = await checkSesRecords(d.domain, mailFrom, id, ses.region, resolver, d.ses_records ?? []);
    await update({ records, status, tx, error: status === "failed" ? "SES couldn't find the DKIM records. Check them, then press Check." : null });
  } catch (e) {
    await update({ status: d.ses_status === "verified" ? "verified" : "pending", error: (e as Error).message });
    throw e;
  }
}

export const domainCheck =
  (rpc: Rpc, resend: Pick<Resend, "createDomain" | "getDomain" | "findDomain" | "verifyDomain"> | null, resolver: Resolver = systemResolver, o: { ses?: SesDomains | null; sesNew?: boolean; env?: NodeJS.ProcessEnv } = {}): Handler =>
  async (job) => {
    const id = String(job.payload.domain_id ?? "");
    if (!isUuid(id)) throw new JobError("domain_check needs a domain", { retry: false });
    const d = await call<DomainRow | null>(rpc, "sending_domain_load", { p_id: id });
    if (!d) return;
    const env = o.env ?? process.env;
    // On SES: a domain moving there, or a new one never made on Resend while new domains go to SES.
    const onSes = !!o.ses && (d.ses_status != null || (!!o.sesNew && !d.provider_id));
    if (onSes && !d.provider_id) return sesCheck(rpc, d, o.ses!, resolver, env);
    if (onSes) await sesCheck(rpc, d, o.ses!, resolver, env);
    const update = (a: { provider: string | null; records?: unknown; status: string; tx?: boolean; error: string | null }) =>
      call(rpc, "sending_domain_update", { p_id: id, p_provider_id: a.provider, p_records: a.records ?? null, p_status: a.status, p_error: a.error, p_tx: a.tx ?? null });
    // No answer from Resend says nothing about the domain: a verified one stays verified.
    const asBefore = d.status === "verified" ? "verified" : "pending";
    if (!resend) {
      await update({ provider: null, status: asBefore, error: NOT_SET });
      return;
    }
    let rd: ResendDomain | null;
    try {
      rd = d.provider_id ? await resend.getDomain(d.provider_id) : null;
      if (!rd) {
        try {
          rd = await resend.createDomain(d.domain);
        } catch (e) {
          // A create whose answer was lost made it anyway: find it by name instead of failing.
          if (!(e instanceof SendError) || !(e.unknown || e.status === 409 || e.status === 403 || (e.status === 422 && NO_DOMAIN.test(e.message)))) throw e;
          rd = await resend.findDomain(d.domain);
          if (!rd) throw e;
        }
        // Keep Resend's id before anything else, so a crash after this never makes a second one.
        await update({ provider: rd.id, status: "pending", error: null });
      }
      if (rd.status !== "verified") {
        await resend.verifyDomain(rd.id);
        rd = (await resend.getDomain(rd.id)) ?? rd;
      }
    } catch (e) {
      // Show Resend's answer on the domain, then let the queue try again.
      await update({ provider: d.provider_id, status: asBefore, error: (e as Error).message });
      throw e;
    }
    const { records, status, tx } = await checkRecords(d.domain, rd, resolver, d.records ?? []);
    await update({
      provider: rd.id,
      records,
      status,
      tx,
      error: status === "failed" ? "Resend couldn't find the records. Check them, then press Check." : rd.status === "temporary_failure" ? "Resend couldn't reach your DNS just now. It will look again." : null,
    });
  };

export const domainRemove =
  (pool: pg.Pool, resend: Pick<Resend, "deleteDomain" | "findDomain"> | null, o: { ses?: Pick<Ses, "deleteIdentity"> | null; env?: NodeJS.ProcessEnv } = {}): Handler =>
  async (job) => {
    const domain = String(job.payload.domain ?? "");
    if (!domain) throw new JobError("domain_remove needs a domain", { retry: false });
    const again = await pool.query(`select 1 from mail.sending_domains where domain = $1`, [domain]);
    if (again.rowCount) return;
    // SES: the identity goes too, so nobody adding the domain later inherits it. Our own stay.
    if (o.ses && !ownDomain(domain, o.env ?? process.env)) await o.ses.deleteIdentity(domain);
    if (!resend) return;
    const pid = typeof job.payload.provider_id === "string" && job.payload.provider_id ? job.payload.provider_id : ((await resend.findDomain(domain))?.id ?? null);
    if (pid) await resend.deleteDomain(pid);
  };
