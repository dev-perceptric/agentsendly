// The email when someone answers, on a real database with the real job. They prove: a burst is one email and the next
// waits its turn; it goes to whoever looks after the conversation, or else to the owners and the members who want it;
// automatic notes, spam, our own addresses and what was answered since start nothing; it's sent once, and tried again
// only when nobody got it.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";
import { SendError } from "../../src/mail/lib/email/provider.ts";
import { JobError, type Job } from "../../src/mail/lib/jobs.ts";
import { inboxNote } from "../../worker/jobs/inboxNote.ts";
import type { Mail } from "../../worker/jobs/mailer.ts";
import { pgRpc } from "../../worker/rpc.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 8 });
const rpc = pgRpc(pool);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;
after(() => pool.end());

async function as(user: string, sql: string, p: unknown[]) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)`, [JSON.stringify({ sub: user, role: "authenticated" }), user]);
    await c.query("set local role authenticated");
    const r = (await c.query(sql, p)).rows[0]?.r;
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
async function setup() {
  const [ws, owner, mate] = [randomUUID(), randomUUID(), randomUUID()];
  const t = ws.slice(0, 8);
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2), ($3, $4)`, [owner, `owner-${t}@team.io`, mate, `mate-${t}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner'), ($1, $3, 'member')`, [ws, owner, mate]);
  await q(`select inbox_switch($1, $2, true)`, [ws, owner]);
  await q(`update send_settings set from_email = 'hi@juniper.co' where workspace_id = $1`, [ws]);
  return { ws, owner, mate, o: `owner-${t}@team.io`, m: `mate-${t}@team.io`, email: (await val(`select transactional_own($1, 'receipt') r`, [ws])) as string };
}
type S = Awaited<ReturnType<typeof setup>>;
const sent = (s: S, to: string) => val(`insert into email_messages (workspace_id, email_id, to_email, dedupe, tx, status, sent_at) values ($1, $2, $3, $4, true, 'sent', now()) returning id r`, [s.ws, s.email, to, randomUUID()]);
/** Someone answers; the conversation's ID. */
async function answer(s: S, from: string, text = "Hello", more: object = {}, message?: string) {
  const m = message ?? (await sent(s, from));
  const r = await val(`select inbox_take($1, $2, $3) r`, [m, randomUUID(), JSON.stringify({ from, from_name: from.split("@")[0], subject: "Re: June", text, message_id: `<${randomUUID()}>`, auto: false, spam: false, verified: true, ...more })]);
  return { m: m as string, id: r.id as string };
}
const jobs = (s: S) => q(`select round(extract(epoch from run_after - now()))::int wait from jobs where workspace_id = $1 and kind = 'inbox_note' and status = 'queued'`, [s.ws]);
async function run(s: S, fail?: (to: string) => Error | null) {
  const mail: Mail[] = [];
  const mailer = { send: async (m: Mail) => { const e = fail?.(m.to); if (e) throw e; mail.push(m); return "1"; } };
  const job: Job = { id: randomUUID(), workspace_id: s.ws, kind: "inbox_note", key: "inbox", payload: {}, attempts: 1, max_attempts: 3 };
  await inboxNote(rpc, { mailer, base: "https://app.test", from: "hello@agentsendly.test", replyDomain: "reply.test" })(job, new AbortController().signal);
  return mail.map((m) => m.to).sort();
}

test("a burst is one email, to the owners, and the next one waits", async () => {
  const s = await setup();
  const a = await answer(s, "ana@x.com", "One");
  await answer(s, "ana@x.com", "Two", {}, a.m);
  await answer(s, "ben@x.com");
  const first = await jobs(s);
  assert.ok(first.length === 1 && first[0].wait > 100 && first[0].wait <= 120);
  const batch = await val(`select inbox_note_take($1, '{}') r`, [s.ws]);
  assert.deepEqual(batch.people.map((p: { email: string; total: number; conversations: { who: string; text: string; count: number }[] }) => [p.email, p.total, p.conversations.map((c) => [c.who, c.text, c.count]).sort()]), [[s.o, 2, [["ana", "Two", 2], ["ben", "Hello", 1]]]]);
  await q(`select inbox_note_back($1, $2)`, [s.ws, batch.ids]);
  assert.deepEqual(await run(s), [s.o]);
  assert.deepEqual(await run(s), [], "once");
  await q(`delete from jobs where workspace_id = $1`, [s.ws]);
  await answer(s, "cat@x.com");
  const next = await jobs(s);
  assert.ok(next.length === 1 && next[0].wait > 800 && next[0].wait <= 900, String(next[0]?.wait));
});

test("whoever looks after it, else the ones who want it", async () => {
  const s = await setup();
  assert.deepEqual([await as(s.owner, `select inbox_notify_get($1) r`, [s.ws]), await as(s.mate, `select inbox_notify_get($1) r`, [s.ws])], ["all", "mine"]);
  const a = await answer(s, "ana@x.com");
  await as(s.owner, `select inbox_assign($1, $2, $3) r`, [s.ws, a.id, s.mate]);
  assert.deepEqual(await run(s), [s.m]);
  await as(s.mate, `select inbox_notify_set($1, 'none') r`, [s.ws]);
  await answer(s, "ana@x.com", "Again", {}, a.m);
  assert.deepEqual(await run(s), []);
  await as(s.mate, `select inbox_notify_set($1, 'all') r`, [s.ws]);
  await as(s.owner, `select inbox_notify_set($1, 'mine') r`, [s.ws]);
  await answer(s, "ben@x.com");
  assert.deepEqual(await run(s), [s.m]);
  // The one it was given to is gone: back to the ones who want it.
  await as(s.owner, `select inbox_notify_set($1, 'all') r`, [s.ws]);
  await q(`delete from members where workspace_id = $1 and user_id = $2`, [s.ws, s.mate]);
  await answer(s, "ana@x.com", "Anyone?", {}, a.m);
  assert.deepEqual(await run(s), [s.o]);
  await assert.rejects(as(s.mate, `select inbox_notify_set($1, 'all') r`, [s.ws]), /Workspace not found/);
});

test("automatic notes, spam, our own mail and what's answered start nothing", async () => {
  const s = await setup();
  const a = await answer(s, "ana@x.com");
  assert.deepEqual(await run(s), [s.o]);
  await q(`delete from jobs where workspace_id = $1`, [s.ws]);
  await answer(s, "ana@x.com", "I'm away", { auto: true }, a.m);
  await answer(s, "bad@x.com", "Win", { spam: true });
  assert.deepEqual(await jobs(s), []);
  for (const own of ["hello@agentsendly.test", "r-1@reply.test", "hi@juniper.co"]) await answer(s, own, "Hi", {}, await sent(s, "zed@x.com"));
  // An owner trying it out isn't told about themself.
  await answer(s, s.o);
  const b = await answer(s, "ben@x.com");
  await as(s.owner, `select inbox_state($1, $2, 'done') r`, [s.ws, b.id]);
  assert.deepEqual(await run(s), []);
});

test("tried again only while nobody has it", async () => {
  const s = await setup();
  await as(s.mate, `select inbox_notify_set($1, 'all') r`, [s.ws]);
  await answer(s, "ana@x.com");
  await assert.rejects(run(s, () => new SendError("Not now", { retry: true })), (e) => e instanceof JobError && e.retry !== false);
  let n = 0;
  assert.equal((await run(s, () => (++n === 1 ? null : new SendError("Not now", { retry: true })))).length, 1);
  assert.deepEqual(await run(s), []);
  await answer(s, "ben@x.com");
  assert.deepEqual(await run(s, () => new SendError("Gone quiet", { unknown: true })), []);
  assert.deepEqual(await run(s), [], "one that may have gone is never repeated");
});
