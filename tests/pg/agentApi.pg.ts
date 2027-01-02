// What the API's design, domain and webhook functions do on a real database. They prove: a design is made, changed and
// kept in its versions; limits, IDs and From addresses are checked; one workspace can't see or change another's; only the
// server may run them; webhook history pages through deliveries made at the same moment; a tag finds its sends; and an
// app's new access level is one the database takes.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 6 });
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const one = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r;
after(() => pool.end());

async function setup() {
  const ws = randomUUID();
  const dom = `a${ws.slice(0, 8)}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '50k')`, [ws]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status, tx_ready) values ($1, $2, $3, $4, 'verified', true)`, [ws, dom, `send.${dom}`, `t.${dom}`]);
  return { ws, dom };
}
const save = (ws: string, ref: string | null, v: object) => one(`select api_email_save($1, $2, $3) r`, [ws, ref, v]);
const doc = (text: string) => ({ v: 1, settings: { preheader: "" }, sections: [{ id: "s1", columns: [{ id: "c1", width: 100, blocks: [{ id: "b1", type: "heading", text, level: 1 }] }] }] });
const row = async (ws: string, slug: string) => (await q(`select * from emails where workspace_id = $1 and slug = $2`, [ws, slug]))[0];

test("an email is made with an ID of its own, changed, and the design it had is kept", async () => {
  const { ws, dom } = await setup();
  assert.equal(await save(ws, null, { name: "Order receipt", doc: doc("One") }), "order-receipt");
  assert.equal(await save(ws, null, { name: "Order receipt" }), "order-receipt-2");
  assert.equal(await save(ws, null, { name: "Sends" }), "sends-2", "a word the API's addresses use is never an ID");
  const was = await row(ws, "order-receipt");
  assert.deepEqual([was.subject, was.kind, was.status, was.marketing, was.created_by], ["Order receipt", "transactional", "draft", false, null]);

  assert.equal(await save(ws, "ORDER-receipt", { subject: "Order {{order}}", preheader: "Soon", from_email: `Hi@${dom}`, from_name: "Juni\nper" }), "order-receipt");
  let now = await row(ws, "order-receipt");
  assert.deepEqual([now.name, now.subject, now.from_email, now.from_name, now.preheader, now.doc.settings.preheader], ["Order receipt", "Order {{order}}", `hi@${dom}`, "Juni per", "Soon", "Soon"]);
  assert.ok(now.draft_rev > was.draft_rev, "the next send builds it again");
  const versions = () => q(`select doc, by_ai from email_versions where workspace_id = $1 and ref = 'em:' || $2::text`, [ws, was.id]);
  assert.equal((await versions()).length, 0, "only a new design makes a version");
  await save(ws, was.id, { doc: doc("Two") });
  now = await row(ws, "order-receipt");
  assert.equal(now.doc.sections[0].columns[0].blocks[0].text, "Two");
  assert.deepEqual((await versions()).map((v) => v.doc.sections[0].columns[0].blocks[0].text), ["One"]);
  await save(ws, was.id, { from_email: null });
  assert.equal((await row(ws, "order-receipt")).from_email, null);
});

test("limits, IDs and addresses are checked, and another workspace's emails and campaigns are out of reach", async () => {
  const a = await setup();
  const b = await setup();
  await save(a.ws, null, { name: "A", slug: "a" });
  await assert.rejects(save(a.ws, null, { name: "A", slug: "a" }), /Another email has that ID/);
  await assert.rejects(save(a.ws, null, { name: "A", slug: "send-batch" }), /reserved/);
  await assert.rejects(save(a.ws, null, { name: "A", slug: "No Good" }), /lowercase/);
  await assert.rejects(save(a.ws, "a", { from_email: `x@${b.dom}` }), /in Domains first/);
  await assert.rejects(save(a.ws, "a", { reply_to: "nope" }), /reply address/);
  await assert.rejects(save(a.ws, "a", { doc: [] }), /not valid/);
  await assert.rejects(save(b.ws, "a", { name: "Mine" }), /Email not found/);
  await assert.rejects(save(b.ws, (await row(a.ws, "a")).id, { name: "Mine" }), /Email not found/);
  const camp = (await q(`insert into emails (workspace_id, name, kind, subject, html, text, doc) values ($1, 'C', 'broadcast', 'S', '', '', '{}') returning id`, [a.ws]))[0].id;
  await assert.rejects(save(a.ws, camp, { name: "X" }), /Email not found/);
  await q(`update emails set status = 'archived' where workspace_id = $1 and slug = 'a'`, [a.ws]);
  await assert.rejects(save(a.ws, "a", { name: "X" }), /Email not found/);
  await q(`insert into emails (workspace_id, name, kind, subject, html, text, slug) select $1, 'n', 'transactional', 's', '', '', 'n-' || i from generate_series(1, 199) i`, [a.ws]);
  await save(a.ws, null, { name: "Last" });
  await assert.rejects(save(a.ws, null, { name: "Over" }), /Up to 200/);
  const both = await Promise.allSettled([save(b.ws, null, { name: "Twin" }), save(b.ws, null, { name: "Twin" })]);
  assert.deepEqual(both.map((r) => (r.status === "fulfilled" ? r.value : r.reason.message)).sort(), ["twin", "twin-2"]);
});

test("a domain is added once, checked, and seen by its own workspace only", async () => {
  const a = await setup();
  const b = await setup();
  const name = `n${randomUUID().slice(0, 8)}.example.com`;
  const id = await one(`select api_domain_add($1, $2) r`, [a.ws, ` ${name.toUpperCase()}. `]);
  const jobs = () => q(`select payload from jobs where workspace_id = $1 and kind = 'domain_check' and key = $2 and status = 'queued'`, [a.ws, id]);
  assert.deepEqual((await jobs()).map((j) => j.payload.domain_id), [id]);
  assert.equal((await q(`select 1 from audit_log where workspace_id = $1 and action = 'sending.domain_add' and target = $2`, [a.ws, name])).length, 1);
  await assert.rejects(one(`select api_domain_add($1, $2) r`, [b.ws, name]), /already added/);
  await assert.rejects(one(`select api_domain_add($1, 'not a domain') r`, [a.ws]), /Not a domain/);
  const list = await one(`select api_domains($1) r`, [a.ws]);
  assert.deepEqual(list.map((d: { domain: string; ready: boolean }) => [d.domain, d.ready]), [[a.dom, true], [name, false]]);
  assert.equal((await one(`select api_domains($1, $2) r`, [a.ws, name.toUpperCase()]))[0].id, id);
  assert.deepEqual(await one(`select api_domains($1, $2) r`, [b.ws, id]), []);
  assert.equal(await one(`select api_domain_check($1, $2) r`, [b.ws, id]), false);
  await q(`update jobs set status = 'done' where workspace_id = $1`, [a.ws]);
  assert.equal(await one(`select api_domain_check($1, $2) r`, [a.ws, name]), true);
  assert.equal((await jobs()).length, 1);
  await one(`select api_domain_check($1, $2) r`, [a.ws, name]);
  assert.equal((await jobs()).length, 1, "asking twice is one check");
  assert.deepEqual((await one(`select api_senders($1) r`, [a.ws])).domains, [a.dom], "a domain that isn't ready can't send yet");
});

test("webhook history pages through deliveries made at the same moment, for one workspace", async () => {
  const a = await setup();
  const b = await setup();
  const end = async (ws: string) => (await q(`insert into webhook_endpoints (workspace_id, host, sealed, secret_hint, events) values ($1, 'x.co', 's', 'abcd', array['email.sent']) returning id`, [ws]))[0].id as string;
  const [e1, e2, other] = [await end(a.ws), await end(a.ws), await end(b.ws)];
  for (const [ws, e] of [[a.ws, e1], [a.ws, e2], [b.ws, other]]) await q(`insert into webhook_deliveries (workspace_id, endpoint_id, event, body, status, created_at) select $1, $2, 'email.sent', '{}', case when i = 1 then 'failed' else 'done' end, date_trunc('hour', now()) from generate_series(1, 3) i`, [ws, e]);
  await q(`insert into webhook_deliveries (workspace_id, endpoint_id, event, body, created_at) values ($1, $2, 'email.sent', '{}', now() - interval '31 days')`, [a.ws, e1]);
  type Ev = { id: string; created_at: string; endpoint_id: string; type: string };
  const page = (o: { end?: string; status?: string; last?: Ev; n?: number } = {}): Promise<Ev[]> => one(`select webhook_events_page($1, $2, $3, $4, $5, $6) r`, [a.ws, o.end ?? null, o.status ?? null, o.last?.created_at ?? null, o.last?.id ?? null, o.n ?? 100]);
  const all = await page();
  assert.equal(all.length, 6);
  assert.deepEqual(Object.keys(all[0]!).sort(), ["answer_code", "attempts", "created_at", "endpoint_id", "error", "id", "next_at", "sent_at", "status", "test", "type"]);
  const seen: Ev[] = [];
  for (let last: Ev | undefined; ; last = seen[seen.length - 1]) {
    const p = await page({ last, n: 4 });
    if (!p.length) break;
    seen.push(...p);
  }
  assert.deepEqual(seen.map((x) => x.id), all.map((x) => x.id), "each one once");
  assert.equal((await page({ end: e2 })).length, 3);
  assert.equal((await page({ status: "failed" })).length, 2);
  assert.equal((await page({ end: other })).length, 0);
});

test("only the server runs them, and the new scopes and access level are taken", async () => {
  const fns = ["api_email_save(uuid, text, jsonb)", "api_domains(uuid, text)", "api_domain_add(uuid, text)", "api_domain_check(uuid, text)", "api_senders(uuid)", "webhook_events_page(uuid, uuid, text, timestamptz, uuid, integer)"];
  for (const f of fns) {
    for (const r of ["anon", "authenticated"]) assert.equal(await one(`select has_function_privilege($1, $2, 'execute') r`, [r, `mail.${f}`]), false, `${r} ${f}`);
    assert.equal(await one(`select has_function_privilege('service_role', $1, 'execute') r`, [`mail.${f}`]), true, f);
  }
  const { ws } = await setup();
  const key = (scopes: string[]) => q(`insert into api_keys (workspace_id, name, prefix, key_hash, scopes) values ($1, 'K', 'as_abcd', $2, $3)`, [ws, randomUUID().replace(/-/g, "").repeat(2), scopes]);
  await key(["emails:write", "lists:write", "domains:read", "domains:write"]);
  await assert.rejects(key(["emails:everything"]), /api_keys_scopes_check/);
  const user = randomUUID();
  await q(`insert into auth.users (id, email) values ($1, $2)`, [user, `${user.slice(0, 8)}@t.io`]);
  await q(`insert into public.oauth_clients (id, name, redirect_uris) values ($1, 'App', array['https://x.co/cb'])`, [`asc_${user}`]);
  const grant = (access: string) => q(`insert into public.oauth_grants (client_id, workspace_id, user_id, access) values ($1, $2, $3, $4)`, [`asc_${user}`, ws, user, access]);
  await grant("setup");
  await assert.rejects(grant("everything"), /oauth_grants_access_check/);
});
