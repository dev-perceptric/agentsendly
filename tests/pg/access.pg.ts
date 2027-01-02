// Who may do what, and who a send may reach (008_access.sql), on a real database: only owners and admins make and revoke
// API keys; tests reach the workspace's own people and stop at 200 a day; an email with no From address borrows the
// test sender; copies skip blocked addresses; and a campaign leaves room for the app's own emails.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
after(() => pool.end());
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;

async function setup(from = true) {
  const ws = randomUUID();
  const t = ws.slice(0, 8);
  const dom = `t${t}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  const people: Record<string, string> = {};
  for (const role of ["owner", "admin", "member"]) {
    people[role] = randomUUID();
    await q(`insert into auth.users (id, email) values ($1, $2)`, [people[role], `${role}-${t}@team.io`]);
    await q(`insert into members (workspace_id, user_id, role) values ($1, $2, $3)`, [ws, people[role], role]);
  }
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Juniper', $2, '14 Elm St') on conflict (workspace_id) do update set from_email = excluded.from_email, address = excluded.address`, [ws, from ? `hi@${dom}` : null]);
  const email = await val(`insert into emails (workspace_id, name, kind, subject, html, text, status, marketing, slug, built_rev) values ($1, 'Receipt', 'transactional', 'Hi', '<html><body>Hi</body></html>', 'Hi', 'draft', false, 'receipt', 0) returning id r`, [ws]);
  return { ws, people, email: email as string, team: `owner-${t}@team.io`, dom };
}
type S = Awaited<ReturnType<typeof setup>>;
type Sent = { id: string; status: string };
const send = (s: S, to: string, opts: object = {}): Promise<Sent> => val(`select transactional_send_v2($1, $2, $3, '{}', $4, null, $5, null) r`, [s.ws, s.email, to, randomUUID(), opts]);
const block = (s: S, email: string, reason = "bounced") => q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, $2, $3, 'test')`, [s.ws, email, reason]);

/** Runs SQL as a signed-in person. */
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
const makeKey = (s: S, role: string) => as(s.people[role]!, `select create_api_key_v2($1, 'Key', 'as_abcd', $2, null, null, false, null) r`, [s.ws, (randomUUID() + randomUUID()).replaceAll("-", "")]);

/** Runs with a test sender set, and takes it away after. Other tests in this file run one after another. */
async function withTester(run: (tester: string) => Promise<void>) {
  await q(`update app_config set value = 'test@tester.example' where key = 'test_sender'`);
  try {
    await run("test@tester.example");
  } finally {
    await q(`update app_config set value = '' where key = 'test_sender'`);
  }
}

test("owners and admins make and revoke API keys, members don't", async () => {
  const s = await setup();
  const key = await makeKey(s, "owner");
  assert.ok(await makeKey(s, "admin"));
  await assert.rejects(makeKey(s, "member"), /Only an owner or admin/);
  await assert.rejects(as(s.people.member!, `select revoke_api_key($1) r`, [key]), /Key not found/);
  const other = await setup();
  await assert.rejects(makeKey({ ...s, people: other.people }, "owner"), /Workspace not found/);
  await as(s.people.admin!, `select revoke_api_key($1) r`, [key]);
  assert.ok(await val(`select revoked_at r from api_keys where id = $1`, [key]));
  assert.equal(await val(`select created_by r from api_keys where id = $1`, [key]), s.people.owner, "so 'This wasn't me' finds it");
});

test("a test reaches the workspace's own people only, and stops at 200 a day", async () => {
  const s = await setup();
  await assert.rejects(send(s, "ana@example.com", { test: true }), /test_members_only/);
  assert.equal((await send(s, s.team, { test: true })).status, "queued");
  // A test key's sends to anyone else only pretend, so they aren't held to it.
  assert.equal((await send(s, "ana@example.com", { test_key: true })).status, "delivered");
  await q(`insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx, test) select $1, $2, $3, 't' || n, '{}', true, true from generate_series(1, 199) n`, [s.ws, s.email, s.team]);
  await assert.rejects(send(s, s.team, { test: true }), /test_limit_exceeded/);
  assert.equal((await send(s, "ana@example.com", { test_key: true })).status, "delivered");
  assert.equal((await send(s, "ana@example.com")).status, "queued", "real sends go on");
});

test("with no From address, the test sender carries it to the team and nobody else", async () => {
  const s = await setup(false);
  await assert.rejects(send(s, s.team), /no_sender/);
  await withTester(async (tester) => {
    const r = await send(s, s.team);
    assert.equal(await val(`select tx_extra->>'from' r from email_messages where id = $1`, [r.id]), tester);
    const [m] = (await val(`select send_claim($1) r`, [s.ws])) as { from_email: string }[];
    assert.equal(m?.from_email, tester);
    await assert.rejects(send(s, "ana@example.com"), /no_sender/);
    await assert.rejects(send(s, s.team, { cc: ["ana@example.com"] }), /no_sender/);
    await assert.rejects(send(s, s.team, { key_domain: s.dom }), /no_sender/);
  });
});

test("copies skip blocked addresses, when it's made and again as it goes", async () => {
  const s = await setup();
  await block(s, "bad@example.com");
  await block(s, "left@example.com", "unsubscribed");
  const r = await send(s, "ana@example.com", { cc: ["bad@example.com", "left@example.com", "late@example.com"], bcc: ["bad@example.com"] });
  const extra = await val(`select tx_extra r from email_messages where id = $1`, [r.id]);
  assert.deepEqual([extra.cc, extra.bcc], [["left@example.com", "late@example.com"], undefined], "a receipt still goes to someone who left the newsletter");
  await block(s, "late@example.com", "complained");
  const [m] = (await val(`select send_claim($1) r`, [s.ws])) as { cc: string[]; bcc: null }[];
  assert.deepEqual([m?.cc, m?.bcc], [["left@example.com"], null]);
  const o = await send(s, "ana@example.com", { optional: true, cc: ["left@example.com"] });
  assert.equal(await val(`select tx_extra->'cc' r from email_messages where id = $1`, [o.id]), null, "an optional one doesn't");
});

test("a campaign keeps room for the app's emails, at last week's pace and up to a tenth of the plan", async () => {
  const s = await setup();
  assert.equal(await val(`select tx_reserve($1) r`, [s.ws]), 0, "nothing is held back for someone who only sends campaigns");
  await q(`insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx, tx_counted, status, sent_at) select $1, $2, 'a@x.com', 'w' || n, '{}', true, true, 'sent', now() from generate_series(1, 7) n`, [s.ws, s.email]);
  const days = await val(`select (date_trunc('month', now()) + interval '1 month')::date - now()::date r`);
  assert.equal(await val(`select tx_reserve($1) r`, [s.ws]), days);
  await q(`insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx, tx_counted, status, sent_at) select $1, $2, 'a@x.com', 'v' || n, '{}', true, true, 'sent', now() from generate_series(1, 7000) n`, [s.ws, s.email]);
  assert.equal(await val(`select tx_reserve($1) r`, [s.ws]), 1000);
  const id = randomUUID();
  await q(`select contacts_import($1, 'signups', null, $2)`, [s.ws, JSON.stringify([{ email: "ana@x.com" }, { email: "ben@x.com" }])]);
  await q(`insert into emails (id, workspace_id, name, kind, subject, html, text, status, marketing, doc) values ($1, $2, 'News', 'broadcast', 'News', '', '', 'draft', true, '{}')`, [id, s.ws]);
  await q(`insert into campaigns (email_id, workspace_id, audience) values ($1, $2, '{"everyone": true}')`, [id, s.ws]);
  await q(`insert into tx_month (workspace_id, month, sends) values ($1, date_trunc('month', now())::date, 8999)`, [s.ws]);
  const html = '<html><body><a href="{{unsubscribe_url}}">Out</a> {{company_address}}</body></html>';
  const start = () => val(`select campaign_send($1, $2, $3, null, $4) r`, [s.ws, id, s.people.owner, JSON.stringify({ rev: 0, html, text: "{{unsubscribe_url}} {{company_address}}", links: [], preheader: "" })]);
  await assert.rejects(start(), /has 1,001 emails left this month, and 1,000 of them are kept/);
  await q(`update tx_month set sends = 8998 where workspace_id = $1`, [s.ws]);
  assert.equal((await start()).people, 2);
});
