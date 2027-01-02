// Steadiness on a real database, with the worker's own code: workspaces take turns, a slow webhook address has three
// loops at most, caps follow the plan, the worker's beat and the oldest wait are seen, a job that failed for good is
// counted once, old data goes in steps, and a domain nobody proved can be added by someone else.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import pg from "pg";
import type { Job } from "../../src/mail/lib/jobs.ts";
import { send } from "../../worker/jobs/email.ts";
import { pgRpc } from "../../worker/rpc.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 6 });
const rpc = pgRpc(pool);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const one = async <T = Record<string, unknown>>(sql: string, p: unknown[] = []) => (await q(sql, p))[0] as T;
after(() => pool.end());
before(async () => {
  process.env.SECRETS_KEY = "s".repeat(40);
  await q(`delete from jobs`);
});

async function workspace(plan = "50k") {
  const ws = randomUUID();
  const owner = randomUUID();
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', $2)`, [ws, plan]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `${owner.slice(0, 8)}@t.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
  return { ws, owner };
}

test("a day and a second are as big as the plan, and a number set by hand stays", async () => {
  const caps = async (ws: string) => one<{ per_day: number; per_second: number }>(`select per_day, per_second from send_settings_of($1)`, [ws]);
  const { ws } = await workspace("10k");
  assert.deepEqual(await caps(ws), { per_day: 50_000, per_second: 14 });
  await q(`update workspaces set plan = '1m' where id = $1`, [ws]);
  assert.deepEqual(await caps(ws), { per_day: 1_000_000, per_second: 100 });
  await q(`update workspaces set plan = 'free' where id = $1`, [ws]);
  assert.deepEqual(await caps(ws), { per_day: 50_000, per_second: 14 });
  await q(`update send_settings set per_day = 777 where workspace_id = $1`, [ws]);
  await q(`update workspaces set plan = '250k' where id = $1`, [ws]);
  assert.deepEqual(await caps(ws), { per_day: 777, per_second: 40 });
  // A paid workspace from the start, and the same each way in.
  assert.deepEqual(await caps((await workspace("500k")).ws), { per_day: 500_000, per_second: 60 });
});

test("one webhook address has three under way at most, and the others go past it", async () => {
  const { ws } = await workspace();
  const end = async () => (await one<{ id: string }>(`insert into webhook_endpoints (workspace_id, host, sealed, secret_hint, events) values ($1, 'x.test', 's', 'h', '{email.sent}') returning id`, [ws])).id;
  const [slow, fine] = [await end(), await end()];
  const add = async (endpoint: string) => {
    const id = (await one<{ id: string }>(`insert into webhook_deliveries (workspace_id, endpoint_id, event, body, frozen) values ($1, $2, 'email.sent', '{}', true) returning id`, [ws, endpoint])).id;
    await q(`select enqueue_job($1, 'webhook_deliver', $2, $3, 0, 9)`, [ws, id, { delivery_id: id }]);
    return id;
  };
  for (let i = 0; i < 6; i++) await add(slow);
  const late = await add(fine);
  const claim = () => q(`select * from claim_webhook_job('w', 120, 3)`) as Promise<Job[]>;
  const got = [await claim(), await claim(), await claim(), await claim(), await claim()].map((x) => x[0]);
  assert.equal(got[3]?.key, late);
  assert.equal(got[4], undefined);
  await q(`select finish_job($1, 'w', true, null, null)`, [got[0]!.id]);
  assert.notEqual((await claim())[0], undefined);
  await q(`delete from jobs`);
});

test("a long send gives up its place when another workspace waits, and goes to the back of the line", async () => {
  const [a, b] = [await workspace(), await workspace()];
  const dom = `r${a.ws.slice(0, 8)}.acme.com`;
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [a.ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`select send_settings_of($1)`, [a.ws]);
  await q(`update send_settings set from_name = 'J', from_email = $2, per_second = 1 where workspace_id = $1`, [a.ws, `hi@${dom}`]);
  const email = (await one<{ id: string }>(`select transactional_own($1, 'receipt') id`, [a.ws])).id;
  for (let i = 0; i < 20; i++) await q(`select transactional_send_v2($1, $2, $3, '{}', $4, null, $5, null)`, [a.ws, email, `p${i}@x.com`, randomUUID(), { subject: "Hi", body: { html: "<p>Hi</p>", text: "Hi" } }]);
  await q(`delete from jobs`);
  const sent: string[] = [];
  const run = () =>
    send(rpc, { sender: { send: async (m) => (sent.push(String(m.to)), randomUUID()) }, base: "https://app.test", roundMs: 20_000, takeTurns: true, sleep: async () => {} })(
      { id: randomUUID(), workspace_id: a.ws, kind: "send", key: a.ws, payload: {}, attempts: 1, max_attempts: 3 },
      new AbortController().signal,
    );
  await q(`insert into jobs (workspace_id, kind, key, run_after) values ($1, 'send', $2, now() - interval '5 seconds')`, [b.ws, b.ws]);
  await run();
  assert.ok(sent.length > 0 && sent.length < 20, String(sent.length));
  const line = await q(`select workspace_id, priority from jobs where kind = 'send' and status = 'queued' order by priority, run_after`);
  assert.deepEqual(line, [{ workspace_id: b.ws, priority: 1 }, { workspace_id: a.ws, priority: 1 }]);
  // Nobody waiting: it goes on to the end, and everyone got one.
  await q(`delete from jobs`);
  await run();
  assert.equal(new Set(sent).size, 20);
  assert.equal(sent.length, 20);
});

test("the beat and the oldest ready send are seen; a later one isn't late", async () => {
  await q(`delete from worker_beats; delete from jobs`);
  const health = async () => (await one<{ h: { beat_s: number | null; info: unknown; waiting: Record<string, number> } }>(`select worker_health() h`)).h;
  assert.deepEqual(await health(), { beat_s: null, info: null, waiting: { send: 0, webhook_deliver: 0, campaign_send: 0 } });
  await rpc("worker_beat", { p_worker: "w1", p_info: { ses: "ok" } });
  const { ws } = await workspace();
  await q(`insert into jobs (workspace_id, kind, run_after) values ($1, 'send', now() + interval '1 hour'), ($1, 'campaign_send', now() - interval '400 seconds')`, [ws]);
  const h = await health();
  assert.ok(h.beat_s! <= 1);
  assert.deepEqual(h.info, { ses: "ok" });
  assert.equal(h.waiting.send, 0);
  assert.ok(h.waiting.campaign_send! >= 400);
  await q(`delete from jobs`);
});

test("a job that can't be done counts for the failure email; one replaced by a newer doesn't", async () => {
  const { ws } = await workspace();
  const fail = async (kind: string, newer = false) => {
    const id = (await one<{ id: string }>(`insert into jobs (workspace_id, kind, key, status, locked_by, locked_until, attempts) values ($1, $2, 'k', 'running', 'w', now() + interval '1 minute', 1) returning id`, [ws, kind])).id;
    if (newer) await q(`insert into jobs (workspace_id, kind, key) values ($1, $2, 'k')`, [ws, kind]);
    await q(`select finish_job($1, 'w', false, 'no', $2)`, [id, newer ? null : -1]);
  };
  await fail("zz_a");
  await fail("zz_b", true);
  assert.deepEqual(await q(`select name, code, n::int from ops_failures where name like 'zz_%'`), [{ name: "zz_a", code: "can't be done", n: 1 }]);
});

test("old data goes a few at a time, a campaign's too, and what still waits keeps its own", async () => {
  const { ws } = await workspace();
  const email = (await one<{ id: string }>(`select transactional_own($1, 'receipt') id`, [ws])).id;
  const add = (tx: boolean, status: string, days: number) =>
    q(`insert into email_messages (workspace_id, email_id, to_email, tx, status, vars, dedupe, created_at, send_after) values ($1, $2, $3, $4, $5, '{"a": 1}', $7, now() - make_interval(days => $6), now() + interval '9 days')`, [ws, email, `${randomUUID()}@x.com`, tx, status, days, randomUUID()]);
  for (let i = 0; i < 3; i++) await add(false, "delivered", 31);
  await add(false, "queued", 31);
  await add(false, "delivered", 29);
  await add(true, "delivered", 31);
  const step = async () => (await one<{ more: boolean }>(`select retention_step(2) more`)).more;
  assert.equal(await step(), true);
  for (let i = 0; i < 5 && (await step()); i++);
  const left = await q(`select tx, status from email_messages where workspace_id = $1 and vars <> '{}' order by created_at`, [ws]);
  assert.deepEqual(left, [{ tx: false, status: "queued" }, { tx: false, status: "delivered" }]);
  await q(`select transactional_daily()`);
});

test("a domain nobody proved for a week can be added by another workspace; a proven or new one can't", async () => {
  const [a, b] = [await workspace(), await workspace()];
  const add = async (s: typeof a, domain: string) => {
    const c = await pool.connect();
    try {
      await c.query("begin");
      await c.query(`select set_config('request.jwt.claim.sub', $1, true)`, [s.owner]);
      const r = await c.query(`select * from sending_domain_add($1, $2)`, [s.ws, domain]);
      await c.query("commit");
      return r.rows[0] as { id: string; workspace_id: string };
    } catch (e) {
      await c.query("rollback");
      throw e;
    } finally {
      c.release();
    }
  };
  const d = `claim-${a.ws.slice(0, 8)}.com`;
  const first = await add(a, d);
  await assert.rejects(add(b, d), /already added/);
  await q(`update sending_domains set created_at = now() - interval '8 days', status = 'verified', verified_at = now() where id = $1`, [first.id]);
  await assert.rejects(add(b, d), /already added/);
  // Ready once, and lost: still theirs.
  await q(`update sending_domains set status = 'pending', verified_at = null, lost_at = now() where id = $1`, [first.id]);
  await assert.rejects(add(b, d), /already added/);
  await q(`update sending_domains set lost_at = null, tx_ready = false where id = $1`, [first.id]);
  await assert.rejects(add(a, d), /already added/);
  assert.equal((await add(b, d)).workspace_id, b.ws);
  assert.equal((await q(`select 1 from sending_domains where domain = $1`, [d])).length, 1);
});
