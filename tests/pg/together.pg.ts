// Where features meet (013_together.sql), on a real database: a topic someone turned off holds for both versions of an
// A/B test and for automations, and a domain added over the API follows the app's rules about old claims.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 2 });
after(() => pool.end());
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;

async function setup() {
  const ws = randomUUID();
  const dom = `g${ws.slice(0, 8)}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_email, address) values ($1, $2, '14 Elm St') on conflict (workspace_id) do update set from_email = excluded.from_email`, [ws, `hi@${dom}`]);
  const topic = await val(`insert into topics (workspace_id, name) values ($1, 'Offers') returning id r`, [ws]);
  await q(`insert into topic_optouts (workspace_id, email_clean, topic_id) values ($1, 'ana@x.com', $2)`, [ws, topic]);
  return { ws, topic: topic as string };
}
const email = (ws: string, kind: string) => val(`insert into emails (workspace_id, name, kind, status, marketing, subject, html, text) values ($1, 'June', $2, 'draft', true, 'Hi', '', '') returning id r`, [ws, kind]);
/** What the last look says about this email to this person, or null when it may go. */
async function guard(ws: string, id: string, to: string, tx = false) {
  const m = await val(`insert into email_messages (workspace_id, email_id, to_email, dedupe, vars, tx) values ($1, $2, $3, $4, '{}', $5) returning id r`, [ws, id, to, randomUUID(), tx]);
  return (await val(`select email_guard($1) r`, [m]))?.reason ?? null;
}

test("a topic turned off holds for both versions of a campaign", async () => {
  const s = await setup();
  const [a, b] = [await email(s.ws, "broadcast"), await email(s.ws, "broadcast")];
  await q(`insert into campaigns (email_id, workspace_id, audience, b_email_id) values ($1, $2, $3, $4)`, [a, s.ws, JSON.stringify({ everyone: true, topic: s.topic }), b]);
  for (const id of [a, b]) {
    assert.equal(await guard(s.ws, id, "ana@x.com"), "topic");
    assert.equal(await guard(s.ws, id, "ben@x.com"), null);
  }
});

test("and for an automation's emails, but never for a receipt", async () => {
  const s = await setup();
  const id = await email(s.ws, "journey");
  const auto = await val(`insert into automations (workspace_id, name, status, draft, live_version) values ($1, 'Welcome', 'live', '{}', 1) returning id r`, [s.ws]);
  await q(`insert into automation_versions (automation_id, workspace_id, version, body, flow, start) values ($1, $2, 1, $3, '{}', 'a')`, [auto, s.ws, JSON.stringify({ topic: s.topic })]);
  await q(`insert into automation_emails (automation_id, workspace_id, email_id) values ($1, $2, $3)`, [auto, s.ws, id]);
  assert.equal(await guard(s.ws, id, "ana@x.com"), "topic");
  assert.equal(await guard(s.ws, id, "ben@x.com"), null);
  assert.equal(await guard(s.ws, await email(s.ws, "transactional"), "ana@x.com", true), null);
});

test("over the API, an old claim nobody verified gives way and a working domain doesn't", async () => {
  const [one, two] = [await setup(), await setup()];
  const d = `claim-${one.ws.slice(0, 8)}.example`;
  await val(`select api_domain_add($1, $2) r`, [one.ws, d]);
  await assert.rejects(val(`select api_domain_add($1, $2) r`, [two.ws, d]), /already added/);
  await q(`update sending_domains set created_at = now() - interval '8 days' where domain = $1`, [d]);
  await assert.rejects(val(`select api_domain_add($1, $2) r`, [one.ws, d]), /already added/, "its own isn't made twice");
  await val(`select api_domain_add($1, $2) r`, [two.ws, d]);
  assert.equal(await val(`select workspace_id r from sending_domains where domain = $1`, [d]), two.ws);
  await q(`update sending_domains set status = 'verified', verified_at = now() - interval '8 days', created_at = now() - interval '9 days' where domain = $1`, [d]);
  await assert.rejects(val(`select api_domain_add($1, $2) r`, [one.ws, d]), /already added/);
});
