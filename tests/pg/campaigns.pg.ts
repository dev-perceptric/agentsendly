// Campaigns on a real database with the real worker. They prove: everyone gets it once, however often it's asked for or
// repeated; blocked people never do, even when they leave halfway; the month's room is taken for all or none, and given
// back for whoever didn't get it; it can't start without a paid plan, a verified domain, an address or anyone to send to;
// scheduled, paused, stopped and canceled do what they say; receipts go on while campaigns are held; tests reach the team
// only and count nowhere; another workspace sees and changes nothing.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import pg from "pg";
import { SendError, type Outgoing } from "../../src/mail/lib/email/provider.ts";
import type { Job } from "../../src/mail/lib/jobs.ts";
import { campaignSend, send, type Sender } from "../../worker/jobs/email.ts";
import { pgRpc } from "../../worker/rpc.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const SECRET = "s".repeat(40);
const pool = new pg.Pool({ connectionString: url, max: 8 });
const rpc = pgRpc(pool);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;
after(() => pool.end());
before(() => {
  process.env.SECRETS_KEY = SECRET;
});

const job = (ws: string, kind: string): Job => ({ id: randomUUID(), workspace_id: ws, kind, key: ws, payload: {}, attempts: 1, max_attempts: 3 });
const opts = (sender: Sender, roundMs = 20_000) => ({ sender, base: "https://app.test", secret: SECRET, roundMs, sleep: async () => {} });
const go = (ws: string, sender: Sender, roundMs?: number) => campaignSend(rpc, opts(sender, roundMs))(job(ws, "campaign_send"), new AbortController().signal);
const catcher = (each?: (m: Outgoing, n: number) => void | Promise<void>) => {
  const sent: Outgoing[] = [];
  const sender: Sender = { send: async (m) => (sent.push(m), await each?.(m, sent.length), `p-${randomUUID()}`), keyed: () => false };
  return { sent, sender, to: () => sent.map((m) => m.to.split("@")[0]).sort() };
};
const HTML = '<html><body><p>Hi {{first_name|there}}, you are on {{plan|no plan}}</p><a href="https://acme.com/a">A</a><a href="{{unsubscribe_url}}">Unsubscribe</a> {{company_address}}</body></html>';
const build = (rev: number) => JSON.stringify({ rev, html: HTML, text: "Hi {{first_name|there}} {{unsubscribe_url}} {{company_address}}", links: ["https://acme.com/a"], preheader: "" });

async function setup(plan = "10k", people = ["ana", "ben", "cat"]) {
  const ws = randomUUID();
  const owner = randomUUID();
  const t = ws.slice(0, 8);
  const dom = `t${t}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', $2)`, [ws, plan]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `owner-${t}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Juniper', $2, '14 Elm St, Oslo') on conflict (workspace_id) do update set from_name = excluded.from_name, from_email = excluded.from_email, address = excluded.address`, [ws, `hi@${dom}`]);
  await q(`select contacts_import($1, 'signups', null, $2)`, [ws, JSON.stringify(people.map((p) => ({ email: `${p}@x.com`, first_name: p === "ana" ? "Ana <b>" : "", fields: p === "ana" ? { plan: "Pro" } : {} })))]);
  const id = randomUUID();
  await q(`insert into emails (id, workspace_id, name, kind, subject, html, text, status, marketing, doc) values ($1, $2, 'June news', 'broadcast', 'News for {{first_name|you}}', '', '', 'draft', true, '{}')`, [id, ws]);
  await q(`insert into campaigns (email_id, workspace_id, audience) values ($1, $2, '{"everyone": true}')`, [id, ws]);
  return { ws, id, owner, ownerEmail: `owner-${t}@team.io`, dom };
}
type S = Awaited<ReturnType<typeof setup>>;
const start = (s: S, at: string | null = null, rev = 0) => val(`select campaign_send($1, $2, $3, $4, $5) r`, [s.ws, s.id, s.owner, at, build(rev)]);
const used = async (ws: string) => (await val(`select sends r from tx_month where workspace_id = $1`, [ws])) ?? 0;
const status = (id: string) => val(`select status r from emails where id = $1`, [id]);
/** As a signed-in person: null is someone in no workspace. */
async function as<T>(user: string | null, sql: string, p: unknown[]): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query(`select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)`, [JSON.stringify({ sub: user ?? randomUUID(), role: "authenticated" }), user ?? randomUUID()]);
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

test("everyone gets it once, with their own words, the address and a way out", async () => {
  const s = await setup();
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, 'cat@x.com', 'unsubscribed', 'test')`, [s.ws]);
  const [a, b] = await Promise.all([start(s), start(s)]);
  assert.deepEqual([a.people, b.people, [a.repeat, b.repeat].sort()], [2, 2, [false, true]]);
  const c = catcher();
  await Promise.all([go(s.ws, c.sender), go(s.ws, c.sender)]);
  await go(s.ws, c.sender);
  assert.deepEqual(c.to(), ["ana", "ben"]);
  const ana = c.sent.find((m) => m.to.startsWith("ana"))!;
  assert.equal(ana.subject, "News for Ana <b>");
  assert.match(ana.html, /Hi Ana &lt;b&gt;, you are on Pro/);
  assert.match(ana.html, /14 Elm St, Oslo/);
  assert.match(ana.html, /https:\/\/app\.test\/c\//);
  assert.match(c.sent.find((m) => m.to.startsWith("ben"))!.html, /Hi there, you are on no plan/);
  assert.deepEqual(ana.headers.map((h) => h.name), ["List-Unsubscribe", "List-Unsubscribe-Post"]);
  assert.equal(ana.bulk, true);
  assert.equal(await status(s.id), "sent");
  assert.equal(await used(s.ws), 2);
  assert.equal((await start(s)).repeat, true);
  await assert.rejects(start({ ...s, id: randomUUID() }), /Campaign not found/);
});

test("a send with no clear answer is never tried again", async () => {
  const s = await setup("10k", ["ana"]);
  await start(s);
  const c = catcher(() => {
    throw new SendError("The connection dropped", { unknown: true });
  });
  await go(s.ws, c.sender);
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 1);
  assert.equal(await status(s.id), "sent");
  assert.equal(await val(`select status r from email_messages where email_id = $1`, [s.id]), "unknown");
});

test("what must be true first", async () => {
  const s = await setup();
  const fails = async (sql: string, p: unknown[], back: string, re: RegExp) => {
    await q(sql, p);
    await assert.rejects(start(s), re);
    await assert.rejects(start(s, new Date(Date.now() + 3_600_000).toISOString()), re);
    await q(back, p);
    assert.equal(await status(s.id), "draft");
    assert.equal(await used(s.ws), 0);
  };
  await fails(`update workspaces set plan = 'free' where id = $1`, [s.ws], `update workspaces set plan = '10k' where id = $1`, /need a paid plan/);
  await fails(`update send_settings set address = ' ' where workspace_id = $1`, [s.ws], `update send_settings set address = '14 Elm St' where workspace_id = $1`, /postal address/);
  await fails(`update sending_domains set status = 'pending' where workspace_id = $1`, [s.ws], `update sending_domains set status = 'verified' where workspace_id = $1`, /isn't verified/);
  await fails(`update send_settings set campaigns_paused = true where workspace_id = $1`, [s.ws], `update send_settings set campaigns_paused = false where workspace_id = $1`, /are paused/);
  await fails(`update emails set subject = '' where id = $1`, [s.id], `update emails set subject = 'Hi' where id = $1`, /Add a subject/);
  await fails(`update campaigns set audience = '{}' where email_id = $1`, [s.id], `update campaigns set audience = '{"everyone": true}' where email_id = $1`, /Nobody in this audience/);
  await assert.rejects(start(s, null, 7), /was just edited/);
  await assert.rejects(start(s, new Date(Date.now() + 40 * 86_400_000).toISOString()), /30 days/);
});

test("the plan's room is taken for everyone or no one, and given back for who didn't get it", async () => {
  const s = await setup();
  await q(`insert into tx_month (workspace_id, month, sends) values ($1, date_trunc('month', now())::date, 9998)`, [s.ws]);
  await assert.rejects(start(s), /goes to 3 people, and your plan has 2 emails left/);
  assert.equal(await used(s.ws), 9998);
  await q(`update tx_month set sends = 9997 where workspace_id = $1`, [s.ws]);
  await start(s);
  assert.equal(await used(s.ws), 10000);
  const c = catcher((m) => {
    // Ana goes; then Cat leaves. Ben's address is refused.
    if (m.to.startsWith("ben")) throw new SendError("No such mailbox", { invalid: true });
  });
  await q(`select campaigns_step($1)`, [s.ws]);
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, 'cat@x.com', 'unsubscribed', 'test')`, [s.ws]);
  await go(s.ws, c.sender);
  assert.deepEqual(c.to(), ["ana", "ben"]);
  assert.equal(await used(s.ws), 9998);
  const n = (await val(`select campaign_get($1, $2) r`, [s.ws, s.id])).counts;
  assert.deepEqual([n.sent, n.skipped, n.failed, n.queued], [1, 1, 1, 0]);
});

test("someone who leaves before their turn is never queued, and isn't counted", async () => {
  const s = await setup();
  await start(s);
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, 'ben@x.com', 'bounced', 'test')`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual(c.to(), ["ana", "cat"]);
  assert.equal(await used(s.ws), 2);
});

test("queued a few at a time, each person still gets one", async () => {
  const names = Array.from({ length: 23 }, (_, i) => `p${String(i).padStart(2, "0")}`);
  const s = await setup("10k", names);
  await start(s);
  while (await val(`select campaigns_step($1, 5) r`, [s.ws]));
  assert.equal(Number(await val(`select count(*) r from email_messages where email_id = $1`, [s.id])), 23);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual(c.to(), names);
  assert.equal(await used(s.ws), 23);
});

test("a scheduled one waits, reaches whoever is there then, and counts only when it goes", async () => {
  const s = await setup();
  const r = await start(s, new Date(Date.now() + 3_600_000).toISOString());
  assert.deepEqual([r.status, r.people], ["scheduled", 3]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 0);
  assert.equal(await used(s.ws), 0);
  await q(`select contacts_import($1, 'signups', null, '[{"email": "dee@x.com"}]')`, [s.ws]);
  await q(`update campaigns set send_at = now() - interval '1 minute' where email_id = $1`, [s.id]);
  assert.ok((await val(`select campaigns_due() r`)) >= 1);
  await go(s.ws, c.sender);
  assert.deepEqual(c.to(), ["ana", "ben", "cat", "dee"]);
  assert.equal(await used(s.ws), 4);
});

test("a scheduled one that can't start waits with its reason, and goes on once fixed", async () => {
  const s = await setup();
  await start(s, new Date(Date.now() + 3_600_000).toISOString());
  await q(`update campaigns set send_at = now() where email_id = $1`, [s.id]);
  await q(`update workspaces set plan = 'free' where id = $1`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  const held = await val(`select to_jsonb(c) r from campaigns c where email_id = $1`, [s.id]);
  assert.deepEqual([held.paused, held.paused_why, await status(s.id), await used(s.ws)], [true, "Campaigns need a paid plan", "scheduled", 0]);
  const note = await val(`select sending_note_info($1, payload) r from jobs where workspace_id = $1 and kind = 'sending_note'`, [s.ws]);
  assert.deepEqual([note.reason, note.campaign.name], ["Campaigns need a paid plan", "June news"]);
  await q(`update workspaces set plan = '10k' where id = $1`, [s.ws]);
  await as(s.owner, `select campaign_pause($1, $2, false) r`, [s.ws, s.id]);
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 3);
});

test("paused, resumed, stopped and canceled", async () => {
  const s = await setup("10k", ["a", "b", "c", "d", "e"]);
  await q(`update send_settings set per_second = 2 where workspace_id = $1`, [s.ws]);
  await start(s);
  await q(`select campaigns_step($1)`, [s.ws]);
  // Two go, then it's paused: nobody else gets it.
  const first = await val(`select campaign_claim($1, 2) r`, [s.ws]);
  assert.equal(first.length, 2);
  await as(s.owner, `select campaign_pause($1, $2, true) r`, [s.ws, s.id]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 0);
  await q(`select send_done_many($1)`, [JSON.stringify(first.map((m: { id: string }) => ({ id: m.id, outcome: "ok", provider_id: randomUUID() })))]);
  assert.equal(await as(s.owner, `select campaign_cancel($1, $2) r`, [s.ws, s.id]), "stopped");
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 0);
  assert.deepEqual([await status(s.id), await used(s.ws)], ["sent", 2]);
  await assert.rejects(as(s.owner, `select campaign_pause($1, $2, false) r`, [s.ws, s.id]), /isn't sending/);

  const t = await setup();
  await start(t, new Date(Date.now() + 3_600_000).toISOString());
  assert.equal(await as(t.owner, `select campaign_cancel($1, $2) r`, [t.ws, t.id]), "draft");
  // Stopped before anyone was queued: all of it is given back.
  await start(t);
  assert.equal(await used(t.ws), 3);
  await as(t.owner, `select campaign_cancel($1, $2) r`, [t.ws, t.id]);
  await go(t.ws, c.sender);
  assert.deepEqual([c.sent.length, await used(t.ws), await status(t.id)], [0, 0, "sent"]);
});

test("campaigns held for bad results leave receipts alone, and only the owner starts them again", async () => {
  const s = await setup("10k", Array.from({ length: 60 }, (_, i) => `p${i}`));
  await start(s);
  await q(`select campaigns_step($1)`, [s.ws]);
  const c = catcher();
  await q(`update email_messages set status = 'sent', sent_at = now(), provider_id = id::text where id in (select id from email_messages where email_id = $1 order by to_email limit 40)`, [s.id]);
  const ids = await q(`select provider_id from email_messages where email_id = $1 and status = 'sent' limit 20`, [s.id]);
  for (const x of ids) await q(`select email_event_apply($1)`, [JSON.stringify({ kind: "bounced", bounce: "hard", provider_id: x.provider_id, event_id: randomUUID() })]);
  const set = await val(`select to_jsonb(s) r from send_settings s where workspace_id = $1`, [s.ws]);
  assert.deepEqual([set.campaigns_paused, set.paused, set.tx_paused], [true, false, false]);
  assert.equal(Number(await val(`select count(*) r from jobs where workspace_id = $1 and kind = 'sending_note' and key = 'campaigns_paused'`, [s.ws])), 1);
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 0);
  const receipt = (await q(`insert into emails (workspace_id, name, kind, subject, html, text, slug, marketing) values ($1, 'Receipt', 'transactional', 'Paid', '<p>Paid</p>', 'Paid', 'receipt', false) returning id`, [s.ws]))[0].id;
  await q(`select transactional_send_v2($1, $2, 'zed@x.com', '{}', 'k1', null, '{}', null)`, [s.ws, receipt]);
  await send(rpc, opts(c.sender))(job(s.ws, "send"), new AbortController().signal);
  assert.deepEqual(c.to(), ["zed"]);
  await assert.rejects(as(null, `select campaigns_resume($1) r`, [s.ws]), /owner/);
  await as(s.owner, `select campaigns_resume($1) r`, [s.ws]);
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 1 + 20);
});

test("a campaign that is stopped can't be paused, which would leave it stuck", async () => {
  const s = await setup();
  await start(s);
  await val(`select campaigns_step($1) r`, [s.ws]);
  const by = (sql: string, p: unknown[]) => as(s.owner, sql, p);
  await by(`select campaign_cancel($1, $2) r`, [s.ws, s.id]);
  await assert.rejects(by(`select campaign_pause($1, $2, true) r`, [s.ws, s.id]), /was stopped/);
  await go(s.ws, catcher().sender);
  assert.deepEqual([await status(s.id), await used(s.ws)], ["sent", 0]);
});

test("losing the domain halfway pauses it, and everyone left still gets it once it's back", async () => {
  const s = await setup();
  await start(s);
  await val(`select campaigns_step($1) r`, [s.ws]);
  const [d] = await q(`delete from sending_domains where workspace_id = $1 returning *`, [s.ws]);
  const first = catcher();
  await go(s.ws, first.sender);
  const [c] = await q(`select paused, paused_why from campaigns where email_id = $1`, [s.id]);
  assert.deepEqual([first.sent.length, c.paused, c.paused_why], [0, true, `${s.dom} isn't verified in Domains`]);
  assert.equal(Number(await val(`select count(*) r from email_messages where email_id = $1 and status = 'queued'`, [s.id])), 3);
  await q(`insert into sending_domains select * from jsonb_populate_record(null::sending_domains, $1)`, [JSON.stringify(d)]);
  await as(s.owner, `select campaign_pause($1, $2, false) r`, [s.ws, s.id]);
  const second = catcher();
  await go(s.ws, second.sender);
  assert.deepEqual([second.sent.length, await status(s.id)], [3, "sent"]);
});

test("a long run of people who left doesn't hold up the ones behind them", async () => {
  const s = await setup("10k", Array.from({ length: 900 }, (_, i) => `p${String(i).padStart(3, "0")}`));
  await start(s);
  await val(`select campaigns_step($1) r`, [s.ws]);
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) select workspace_id, email, 'unsubscribed', 'manual' from contacts where workspace_id = $1 and email not like 'p899%'`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, await status(s.id), await used(s.ws)], [1, "sent", 1]);
});

test("a day's room is each side's own", async () => {
  const s = await setup();
  await q(`update send_settings set per_day = 2 where workspace_id = $1`, [s.ws]);
  await start(s);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 2);
  assert.equal(await status(s.id), "sending");
  const receipt = (await q(`insert into emails (workspace_id, name, kind, subject, html, text, slug, marketing) values ($1, 'Receipt', 'transactional', 'Paid', '<p>Paid</p>', 'Paid', 'receipt', false) returning id`, [s.ws]))[0].id;
  await q(`select transactional_send_v2($1, $2, 'zed@x.com', '{}', 'k1', null, '{}', null)`, [s.ws, receipt]);
  await send(rpc, opts(c.sender))(job(s.ws, "send"), new AbortController().signal);
  assert.equal(c.sent.length, 3);
  await q(`update email_messages set sent_at = now() - interval '25 hours' where workspace_id = $1 and sent_at is not null`, [s.ws]);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, await status(s.id)], [4, "sent"]);
});

test("a test reaches the team only, on any plan, and counts nowhere", async () => {
  const s = await setup("free");
  const t = (to: string[]) => val(`select campaign_test($1, $2, $3, '{"first_name": "Ana"}', $4) r`, [s.ws, s.id, to, build(0)]);
  await assert.rejects(t(["ana@x.com"]), /people in your workspace/);
  await t([s.ownerEmail]);
  await t([s.ownerEmail]);
  const c = catcher();
  await send(rpc, opts(c.sender))(job(s.ws, "send"), new AbortController().signal);
  assert.deepEqual([c.sent.length, c.sent[0].subject], [2, "[Test] News for Ana"]);
  assert.match(c.sent[0].html, /Hi Ana, /);
  assert.equal(await used(s.ws), 0);
  assert.equal((await val(`select campaign_get($1, $2) r`, [s.ws, s.id])).counts, null);
  assert.equal(await status(s.id), "draft");
});

test("a draft is made, changed, copied and deleted by its own people", async () => {
  const s = await setup();
  const mine = <T,>(sql: string, p: unknown[]) => as<T>(s.owner, sql, p);
  const id = await mine<string>(`select campaign_new($1, 'July', 'Hot', 'pre', '{"settings": {"width": 600}, "sections": []}') r`, [s.ws]);
  const list = await mine<string>(`select list_save($1, null, 'VIP') r`, [s.ws]);
  await mine(`select campaign_save($1, $2, $3) r`, [s.ws, id, { subject: "New\nline", preheader: "Look", audience: { lists: [list] }, from_name: "Ana", from_email: `ana@${s.dom}`, reply_to: "me@x.com" }]);
  await mine(`select email_draft_save($1, $2, 'July', 'Hot 2', 'Look', '{"settings": {}, "sections": []}', null) r`, [s.ws, id]);
  const g = await mine<Record<string, unknown>>(`select campaign_get($1, $2) r`, [s.ws, id]);
  assert.deepEqual([g.subject, g.preheader, g.audience, g.from_email, g.reply_to, g.domain_ready], ["Hot 2", "Look", { lists: [list] }, `ana@${s.dom}`, "me@x.com", true]);
  await assert.rejects(mine(`select campaign_save($1, $2, $3) r`, [s.ws, id, { from_email: "x@else.com" }]), /in Domains first/);
  await assert.rejects(mine(`select campaign_save($1, $2, $3) r`, [s.ws, id, { audience: { lists: [randomUUID()] } }]), /was deleted/);
  const copy = await mine<string>(`select campaign_new($1, 'August', '', '', null, $2) r`, [s.ws, id]);
  assert.deepEqual((await mine<Record<string, unknown>>(`select campaign_get($1, $2) r`, [s.ws, copy])).audience, { lists: [list] });
  await mine(`select campaign_delete($1, $2) r`, [s.ws, copy]);
  assert.equal((await mine<unknown[]>(`select campaigns_overview($1) r`, [s.ws])).length, 2);

  // Once it's scheduled nothing in it changes, and what it needs can't be deleted.
  await q(`select list_members_set($1, $2, array(select id from contacts where workspace_id = $1), true)`, [s.ws, list]);
  const rev = await val(`select draft_rev r from emails where id = $1`, [id]);
  await start({ ...s, id }, new Date(Date.now() + 3_600_000).toISOString(), rev);
  await assert.rejects(mine(`select campaign_save($1, $2, '{"subject": "Later"}') r`, [s.ws, id]), /not a draft/);
  await assert.rejects(mine(`select email_draft_save($1, $2, 'x', 'x', '', '{}', null) r`, [s.ws, id]), /not a draft/);
  await assert.rejects(mine(`select list_delete($1, $2) r`, [s.ws, list]), /July still sends to it/);
  await assert.rejects(mine(`select campaign_delete($1, $2) r`, [s.ws, id]), /Only a draft/);

  // Someone else: nothing, and no way to the server's own functions.
  for (const [sql, p] of [
    [`select campaign_get($1, $2) r`, [s.ws, id]],
    [`select campaigns_overview($1) r`, [s.ws]],
    [`select campaign_people($1, $2) r`, [s.ws, id]],
    [`select campaign_save($1, $2, '{}') r`, [s.ws, id]],
    [`select campaign_cancel($1, $2) r`, [s.ws, id]],
    [`select sender_address_save($1, '14 Elm Street') r`, [s.ws]],
  ] as [string, unknown[]][]) await assert.rejects(as(null, sql, p), /Workspace not found/, sql);
  await assert.rejects(mine(`select campaign_send($1, $2, null, null, '{}') r`, [s.ws, id]), /permission denied/);
  await assert.rejects(mine(`select campaign_claim($1) r`, [s.ws]), /permission denied/);
  assert.equal(await as(null, `select count(*)::int r from campaigns`, []), 0);
  // Closing the workspace takes it all, scheduled campaign and its list included.
  await q(`delete from workspaces where id = $1`, [s.ws]);
  assert.equal(await val(`select count(*)::int r from campaigns where workspace_id = $1`, [s.ws]), 0);
});

test("results: opens and clicks by people, who left, and who got it", async () => {
  const s = await setup();
  await start(s);
  await go(s.ws, catcher().sender);
  const id = async (p: string) => val(`select id r from email_messages where email_id = $1 and to_email = $2`, [s.id, `${p}@x.com`]);
  await q(`update email_messages set sent_at = now() - interval '1 hour', delivered_at = now(), status = 'delivered' where email_id = $1`, [s.id]);
  await q(`select email_open($1, false), email_open($2, true)`, [await id("ana"), await id("ben")]);
  await q(`select email_click($1, 0, true)`, [await id("ana")]);
  await q(`select email_unsubscribe($1)`, [await id("cat")]);
  const g = await val(`select campaign_get($1, $2) r`, [s.ws, s.id]);
  assert.deepEqual([g.counts.delivered, g.counts.opened, g.counts.clicked, g.counts.unsubscribed], [3, 1, 1, 1]);
  assert.deepEqual(g.links, [{ url: "https://acme.com/a", people: 1 }]);
  const who = async (show: string, find = "") => (await val(`select campaign_people($1, $2, $3, $4) r`, [s.ws, s.id, show, find])).map((x: { email: string }) => x.email.split("@")[0]);
  assert.deepEqual([await who("all"), await who("opened"), await who("unsubscribed"), await who("all", "be")], [["ana", "ben", "cat"], ["ana"], ["cat"], ["ben"]]);
  assert.equal((await val(`select audience_overview($1) r`, [s.ws])).subscribed, 2);
});
