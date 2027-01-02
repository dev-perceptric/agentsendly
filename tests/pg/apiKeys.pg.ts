// API keys (014_api_keys.sql) on a real database: replacing one keeps its limits and its webhooks and leaves the old one
// working for the hours picked; addresses are checked and kept; only owners and admins do any of it; every change is in
// the audit log; and the owners hear about new and ending keys.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";
import { sendingEmail, type SendingInfo } from "../../src/mail/lib/email/sendingNote.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
after(() => pool.end());
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;
const hash = () => createHash("sha256").update(randomUUID()).digest("hex");
const check = async (h: string) => (await q(`select * from api_key_check($1)`, [h]))[0];

async function setup() {
  const ws = randomUUID();
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  const people: Record<string, string> = {};
  for (const role of ["owner", "admin", "member"]) {
    people[role] = randomUUID();
    await q(`insert into auth.users (id, email) values ($1, $2)`, [people[role], `${role}-${ws.slice(0, 8)}@team.io`]);
    await q(`insert into members (workspace_id, user_id, role) values ($1, $2, $3)`, [ws, people[role], role]);
  }
  return { ws, people };
}
type S = Awaited<ReturnType<typeof setup>>;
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
async function make(s: S, o: { role?: string; ips?: string[]; days?: number; test?: boolean } = {}) {
  const h = hash();
  const id = await as(s.people[o.role ?? "owner"]!, `select create_api_key_v3($1, 'App', 'as_abcd', $2, '{emails:send}', now() + make_interval(days => $3), $4, null, $5) r`, [s.ws, h, o.days ?? null, !!o.test, o.ips ?? null]);
  return { id: id as string, h };
}
const replace = async (s: S, id: string, hours: number, role = "owner") => {
  const h = hash();
  return { id: (await as(s.people[role]!, `select replace_api_key($1, 'as_efgh', $2, $3) r`, [id, h, hours])) as string, h };
};
const log = (s: S) => q(`select action, actor_kind, actor_label, target_label from public.audit_events where workspace_id = $1 order by id`, [s.ws]);

test("a replaced key works until its time is up, and the new one has its limits and webhooks", async () => {
  const s = await setup();
  const a = await make(s, { ips: ["203.0.113.9"], days: 30 });
  await q(`insert into webhook_endpoints (workspace_id, sealed, host, secret_hint, events, active, api_key_id) values ($1, 'x', 'app.example', 'abcd', '{email.sent}', true, $2)`, [s.ws, a.id]);
  const b = await replace(s, a.id, 24);
  const [old, now] = [await check(a.h), await check(b.h)];
  assert.ok(old && !old.expired && Date.parse(old.expires_at) - Date.now() < 24 * 3_600_000 + 5000);
  assert.deepEqual([now.name, now.scopes, now.allowed_ips, now.test], ["App", ["emails:send"], ["203.0.113.9/32"], false]);
  assert.ok(Math.abs(Date.parse(now.expires_at) - Date.now() - 30 * 86_400_000) < 60_000, "as long as the first had");
  await assert.rejects(replace(s, a.id, 24), /already replaced/);
  await q(`update api_keys set expires_at = now() - interval '1 minute' where id = $1`, [a.id]);
  assert.equal((await check(a.h)).expired, true);
  // The webhook goes with the new key, not the old one.
  await q(`update api_keys set revoked_at = now() where id = $1`, [a.id]);
  assert.equal(await val(`select api_key_id r from webhook_endpoints where workspace_id = $1`, [s.ws]), b.id);
});

test("replacing with no hours stops the old key at once", async () => {
  const s = await setup();
  const a = await make(s);
  const b = await replace(s, a.id, 0);
  assert.equal(await check(a.h), undefined);
  assert.ok(await check(b.h));
  assert.deepEqual((await log(s)).map((x) => x.action), ["api_key.created", "api_key.replaced"], "one line, not two");
});

test("addresses are cleaned, limited and can be changed", async () => {
  const s = await setup();
  const a = await make(s, { ips: [" 203.0.113.7 ", "203.0.113.7", "198.51.100.9/24", "2001:DB8::1", ""] });
  assert.deepEqual((await check(a.h)).allowed_ips, ["203.0.113.7/32", "198.51.100.0/24", "2001:db8::1/128"]);
  for (const [bad, why] of [["example.com", /Not an IP address: example.com/], ["300.1.1.1", /Not an IP/], ["0.0.0.0/0", /every address/]] as const) await assert.rejects(make(s, { ips: [bad] }), why);
  await assert.rejects(make(s, { ips: Array.from({ length: 21 }, (_, i) => `203.0.113.${i}`) }), /Up to 20 addresses/);
  await as(s.people.admin!, `select api_key_ips($1, $2) r`, [a.id, []]);
  assert.equal((await check(a.h)).allowed_ips, null);
});

test("members, and people from another workspace, can't", async () => {
  const [s, other] = [await setup(), await setup()];
  const a = await make(s);
  await assert.rejects(make(s, { role: "member" }), /Only an owner or admin/);
  for (const who of [s.people.member!, other.people.owner!]) {
    await assert.rejects(as(who, `select replace_api_key($1, 'as_efgh', $2, 24) r`, [a.id, hash()]), /Key not found/);
    await assert.rejects(as(who, `select api_key_ips($1, '{203.0.113.7}') r`, [a.id]), /Key not found/);
  }
  await assert.rejects(as(s.people.owner!, `select * from api_key_check($1)`, [a.h]), /permission denied/);
  await assert.rejects(as(s.people.owner!, `select key_hash r from api_keys where id = $1`, [a.id]), /permission denied/);
});

test("the audit log has who did each thing, and the app itself when nobody did", async () => {
  const s = await setup();
  const a = await make(s, { role: "admin" });
  await as(s.people.owner!, `select api_key_ips($1, '{203.0.113.7}') r`, [a.id]);
  await as(s.people.owner!, `select revoke_api_key($1) r`, [a.id]);
  const b = await make(s);
  await q(`update api_keys set revoked_at = now() where id = $1`, [b.id]);
  const t = s.ws.slice(0, 8);
  assert.deepEqual((await log(s)).map((x) => [x.action, x.actor_kind, x.actor_label]), [
    ["api_key.created", "user", `admin-${t}@team.io`],
    ["api_key.changed", "user", `owner-${t}@team.io`],
    ["api_key.deleted", "user", `owner-${t}@team.io`],
    ["api_key.created", "user", `owner-${t}@team.io`],
    ["api_key.deleted", "system", null],
  ]);
});

test("owners hear about a new key, and once about one they use that's ending", async () => {
  const s = await setup();
  const about = async () => (await q(`select payload->>'about' a from jobs where workspace_id = $1 and kind = 'sending_note' order by created_at`, [s.ws])).map((r) => r.a);
  await make(s, { test: true });
  assert.deepEqual(await about(), [], "not for a test key");
  const a = await make(s, { days: 5 });
  await make(s, { days: 5 });
  await make(s, { days: 60 });
  await q(`delete from jobs where workspace_id = $1`, [s.ws]);
  await q(`update api_keys set last_used_at = now() where id = $1`, [a.id]);
  await q(`select keys_ending()`);
  await q(`select keys_ending()`);
  assert.deepEqual(await about(), ["key_ending"], "only the one in use, once");
  const info = (await val(`select key_note_info($1, $2) r`, [s.ws, a.id])) as SendingInfo;
  assert.equal(info.owners.length, 2);
  for (const k of ["key_made", "key_ending"] as const) {
    const m = sendingEmail(k, info, { base: "https://app.example" });
    assert.ok(m.subject.includes("App") && m.html.includes("https://app.example/keys"));
    assert.ok(!m.html.includes(a.h) && !m.text.includes(a.h));
  }
  await q(`update api_keys set revoked_at = now() where id = $1`, [a.id]);
  assert.equal(await val(`select key_note_info($1, $2) r`, [s.ws, a.id]), null);
});
