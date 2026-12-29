// Sending domains on Amazon SES, on a real database: a new domain opens for sending once SES and DNS check out, our own
// domains are refused, a removed one leaves SES, and records that go missing give 72 hours before sending stops.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import pg from "pg";
import { uuid7 } from "./ids.ts";
import type { Resolver, SesIdentity } from "../../src/mail/lib/email/domains.ts";
import type { Job } from "../../src/mail/lib/jobs.ts";
import { domainCheck, domainRemove, type SesDomains } from "../../worker/jobs/email.ts";
import { sendingNote } from "../../worker/jobs/sendingNote.ts";
import { pgRpc } from "../../worker/rpc.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const one = async <T = Record<string, unknown>>(sql: string, p: unknown[] = []) => (await q(sql, p))[0] as T;
after(() => pool.end());
const rpc = pgRpc(pool);
const env = { CLARITIA_OWN_DOMAINS: "agentsendly.com,perceptric.com", EMAIL_SES_DOMAINS: "" } as NodeJS.ProcessEnv;

/** A fake SES account: identities by domain, with what SES says about each, and every call it took. */
function fakeSes() {
  const ids = new Map<string, SesIdentity>();
  const calls: string[] = [];
  let n = 0;
  const ses: SesDomains = {
    region: "us-east-2",
    getIdentity: async (d) => (calls.push(`get:${d}`), ids.get(d) ?? null),
    createIdentity: async (d) => {
      calls.push(`create:${d}`);
      const id: SesIdentity = { dkimStatus: "PENDING", dkimTokens: [`t${++n}a`, `t${n}b`, `t${n}c`], mailFrom: null, mailFromStatus: null, verified: false };
      ids.set(d, id);
      return id;
    },
    putMailFrom: async (d, mf) => {
      calls.push(`mailfrom:${d}:${mf}`);
      ids.set(d, { ...ids.get(d)!, mailFrom: mf, mailFromStatus: "PENDING" });
    },
    deleteIdentity: async (d) => {
      calls.push(`delete:${d}`);
      ids.delete(d);
    },
  };
  /** SES has seen the records. */
  const verify = (d: string) => ids.set(d, { ...ids.get(d)!, dkimStatus: "SUCCESS", mailFromStatus: "SUCCESS", verified: true });
  return { ses, ids, calls, verify };
}

/** DNS that holds DMARC for every domain, and an SPF on bounce.<domain> once `spf` has it. */
function dns(spf: Set<string>, o: { dmarc?: boolean; down?: boolean } = {}): Resolver {
  const nx = () => Promise.reject(Object.assign(new Error("not found"), { code: "ENOTFOUND" }));
  return {
    cname: () => nx(),
    mx: () => nx(),
    txt: async (name) => {
      if (o.down) return Promise.reject(Object.assign(new Error("queryTxt ETIMEOUT"), { code: "ETIMEOUT" }));
      if (name.startsWith("_dmarc.") && o.dmarc === false) return nx();
      if (name.startsWith("_dmarc.")) return [["v=DMARC1; p=none"]];
      const d = name.replace(/^bounce\./, "");
      return spf.has(d) ? [["v=spf1 include:amazonses.com ~all"]] : nx();
    },
  };
}

let ws = "";
let owner = "";
before(async () => {
  ws = uuid7();
  owner = uuid7();
  await q(`insert into workspaces (id, name) values ($1, 'ses')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `o-${owner}@acme.com`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
});

const addDomain = async (domain: string, o: { resend?: boolean } = {}) =>
  (await one<{ id: string }>(
    `insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status, provider_id, verified_at) values ($1, $2, $3, $4, $5, $6, $7) returning id`,
    [ws, domain, `send.${domain}`, `t.${domain}`, o.resend ? "verified" : "pending", o.resend ? `re-${uuid7()}` : null, o.resend ? new Date() : null],
  )).id;
const row = (id: string) => one<{ status: string; provider: string; ses_status: string | null; ses_records: { key: string; status: string; name: string }[]; ses_error: string | null; records: unknown[]; ses_mail_from: string }>(`select * from sending_domains where id = $1`, [id]);
const job = (id: string): Job => ({ id: uuid7(), workspace_id: ws, kind: "domain_check", key: id, payload: { domain_id: id }, attempts: 1, max_attempts: 5 });
// Resend already verified a moving domain (its own check runs as before).
const resendVerified = {
  createDomain: async () => Promise.reject(new Error("not used")),
  getDomain: async (id: string) => ({ id, name: "", status: "verified", records: [] }),
  findDomain: async () => null,
  verifyDomain: async () => undefined,
};
/** What send_claim says about a message from this domain. */
async function claimProvider(domain: string) {
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Acme', $2, '1 Main St') on conflict (workspace_id) do update set from_email = excluded.from_email`, [ws, `news@${domain}`]);
  const e = await one<{ id: string }>(`insert into emails (workspace_id, name, kind, subject, html, text, status, marketing, slug, built_rev) values ($1, 'S', 'transactional', 'S', '<p>x</p>', 'x', 'draft', false, $2, 0) returning id`, [ws, `s-${uuid7().slice(-8)}`]);
  await q(`select transactional_send_v2($1, $2, $3, '{}', null, null, '{}', null)`, [ws, e.id, `c-${uuid7()}@example.com`]);
  const got = (await rpc("send_claim", { p_ws: ws, p_limit: 100 })).data as { provider: string; from_email: string }[];
  await q(`update email_messages set status = 'skipped' where workspace_id = $1 and status in ('queued', 'sending')`, [ws]);
  return got.find((m) => m.from_email.endsWith(domain))?.provider;
}

test("a new domain made on SES: five records and DMARC, then open for sending once SES and DNS check out", async () => {
  const { ses, calls, verify } = fakeSes();
  const spf = new Set<string>();
  const d = `n${ws.slice(-6)}.acme.com`;
  const id = await addDomain(d);
  const check = domainCheck(rpc, null, dns(spf), { ses, sesNew: true, env });
  await check(job(id), new AbortController().signal);
  let r = await row(id);
  assert.deepEqual([r.status, r.provider, r.ses_status, r.ses_mail_from], ["pending", "resend", "pending", `bounce.${d}`]);
  assert.deepEqual(r.ses_records.map((x) => x.key), ["dkim1", "dkim2", "dkim3", "mx", "spf", "dmarc"]);
  assert.equal(r.ses_records.find((x) => x.key === "mx")?.name, `bounce.${d}`);
  assert.equal(r.records.length, 6, "a domain only on SES shows its SES records as its records");
  assert.deepEqual(calls, [`get:${d}`, `create:${d}`, `mailfrom:${d}:bounce.${d}`, `get:${d}`]);
  verify(d);
  spf.add(d);
  await check(job(id), new AbortController().signal);
  r = await row(id);
  assert.deepEqual([r.status, r.provider, r.ses_status], ["verified", "ses", "verified"]);
  assert.equal(await claimProvider(d), "ses");
});

test("a moving domain sends on Resend until SES verifies it, then on SES; broken SES records fall back to Resend", async () => {
  const { ses, ids, verify } = fakeSes();
  const spf = new Set<string>();
  const d = `m${ws.slice(-6)}.acme.com`;
  const id = await addDomain(d, { resend: true });
  await q(`update sending_domains set ses_status = 'pending', ses_mail_from = 'bounce.' || domain where id = $1`, [id]);
  const check = domainCheck(rpc, resendVerified, dns(spf), { ses, sesNew: false, env });
  await check(job(id), new AbortController().signal);
  let r = await row(id);
  assert.deepEqual([r.status, r.provider, r.ses_status], ["verified", "resend", "pending"], "still verified on Resend while SES waits");
  assert.equal(r.ses_records.length, 6);
  assert.equal(await claimProvider(d), "resend");
  verify(d);
  spf.add(d);
  await check(job(id), new AbortController().signal);
  r = await row(id);
  assert.deepEqual([r.status, r.provider, r.ses_status], ["verified", "ses", "verified"]);
  assert.equal(await claimProvider(d), "ses");
  assert.equal((await one<{ n: number }>(`select count(*)::int n from audit_log where workspace_id = $1 and action = 'sending.domain_on_ses' and target = $2`, [ws, d])).n, 1);
  // Someone removes the SES records: messages go back to Resend (still verified there) until they're fixed.
  ids.set(d, { ...ids.get(d)!, dkimStatus: "PENDING" });
  await check(job(id), new AbortController().signal);
  r = await row(id);
  assert.deepEqual([r.provider, r.ses_status], ["ses", "pending"]);
  assert.equal(await claimProvider(d), "resend");
});

test("our own domains are refused, and an identity left by someone else is made again", async () => {
  const { ses, calls } = fakeSes();
  const own = await addDomain(`x${ws.slice(-4)}.agentsendly.com`);
  await domainCheck(rpc, null, dns(new Set()), { ses, sesNew: true, env })(job(own), new AbortController().signal);
  const r = await row(own);
  assert.deepEqual([r.ses_status, r.ses_error], ["failed", "This domain belongs to AgentSendly and can't be added."]);
  assert.deepEqual(calls, [], "SES isn't even asked");
  // An identity already in the account (verified for whoever set it up) never carries over to this workspace.
  const d = `l${ws.slice(-6)}.acme.com`;
  await ses.createIdentity(d);
  calls.length = 0;
  const id = await addDomain(d);
  await domainCheck(rpc, null, dns(new Set()), { ses, sesNew: true, env })(job(id), new AbortController().signal);
  assert.deepEqual(calls.slice(0, 3), [`get:${d}`, `delete:${d}`, `create:${d}`]);
  assert.match((await row(id)).ses_records[0]!.name, /^t\d+a\._domainkey\./, "fresh DKIM records");
  // Later checks keep the identity.
  calls.length = 0;
  await domainCheck(rpc, null, dns(new Set()), { ses, sesNew: true, env })(job(id), new AbortController().signal);
  assert.ok(!calls.some((c) => c.startsWith("delete") || c.startsWith("create")));
});

test("a domain another product uses on the same AWS account is refused and left as it is", async () => {
  const { ses, ids, calls } = fakeSes();
  const d = `f${ws.slice(-6)}.acme.com`;
  await ses.createIdentity(d);
  ids.set(d, { ...ids.get(d)!, foreign: true });
  calls.length = 0;
  const id = await addDomain(d);
  await domainCheck(rpc, null, dns(new Set()), { ses, sesNew: true, env })(job(id), new AbortController().signal);
  assert.deepEqual(calls, [`get:${d}`]);
  const r = await row(id);
  assert.equal(r.ses_status, "failed");
  assert.match(String(r.ses_error), /already in use/);
});

test("removing a domain deletes its SES identity, unless it was added again or it's our own", async () => {
  const { ses, calls } = fakeSes();
  const remove = domainRemove(pool, null, { ses, env });
  const rjob = (domain: string): Job => ({ id: uuid7(), workspace_id: ws, kind: "domain_remove", key: domain, payload: { domain }, attempts: 1, max_attempts: 5 });
  await remove(rjob("gone.acme-removed.com"), new AbortController().signal);
  const kept = `k${ws.slice(-6)}.acme.com`;
  await addDomain(kept);
  await remove(rjob(kept), new AbortController().signal);
  await remove(rjob("mail.agentsendly.com"), new AbortController().signal);
  assert.deepEqual(calls, ["delete:gone.acme-removed.com"]);
});

// The grace ----------------------------------------------------------------------------------
type Grace = { status: string; tx_ready: boolean; ses_status: string; provider: string; failing_since: Date | null; lost_at: Date | null; verified_at: Date | null };
const grace = (id: string) => one<Grace>(`select * from sending_domains where id = $1`, [id]);
const notes = async (id: string) => (await q(`select key from jobs where kind = 'sending_note' and payload->>'domain_id' = $1 order by created_at`, [id])).map((r) => (r.key as string).split(":")[0]);
/** A domain on SES with everything checked out. */
async function ready(name: string) {
  const fake = fakeSes();
  const spf = new Set<string>();
  const d = `${name}${ws.slice(-6)}.acme.com`;
  const id = await addDomain(d);
  const opts = { ses: fake.ses, sesNew: true, env };
  const run = (o: Parameters<typeof dns>[1] = {}) => domainCheck(rpc, null, dns(spf, o), opts)(job(id), new AbortController().signal);
  await run();
  fake.verify(d);
  spf.add(d);
  await run();
  return { ...fake, d, id, run };
}

test("a DNS server that doesn't answer never turns a verified domain off", async () => {
  const { id, run } = await ready("g");
  const was = await grace(id);
  assert.deepEqual([was.status, was.tx_ready], ["verified", true]);
  await run({ down: true });
  const now = await grace(id);
  assert.deepEqual([now.status, now.tx_ready, now.ses_status, now.failing_since], ["verified", true, "verified", null]);
  assert.deepEqual(await notes(id), []);
});

test("records that go missing: 72 hours to fix them with one email, then off, then on again", async () => {
  const { id, d, ids, run, verify } = await ready("h");
  ids.set(d, { ...ids.get(d)!, dkimStatus: "TEMPORARY_FAILURE" });
  await run();
  await run();
  let r = await grace(id);
  assert.deepEqual([r.status, r.tx_ready, r.ses_status, r.provider], ["verified", true, "verified", "ses"], "still sending on SES");
  assert.ok(r.failing_since);
  assert.deepEqual(await notes(id), ["domain_failing"], "one email, however many checks");
  assert.equal(await claimProvider(d), "ses");
  // The email names the missing record and the day it stops; once fixed, a late job sends nothing.
  const mails: { to: string; raw: string }[] = [];
  const note = sendingNote(rpc, { mailer: { send: async (m) => (mails.push(m), "m1") }, base: "https://app.test", from: "hello@app.test" });
  const noteJob = { ...job(id), kind: "sending_note", payload: { about: "domain_failing", domain_id: id } };
  await note(noteJob, new AbortController().signal);
  assert.equal(mails.length, 1);
  assert.match(mails[0]!.to, /^o-/);
  // Fixed in time: nothing was lost, and its warm-up age stays.
  const age = r.verified_at;
  verify(d);
  await run();
  r = await grace(id);
  assert.deepEqual([r.status, r.failing_since], ["verified", null]);
  await note(noteJob, new AbortController().signal);
  assert.equal(mails.length, 1);
  assert.deepEqual(r.verified_at, age);
  // Missing again, and 72 hours pass.
  await q(`delete from jobs where kind = 'sending_note'`);
  ids.set(d, { ...ids.get(d)!, dkimStatus: "TEMPORARY_FAILURE" });
  await run();
  await q(`update sending_domains set failing_since = now() - interval '73 hours' where id = $1`, [id]);
  await run();
  r = await grace(id);
  assert.deepEqual([r.status, r.tx_ready, r.failing_since], ["pending", false, null]);
  assert.ok(r.lost_at);
  assert.deepEqual(await notes(id), ["domain_failing", "domain_off"]);
  verify(d);
  await run();
  r = await grace(id);
  assert.deepEqual([r.status, r.tx_ready, r.lost_at], ["verified", true, null]);
});

test("the provider says the records failed for good: off at once, since it refuses every send", async () => {
  const { id, d, ids, run } = await ready("j");
  ids.set(d, { ...ids.get(d)!, dkimStatus: "FAILED" });
  await run();
  const r = await grace(id);
  assert.deepEqual([r.status, r.tx_ready], ["failed", false]);
  assert.deepEqual(await notes(id), ["domain_off"]);
});
