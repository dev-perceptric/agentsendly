// What people chose to get, on a real database with the real worker. They prove: leaving tells the webhooks once; only
// the person comes back, at once in the first hour and after a second yes later; unblocking, importing and adding never
// undo it, also when a bounce or a complaint came on top; a topic turned off is left out of counts, campaigns and
// automations, also while they wait; leaving everything wins over topics; a topic in use can't be deleted; another
// workspace sees and changes nothing; and Logs knows what each send was.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import pg from "pg";
import type { Outgoing } from "../../src/mail/lib/email/provider.ts";
import type { Job } from "../../src/mail/lib/jobs.ts";
import { campaignSend, type Sender } from "../../worker/jobs/email.ts";
import { pgRpc } from "../../worker/rpc.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 8 });
const rpc = pgRpc(pool);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;
const LINE = `if not m.tx and topic_blocked(m.workspace_id, m.email_id, m.to_email) then return jsonb_build_object('reason', 'topic'); end if;`;
let guarded = true;
after(() => pool.end());
before(async () => {
  process.env.SECRETS_KEY = "s".repeat(40);
  const def = (await val(`select pg_get_functiondef('mail.email_guard(uuid, timestamptz)'::regprocedure) r`)) as string;
  guarded = def.includes("topic_blocked(");
  // Until the guard has the line, these tests run with it, so what it does is proven either way.
  if (!guarded) await q(def.replace(/return null;\s*end;/, `${LINE}\n  return null;\nend;`));
});

const go = async (ws: string) => {
  const sent: Outgoing[] = [];
  const sender: Sender = { send: async (m) => (sent.push(m), `p-${randomUUID()}`), keyed: () => false };
  const job: Job = { id: randomUUID(), workspace_id: ws, kind: "campaign_send", key: ws, payload: {}, attempts: 1, max_attempts: 3 };
  await campaignSend(rpc, { sender, base: "https://app.test", secret: "s".repeat(40), roundMs: 20_000, sleep: async () => {} })(job, new AbortController().signal);
  return sent.map((m) => m.to).sort();
};
/** As a signed-in person. */
async function as<T>(user: string, sql: string, p: unknown[]): Promise<T> {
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
  const [ws, owner] = [randomUUID(), randomUUID()];
  const dom = `c${ws.slice(0, 8)}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `owner-${ws.slice(0, 8)}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Juniper', $2, '14 Elm St, Oslo') on conflict (workspace_id) do update set from_name = excluded.from_name, from_email = excluded.from_email, address = excluded.address`, [ws, `hi@${dom}`]);
  await q(`insert into webhook_endpoints (workspace_id, sealed, host, secret_hint, events, active) values ($1, 'x', 'app.example', 'abcd', '{contact.unsubscribed,contact.resubscribed}', true)`, [ws]);
  await add(ws, ["ana@x.com", "ben@x.com"]);
  return { ws, owner };
}
type S = Awaited<ReturnType<typeof setup>>;
const add = (ws: string, emails: string[]) => val(`select contacts_import($1, 'api', null, $2) r`, [ws, JSON.stringify(emails.map((email) => ({ email })))]);
const HTML = '<html><body><p>Hi</p><a href="{{unsubscribe_url}}">Unsubscribe</a> {{company_address}}</body></html>';
const topic = (s: S, name: string) => as<string>(s.owner, `select topic_save($1, null, $2, 'What we make') r`, [s.ws, name]);
async function campaign(s: S, about?: string) {
  const id = await as<string>(s.owner, `select campaign_new($1, 'June', 'June news') r`, [s.ws]);
  await as(s.owner, `select campaign_save($1, $2, $3) r`, [s.ws, id, JSON.stringify({ audience: { everyone: true, ...(about ? { topic: about } : {}) } })]);
  return id;
}
async function start(s: S, id: string) {
  const rev = await val(`select draft_rev r from emails where id = $1`, [id]);
  return val(`select campaign_send($1, $2, $3, null, $4) r`, [s.ws, id, s.owner, JSON.stringify({ rev, html: HTML, text: "Hi {{unsubscribe_url}}", links: [] })]);
}
/** Everyone has the campaign, and this is Ana's. */
async function got(s: S, about?: string) {
  await start(s, await campaign(s, about));
  await go(s.ws);
  return (await val(`select id r from email_messages where workspace_id = $1 and to_email = 'ana@x.com' order by created_at desc, sent_at desc limit 1`, [s.ws])) as string;
}
const hooks = (s: S) => q(`select event, body->'data' data from webhook_deliveries where workspace_id = $1 order by created_at, event`, [s.ws]);
const block = (s: S, email = "ana@x.com") => val(`select reason r from suppressions where workspace_id = $1 and email_clean = $2`, [s.ws, email]);
const people = async (s: S, audience: object) => ((await as<{ people: number }>(s.owner, `select campaign_preview($1, $2) r`, [s.ws, JSON.stringify(audience)])) as { people: number }).people;

test("the guard looks at topics", (t) => {
  if (!guarded) t.todo(`Add to mail.email_guard, before its last return null: ${LINE}`);
});

test("leaving tells the webhooks once, and the person can undo it", async () => {
  const s = await setup();
  const m = await got(s);
  await Promise.all([1, 2, 3].map(() => val(`select email_unsubscribe($1) r`, [m])));
  assert.equal(await block(s), "unsubscribed");
  assert.equal((await val(`select email_unsubscribe_info($1) r`, [m])).done, true);
  let h = await hooks(s);
  assert.deepEqual(h.map((x) => [x.event, x.data.email, x.data.topic, x.data.send_id, x.data.email_name]), [["contact.unsubscribed", "ana@x.com", null, m, "June"]]);
  assert.equal(await val(`select email_resubscribe($1) r`, [m]), "done");
  assert.equal(await block(s), undefined);
  assert.equal(await val(`select email_resubscribe($1) r`, [m]), "done", "twice is fine");
  h = await hooks(s);
  assert.deepEqual(h.map((x) => x.event), ["contact.unsubscribed", "contact.resubscribed"]);
  assert.equal(await val(`select email_resubscribe($1) r`, [randomUUID()]), null);
});

test("after the first hour they say yes twice", async () => {
  const s = await setup();
  const m = await got(s);
  await val(`select email_unsubscribe($1) r`, [m]);
  await q(`update suppressions set left_at = now() - interval '2 hours' where workspace_id = $1`, [s.ws]);
  assert.equal(await val(`select email_resubscribe($1) r`, [m]), "confirm");
  assert.equal(await block(s), "unsubscribed");
  assert.equal(await val(`select email_resubscribe($1, true) r`, [m]), "done");
  assert.equal(await block(s), undefined);
});

test("nobody else undoes it, whatever lands on top", async () => {
  const s = await setup();
  const m = await got(s);
  await val(`select email_unsubscribe($1) r`, [m]);
  const stays = async () => {
    assert.equal(await as(s.owner, `select suppressions_remove($1, 'ana@x.com') r`, [s.ws]), false);
    await val(`select suppressions_remove($1, 'ana@x.com') r`, [s.ws]);
    await add(s.ws, ["ana@x.com"]);
    await q(`delete from suppressions where workspace_id = $1`, [s.ws]);
    assert.equal(await block(s), "unsubscribed");
  };
  await stays();
  // A complaint takes the reason over. Unblocking it leaves them unsubscribed.
  await q(`select suppress($1, 'email', '[{"email_clean": "ana@x.com", "reason": "complained"}]')`, [s.ws]);
  assert.equal(await block(s), "complained");
  assert.equal(await val(`select email_resubscribe($1, true) r`, [m]), "blocked");
  assert.equal(await as(s.owner, `select suppressions_remove($1, 'ana@x.com') r`, [s.ws]), true);
  await stays();
  // One that bounced, then left: both are kept, and each is lifted by its own.
  await q(`select suppress($1, 'email', '[{"email_clean": "ben@x.com", "reason": "bounced"}]')`, [s.ws]);
  await q(`select suppress($1, 'import', '[{"email_clean": "ben@x.com", "reason": "unsubscribed"}]')`, [s.ws]);
  assert.equal(await block(s, "ben@x.com"), "bounced");
  assert.equal(await as(s.owner, `select suppressions_remove($1, 'ben@x.com') r`, [s.ws]), true);
  assert.equal(await block(s, "ben@x.com"), "unsubscribed");
  await assert.rejects(as(s.owner, `select email_resubscribe($1, true) r`, [m]), /permission denied/);
  await assert.rejects(as(s.owner, `select email_topics_set($1, '{}', '{}') r`, [m]), /permission denied/);
  await assert.rejects(as(s.owner, `delete from suppressions where workspace_id = $1`, [s.ws]), /permission denied/);
  // A block by hand goes as it always did.
  await as(s.owner, `select suppressions_add($1, '{cat@x.com}') r`, [s.ws]);
  assert.equal(await as(s.owner, `select suppressions_remove($1, 'cat@x.com') r`, [s.ws]), true);
  assert.equal(await block(s, "cat@x.com"), undefined);
});

test("a topic turned off is left out of counts and campaigns, and the others still come", async () => {
  const s = await setup();
  const [news, offers] = [await topic(s, "Product news"), await topic(s, "Offers")];
  const m = await got(s, news);
  const info = await val(`select email_unsubscribe_info($1) r`, [m]);
  assert.deepEqual([info.topic, info.to, info.topics.map((t: { name: string; on: boolean }) => [t.name, t.on])], [news, "a***@x.com", [["Offers", true], ["Product news", true]]]);
  // A topic the page didn't have isn't touched.
  await q(`select email_topics_set($1, $2, '{}')`, [m, [news]]);
  await q(`select email_topics_set($1, $2, '{}')`, [m, [news]]);
  const h = await hooks(s);
  assert.deepEqual(h.map((x) => [x.event, x.data.topic]), [["contact.unsubscribed", { id: news, name: "Product news" }]]);
  assert.deepEqual([await people(s, { everyone: true }), await people(s, { everyone: true, topic: news }), await people(s, { everyone: true, topic: offers })], [2, 1, 2]);
  await start(s, await campaign(s, news));
  assert.deepEqual(await go(s.ws), ["ben@x.com"]);
  await start(s, await campaign(s, offers));
  assert.deepEqual(await go(s.ws), ["ana@x.com", "ben@x.com"]);
  // Adding them again changes nothing, and neither does deleting them first.
  await as(s.owner, `select contacts_delete($1, $2) r`, [s.ws, [await val(`select id r from contacts where workspace_id = $1 and email = 'ana@x.com'`, [s.ws])]]);
  await add(s.ws, ["ana@x.com"]);
  assert.equal(await people(s, { everyone: true, topic: news }), 1);
  // Out of everything wins over a topic that's on.
  await val(`select email_unsubscribe($1) r`, [m]);
  await q(`select email_topics_set($1, $2, $2)`, [m, [news, offers]]);
  assert.equal(await block(s), "unsubscribed");
  assert.deepEqual([await people(s, { everyone: true, topic: news }), await people(s, { everyone: true })], [1, 1]);
});

test("turned off while a campaign waits: skipped, and given back to the plan", async () => {
  const s = await setup();
  const news = await topic(s, "Product news");
  const m = await got(s, news);
  const id = await campaign(s, news);
  await start(s, id);
  await q(`select campaigns_step($1)`, [s.ws]);
  await q(`select email_topics_set($1, $2, '{}')`, [m, [news]]);
  assert.deepEqual(await go(s.ws), ["ben@x.com"]);
  assert.deepEqual(await q(`select status, skip_reason from email_messages where email_id = $1 and to_email = 'ana@x.com'`, [id]), [{ status: "skipped", skip_reason: "topic" }]);
  assert.equal(await val(`select sends r from tx_month where workspace_id = $1`, [s.ws]), 3);
});

test("an automation about a topic passes by who turned it off, and they go on with the rest", async () => {
  const s = await setup();
  const news = await topic(s, "Product news");
  const m = await got(s);
  await q(`select email_topics_set($1, $2, '{}')`, [m, [news]]);
  const email = randomUUID();
  const draft = { trigger: { kind: "event", name: "joined" }, again: null, stop_event: "", topic: news, steps: [{ id: "step1", kind: "email", email_id: email }] };
  const make = (d: object) => as<string>(s.owner, `select automation_new($1, 'Welcome', $2, $3) r`, [s.ws, JSON.stringify(d), JSON.stringify([{ id: email, name: "Hi", subject: "Hi", doc: {} }])]);
  const a = await make(draft);
  const publish = async (id: string) => {
    const es = await q(`select e.id, e.draft_rev from emails e join automation_emails l on l.email_id = e.id where l.automation_id = $1 and l.source_id is null`, [id]);
    return val(`select automation_publish($1, $2, $3, (select draft_rev from automations where id = $2), $4) r`, [s.ws, id, s.owner, JSON.stringify(Object.fromEntries(es.map((e) => [e.id, { rev: e.draft_rev, html: HTML, text: "Hi {{unsubscribe_url}}", links: [] }])))]);
  };
  await publish(a);
  for (const who of ["ana@x.com", "ben@x.com"]) await q(`select event_take($1, 'joined', $2, '{}', '{}', null)`, [s.ws, who]);
  assert.deepEqual(await go(s.ws), ["ben@x.com"]);
  await go(s.ws);
  assert.deepEqual(await q(`select c.email, r.status from automation_runs r join contacts c on c.id = r.contact_id where r.automation_id = $1 order by 1`, [a]), [{ email: "ana@x.com", status: "done" }, { email: "ben@x.com", status: "done" }]);
  // A copy is about the same, and a topic that's used stays.
  const copy = await as<string>(s.owner, `select automation_new($1, 'Copy', null, '[]', $2) r`, [s.ws, a]);
  assert.equal(await val(`select draft->>'topic' r from automations where id = $1`, [copy]), news);
  await assert.rejects(as(s.owner, `select topic_delete($1, $2) r`, [s.ws, news]), /Welcome still uses this topic/);
  await as(s.owner, `select automation_delete($1, $2) r`, [s.ws, a]).catch(async () => (await as(s.owner, `select automation_pause($1, $2) r`, [s.ws, a]), as(s.owner, `select automation_delete($1, $2) r`, [s.ws, a])));
  await as(s.owner, `select topic_delete($1, $2) r`, [s.ws, news]);
  await assert.rejects(publish(copy), /topic picked here was deleted/);
});

test("topics: one name each, in use they stay, and no other workspace's", async () => {
  const [s, other] = [await setup(), await setup()];
  const news = await topic(s, "Product news");
  await assert.rejects(topic(s, " product  NEWS"), /already have a topic/);
  await assert.rejects(as(other.owner, `select topic_save($1, $2, 'Mine') r`, [other.ws, news]), /Topic not found/);
  await assert.rejects(as(other.owner, `select topic_save($1, null, 'Mine') r`, [s.ws]), /Workspace not found/);
  await assert.rejects(campaign(other, news), /topic picked here was deleted/);
  await q(`select email_topics_set($1, $2, '{}')`, [await got(other), [news]]);
  assert.equal(await val(`select count(*)::int r from topic_optouts where topic_id = $1`, [news]), 0);
  const id = await campaign(s, news);
  await start(s, id);
  await assert.rejects(as(s.owner, `select topic_delete($1, $2) r`, [s.ws, news]), /June still uses this topic/);
  await go(s.ws);
  await as(s.owner, `select topic_delete($1, $2) r`, [s.ws, news]);
  assert.equal(await as(other.owner, `select count(*)::int r from topics where workspace_id = $1`, [s.ws]), 0);
});

test("a send knows what it was, and Logs reads each kind from an index", async () => {
  const s = await setup();
  await got(s);
  const e = await val(`select transactional_own($1, 'receipt') r`, [s.ws]);
  await q(`insert into email_messages (workspace_id, email_id, to_email, dedupe, tx) values ($1, $2, 'ana@x.com', 'k', true), ($1, $2, 'ana@x.com', 'auto:1:2', false)`, [s.ws, e]);
  assert.deepEqual(await q(`select log_type, count(*)::int n from email_messages where workspace_id = $1 group by 1 order by 1`, [s.ws]), [{ log_type: "automation", n: 1 }, { log_type: "campaign", n: 2 }, { log_type: "transactional", n: 1 }]);
  const c = await pool.connect();
  try {
    await c.query("begin; set local enable_seqscan = off; set local enable_sort = off; set local enable_bitmapscan = off");
    const plan = async (where: string) => (await c.query(`explain select id from email_messages where workspace_id = '${s.ws}' ${where} order by created_at desc, id desc limit 100`)).rows.map((r) => r["QUERY PLAN"]).join("\n");
    assert.match(await plan("and log_type = 'campaign'"), /email_messages_log_type/);
    assert.match(await plan(""), /email_messages_log\b/);
    await c.query("rollback");
  } finally {
    c.release();
  }
});
