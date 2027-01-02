// What the two log screens read (015_log_screens.sql): a workspace's API requests, page by page with nothing skipped or
// shown twice, and one event with what it started or what stood in the way. Only its own members read either.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
after(() => pool.end());
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;

async function setup() {
  const [ws, user] = [randomUUID(), randomUUID()];
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [user, `o-${ws.slice(0, 8)}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'member')`, [ws, user]);
  return { ws, user };
}
async function as<T>(user: string, sql: string, p: unknown[]): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)`, [JSON.stringify({ sub: user, role: "authenticated" }), user]);
    await c.query("set local role authenticated");
    return (await c.query(sql, p)).rows[0]?.r as T;
  } finally {
    await c.query("rollback");
    c.release();
  }
}
type Req = { id: number; status: number; request_id: string; key_name: string; test: boolean; created_at: string };

test("requests: every one once across pages, with filters, for members only", async () => {
  const [s, other] = [await setup(), await setup()];
  const ids: string[] = [];
  for (const [name, isTest] of [["Shop", false], ["CI", true]] as const) {
    const h = createHash("sha256").update(randomUUID()).digest("hex");
    ids.push((await q(`insert into api_keys (workspace_id, name, prefix, key_hash, test) values ($1, $2, 'as_abcd', $3, $4) returning id`, [s.ws, name, h, isTest]))[0].id);
    // One statement, so all of them have the same time: the page after has to go by the ID.
    await q(`select api_request_log($1, 'GET', '/api/v1/me', case when i % 3 = 0 then 404 else 200 end, 5, $2 || i, null, null) from generate_series(1, 6) i`, [h, name]);
  }
  await q(`update api_keys set revoked_at = now() where id = $1`, [ids[0]]);
  const find = (o: { cls?: string; key?: string; req?: string; from?: Req; limit?: number } = {}) => as<Req[]>(s.user, `select api_requests_find($1, $2, $3, $4, $5, $6, $7) r`, [s.ws, o.cls ?? null, o.key ?? null, o.req ?? null, o.from?.created_at ?? null, o.from?.id ?? null, o.limit ?? 100]);
  const all: Req[] = [];
  for (let page = await find({ limit: 5 }); page.length; page = await find({ limit: 5, from: all.at(-1) })) all.push(...page);
  assert.equal(all.length, 12);
  assert.equal(new Set(all.map((r) => r.id)).size, 12);
  assert.equal((await find({ cls: "error" })).length, 4);
  assert.equal((await find({ cls: "ok" })).length, 8);
  const shop = await find({ key: ids[0] });
  assert.ok(shop.length === 6 && shop.every((r) => r.key_name === "Shop" && !r.test), "a revoked key's requests stay");
  assert.deepEqual((await find({ req: " CI4 " })).map((r) => [r.request_id, r.test]), [["CI4", true]]);
  await assert.rejects(as(other.user, `select api_requests_find($1) r`, [s.ws]), /Workspace not found/);
});

test("an event says what it started, or what stands in the way", async () => {
  const [s, other] = [await setup(), await setup()];
  type Ev = { started: number; automations: { name: string }[]; live: number; blocked: string | null; data: object };
  const send = async (email: string, name = "trial_started") => (await q(`select event_take($1, $2, $3, '{"plan":"pro"}') r`, [s.ws, name, email]))[0].r.id as string;
  const get = (id: string) => as<Ev | null>(s.user, `select app_event_get($1, $2) r`, [s.ws, id]);
  const before = await get(await send("ana@shop.io"));
  assert.deepEqual([before!.started, before!.automations, before!.live, before!.data], [0, [], 0, { plan: "pro" }]);
  const auto = (await q(`insert into automations (workspace_id, name, status, live_version, trigger_kind, trigger_ref, draft) values ($1, 'Trial', 'live', 1, 'event', 'trial_started', '{}') returning id`, [s.ws]))[0].id;
  await q(`insert into automation_versions (automation_id, version, workspace_id, body, flow, start) values ($1, 1, $2, '{}', '{"end":{"kind":"end"}}', 'end')`, [auto, s.ws]);
  const on = await get(await send("bo@shop.io"));
  assert.deepEqual([on!.started, on!.automations.map((a) => a.name), on!.live], [1, ["Trial"], 1]);
  const again = await get(await send("bo@shop.io"));
  assert.deepEqual([again!.started, again!.automations, again!.live, again!.blocked], [0, [], 1, null], "not the run of the event before");
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, 'cy@shop.io', 'unsubscribed', 'test')`, [s.ws]);
  const id = await send("cy@shop.io");
  assert.deepEqual([(await get(id))!.started, (await get(id))!.blocked], [0, "unsubscribed"]);
  await assert.rejects(as(other.user, `select app_event_get($1, $2) r`, [s.ws, id]), /Workspace not found/);
  assert.equal(await as(other.user, `select app_event_get($1, $2) r`, [other.ws, id]), null);
});
