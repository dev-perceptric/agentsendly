// Goals and campaign A/B tests on a real database with the real worker. They prove: a goal counts once for a person, only
// after they got the email and inside its days, with its property and amount; each email and each path of an automation
// gets its own; half and half gives each person one version; a test sends its share, waits, picks the better one and sends
// it to the rest; nobody gets both; pausing, stopping and giving back still work; another workspace changes nothing.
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
const SECRET = "s".repeat(40);
const pool = new pg.Pool({ connectionString: url, max: 8 });
const rpc = pgRpc(pool);
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const val = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0]?.r;
after(() => pool.end());
before(() => {
  process.env.SECRETS_KEY = SECRET;
});

const job = (ws: string): Job => ({ id: randomUUID(), workspace_id: ws, kind: "campaign_send", key: ws, payload: {}, attempts: 1, max_attempts: 3 });
const go = (ws: string, sender: Sender) => campaignSend(rpc, { sender, base: "https://app.test", secret: SECRET, roundMs: 20_000, sleep: async () => {} })(job(ws), new AbortController().signal);
const catcher = () => {
  const sent: Outgoing[] = [];
  const sender: Sender = { send: async (m) => (sent.push(m), `p-${randomUUID()}`), keyed: () => false };
  const count = (s: string) => sent.filter((m) => m.subject === s).length;
  return { sent, sender, count, once: () => new Set(sent.map((m) => m.to)).size === sent.length };
};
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
const HTML = '<html><body><p>Hi {{first_name|there}}</p><a href="https://acme.com/a">A</a><a href="{{unsubscribe_url}}">Unsubscribe</a> {{company_address}}</body></html>';
const made = (rev: number, more = {}) => ({ rev, html: HTML, text: "Hi {{unsubscribe_url}} {{company_address}}", links: ["https://acme.com/a"], preheader: "", ...more });

async function setup(people = 3) {
  const [ws, owner, id] = [randomUUID(), randomUUID(), randomUUID()];
  const t = ws.slice(0, 8);
  const dom = `t${t}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `owner-${t}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Juniper', $2, '14 Elm St, Oslo') on conflict (workspace_id) do update set from_name = excluded.from_name, from_email = excluded.from_email, address = excluded.address`, [ws, `hi@${dom}`]);
  await q(`select contacts_import($1, 'signups', null, $2)`, [ws, JSON.stringify(Array.from({ length: people }, (_, i) => ({ email: `p${i}@x.com` })))]);
  await q(`insert into emails (id, workspace_id, name, kind, subject, html, text, status, marketing, doc) values ($1, $2, 'June news', 'broadcast', 'Version A', '', '', 'draft', true, '{}')`, [id, ws]);
  await q(`insert into campaigns (email_id, workspace_id, audience) values ($1, $2, '{"everyone": true}')`, [id, ws]);
  return { ws, id, owner, dom };
}
type S = Awaited<ReturnType<typeof setup>>;
const save = (s: S, values: object, id = s.id) => as(s.owner, `select campaign_save($1, $2, $3) r`, [s.ws, id, JSON.stringify(values)]);
const split = (s: S, ab: object | null) => as<string>(s.owner, `select campaign_ab($1, $2, $3) r`, [s.ws, s.id, ab && JSON.stringify(ab)]);
/** Turns the test on with its own subject for B, and gives B's ID. */
async function two(s: S, ab: object) {
  const b = await split(s, ab);
  await save(s, { subject: "Version B" }, b);
  return b;
}
const rev = (id: string) => val(`select draft_rev r from emails where id = $1`, [id]);
async function start(s: S, b?: string, at: string | null = null) {
  return val(`select campaign_send($1, $2, $3, $4, $5) r`, [s.ws, s.id, s.owner, at, JSON.stringify(made(await rev(s.id), b ? { b: made(await rev(b)) } : {}))]);
}
const get = (s: S) => as<Record<string, any>>(s.owner, `select campaign_get($1, $2) r`, [s.ws, s.id]); // eslint-disable-line @typescript-eslint/no-explicit-any
const event = (s: S, name: string, email: string, data = {}) => val(`select event_take($1, $2, $3, $4) r`, [s.ws, name, email, JSON.stringify(data)]);
const used = async (ws: string) => (await val(`select sends r from tx_month where workspace_id = $1`, [ws])) ?? 0;
const status = (id: string) => val(`select status r from emails where id = $1`, [id]);
/** The mail arrived and was opened or clicked by this many of a version's people. */
const react = async (email: string, n: number, what: "first_open_at" | "first_click_at") => {
  await q(`update email_messages set status = 'delivered', delivered_at = now() where email_id = $1 and status = 'sent'`, [email]);
  await q(`update email_messages set ${what} = now() where id in (select id from email_messages where email_id = $1 and sent_at is not null order by id limit $2)`, [email, n]);
};
const timeUp = (s: S) => q(`update campaigns set ab_ends_at = now() - interval '1 second' where email_id = $1`, [s.id]);

test("a campaign's goal counts a person once, after they got it, in time, with the amount", async () => {
  const s = await setup(5);
  await save(s, { goal: { event: "order_paid", prop: "plan", is: "Pro", days: 7, value: "total" } });
  await event(s, "order_paid", "p0@x.com", { plan: "pro", total: 5 });
  await start(s);
  await event(s, "order_paid", "p0@x.com", { plan: "pro", total: 5 });
  assert.equal(await val(`select count(*)::int r from goal_hits where workspace_id = $1`, [s.ws]), 0, "before it was sent doesn't count");
  await go(s.ws, catcher().sender);
  await event(s, "order_paid", "p0@x.com", { plan: " PRO", total: "19.50" });
  await event(s, "order_paid", "p0@x.com", { plan: "pro", total: 100 });
  await event(s, "order_paid", "p1@x.com", { plan: "free", total: 9 });
  await event(s, "order_paid", "p1@x.com", { total: 9 });
  await event(s, "signed_in", "p1@x.com", { plan: "pro" });
  await event(s, "order_paid", "p2@x.com", { plan: "pro", total: "a lot" });
  await event(s, "order_paid", "stranger@x.com", { plan: "pro", total: 9 });
  await q(`update email_messages set sent_at = now() - interval '8 days' where email_id = $1 and to_email = 'p3@x.com'`, [s.id]);
  await event(s, "order_paid", "p3@x.com", { plan: "pro", total: 9 });
  await q(`update email_messages set status = 'bounced' where email_id = $1 and to_email = 'p4@x.com'`, [s.id]);
  await event(s, "order_paid", "p4@x.com", { plan: "pro", total: 9 });
  const c = await get(s);
  assert.deepEqual([c.counts.converted, Number(c.counts.value)], [2, 19.5]);
  const who = await as<{ email: string; goal_value: number | null }[]>(s.owner, `select campaign_people($1, $2, 'converted') r`, [s.ws, s.id]);
  assert.deepEqual(who.map((w) => [w.email, w.goal_value]), [["p0@x.com", 19.5], ["p2@x.com", null]]);
  // The events go after 30 days, and what they counted stays.
  await q(`delete from app_events where workspace_id = $1`, [s.ws]);
  assert.equal((await get(s)).counts.converted, 2);
  await assert.rejects(save(s, { goal: null }), /not a draft/);
});

test("a goal that isn't valid is refused, and none is fine", async () => {
  const s = await setup();
  for (const [goal, re] of [[{ event: "", days: 7 }, /Name the goal/], [{ event: "a b", days: 7 }, /Name the goal/], [{ event: "paid", days: 0 }, /1 to 90 days/], [{ event: "paid", days: 91 }, /1 to 90 days/], [{ event: "paid", days: 7, value: "a b" }, /property/], ["x", /valid|Name/]] as const)
    await assert.rejects(save(s, { goal }), re);
  await save(s, { goal: { event: "paid", days: 7, prop: "", is: "x", value: " " } });
  assert.deepEqual((await get(s)).goal, { event: "paid", days: 7 });
  await save(s, { goal: null });
  assert.equal((await get(s)).goal, null);
});

test("an automation's goal counts for the last email and the path, once each time through", async () => {
  const s = await setup(0);
  const mail = (subject: string) => ({ id: randomUUID(), name: subject, subject, doc: {} });
  const [first, a, b] = [mail("First"), mail("Path A"), mail("Path B")];
  const draft = {
    trigger: { kind: "event", name: "trial" }, again: null, stop_event: "paid", goal: { event: "paid", days: 14, value: "total" },
    steps: [{ id: "first1", kind: "email", email_id: first.id }, { id: "split1", kind: "split", percent: 50, yes: [{ id: "mailaa", kind: "email", email_id: a.id }], no: [{ id: "mailbb", kind: "email", email_id: b.id }] }, { id: "wait11", kind: "wait", amount: 3, unit: "days" }],
  };
  const id = await as<string>(s.owner, `select automation_new($1, 'Trial', $2, $3) r`, [s.ws, JSON.stringify(draft), JSON.stringify([first, a, b])]);
  const publish = async () => val(`select automation_publish($1, $2, $3, $4, $5) r`, [s.ws, id, s.owner, await val(`select draft_rev r from automations where id = $1`, [id]), JSON.stringify(Object.fromEntries(await Promise.all([first, a, b].map(async (e) => [e.id, made(await rev(e.id))]))))]);
  await as(s.owner, `select automation_save($1, $2, null, $3, 0) r`, [s.ws, id, JSON.stringify({ ...draft, goal: { event: "paid", days: 0 } })]);
  await assert.rejects(publish(), /1 to 90 days/);
  await as(s.owner, `select automation_save($1, $2, null, $3, 1) r`, [s.ws, id, JSON.stringify(draft)]);
  await publish();
  const c = catcher();
  for (let i = 0; i < 12; i++) await event(s, "trial", `t${i}@x.com`);
  for (let i = 0; i < 4; i++) await go(s.ws, c.sender);
  const on = (x: string) => c.sent.filter((m) => m.subject === x).map((m) => m.to);
  const [pa, pb] = [on("Path A"), on("Path B")];
  assert.equal(pa.length + pb.length, 12);
  // The same event takes them out early, and it still counts.
  for (const to of [...pa.slice(0, 1), ...pb]) await event(s, "paid", to, { total: 10 });
  for (const to of pb) await event(s, "paid", to, { total: 10 });
  const st = await as<Record<string, any>>(s.owner, `select automation_stats($1, $2) r`, [s.ws, id]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const won = Math.min(pa.length, 1) + pb.length;
  assert.deepEqual([st.entered, st.converted, Number(st.value)], [12, won, won * 10]);
  assert.deepEqual([st.steps.split1.yes_converted, st.steps.split1.no_converted, Number(st.steps.split1.no_value)], [Math.min(pa.length, 1), pb.length, pb.length * 10]);
  assert.equal(st.steps.first1.converted, 0, "the last email gets it");
  assert.equal(st.steps.mailbb?.converted ?? 0, pb.length);
});

test("half and half: everyone gets one version, and it ends", async () => {
  const s = await setup(21);
  const b = await two(s, { split: "half" });
  assert.equal((await start(s, b)).people, 21);
  assert.equal(await status(b), "sending");
  const c = catcher();
  await Promise.all([go(s.ws, c.sender), go(s.ws, c.sender)]);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, c.once(), c.count("Version A"), c.count("Version B")], [21, true, 11, 10]);
  assert.deepEqual([await status(s.id), await status(b), await used(s.ws)], ["sent", "sent", 21]);
  const g = await get(s);
  assert.deepEqual([g.counts.sent, g.versions.a.sent, g.versions.b.sent], [21, 11, 10]);
  assert.equal(await as(s.owner, `select campaign_get($1, $2) r`, [s.ws, b]), null, "version B isn't a campaign");
});

test("small steps keep halves and tests exact", async () => {
  for (const [ab, sent, bs] of [[{ split: "half" }, 23, 11], [{ split: "test", share: 50, by: "opens", hours: 1 }, 12, 6]] as const) {
    const s = await setup(23);
    const b = await two(s, ab);
    await start(s, b);
    for (let i = 0; i < 40; i++) await q(`select campaigns_step($1, 3)`, [s.ws]);
    assert.equal(await val(`select count(*)::int r from email_messages where email_id = any ($1) and send_after < 'infinity'`, [[s.id, b]]), sent);
    assert.equal(await val(`select count(*)::int r from email_messages where email_id = $1`, [b]), bs);
  }
});

test("a test sends its share, waits without spinning, and the better version goes to the rest", async () => {
  const s = await setup(40);
  const b = await two(s, { split: "test", share: 20, by: "clicks", hours: 4 });
  await start(s, b);
  const c = catcher();
  await go(s.ws, c.sender);
  await go(s.ws, c.sender);
  assert.deepEqual([c.count("Version A"), c.count("Version B")], [4, 4]);
  let g = await get(s);
  assert.deepEqual([g.ab_sent, g.winner, g.counts.held, g.status], [8, null, 32, "sending"]);
  const wait = Date.parse(g.ab_ends_at) - Date.now();
  assert.ok(wait > 3.9 * 3_600_000 && wait <= 4 * 3_600_000);
  assert.equal(await val(`select campaigns_step($1) r`, [s.ws]), false);
  // Someone new, and someone who left: the first gets nothing, as with any campaign, and the second is skipped.
  await q(`select contacts_import($1, 'signups', null, '[{"email": "late@x.com"}]')`, [s.ws]);
  const gone = await val(`select to_email r from email_messages where email_id = $1 and send_after = 'infinity' limit 1`, [s.id]);
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, $2, 'unsubscribed', 'test')`, [s.ws, gone]);
  await react(s.id, 1, "first_click_at");
  await react(b, 3, "first_click_at");
  await timeUp(s);
  await go(s.ws, c.sender);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, c.once(), c.count("Version A"), c.count("Version B")], [39, true, 4, 35]);
  assert.ok(!c.sent.some((m) => m.to === "late@x.com" || m.to === gone));
  g = await get(s);
  assert.deepEqual([g.winner, g.counts.held, g.status, await status(b), await used(s.ws)], ["b", 0, "sent", "sent", 39]);
});

test("opens and goals decide too, and a tie is A's", async () => {
  for (const [by, want] of [["opens", "b"], ["goal", "b"], ["clicks", "a"]] as const) {
    const s = await setup(20);
    await save(s, { goal: { event: "paid", days: 3 } });
    const b = await two(s, { split: "test", share: 50, by, hours: 1 });
    await start(s, b);
    const c = catcher();
    await go(s.ws, c.sender);
    await react(s.id, 1, "first_open_at");
    await react(b, 2, "first_open_at");
    if (by === "goal") await event(s, "paid", c.sent.find((m) => m.subject === "Version B")!.to);
    await timeUp(s);
    await go(s.ws, c.sender);
    assert.equal((await get(s)).winner, want);
    assert.deepEqual([c.sent.length, c.once(), c.count(want === "a" ? "Version A" : "Version B")], [20, true, 15]);
  }
});

test("a pause holds the winner too, stopping gives everyone left back, and a person can pick early", async () => {
  const s = await setup(20);
  const b = await two(s, { split: "test", share: 20, by: "opens", hours: 1 });
  await start(s, b);
  const c = catcher();
  await go(s.ws, c.sender);
  const pause = (on: boolean) => as(s.owner, `select campaign_pause($1, $2, $3) r`, [s.ws, s.id, on]);
  await pause(true);
  await timeUp(s);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, (await get(s)).winner], [4, null]);
  await as(s.owner, `select campaign_pick($1, $2, 'b') r`, [s.ws, s.id]);
  await assert.rejects(as(s.owner, `select campaign_pick($1, $2, 'a') r`, [s.ws, s.id]), /already decided/);
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 4);
  await pause(false);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, c.once(), c.count("Version B")], [20, true, 18]);

  const t = await setup(20);
  await start(t, await two(t, { split: "test", share: 20, by: "opens", hours: 1 }));
  const d = catcher();
  await go(t.ws, d.sender);
  assert.equal(await used(t.ws), 20);
  await as(t.owner, `select campaign_cancel($1, $2) r`, [t.ws, t.id]);
  await go(t.ws, d.sender);
  await go(t.ws, d.sender);
  assert.deepEqual([d.sent.length, await used(t.ws), await status(t.id)], [4, 4, "sent"]);
  await assert.rejects(as(t.owner, `select campaign_pick($1, $2, 'a') r`, [t.ws, t.id]), /isn't sending/);
});

test("stopping before anyone was picked gives all of it back", async () => {
  for (const ab of [{ split: "half" }, { split: "test", share: 20, by: "opens", hours: 1 }]) {
    const s = await setup(12);
    await start(s, await two(s, ab));
    await q(`select campaigns_step($1, 5)`, [s.ws]);
    await as(s.owner, `select campaign_cancel($1, $2) r`, [s.ws, s.id]);
    const c = catcher();
    await go(s.ws, c.sender);
    await go(s.ws, c.sender);
    assert.deepEqual([c.sent.length, await used(s.ws), await status(s.id)], [0, 0, "sent"]);
  }
});

test("a lost domain holds both versions, and they go on after", async () => {
  const s = await setup(10);
  const b = await two(s, { split: "half" });
  await start(s, b);
  await q(`update sending_domains set status = 'failed' where workspace_id = $1`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  const held = (await q(`select paused, paused_why from campaigns where email_id = $1`, [s.id]))[0];
  if (held.paused) {
    assert.match(held.paused_why, /isn't verified/);
    await as(s.owner, `select campaign_pause($1, $2, false) r`, [s.ws, s.id]);
  }
  assert.equal(c.sent.length, 0);
  await q(`update sending_domains set status = 'verified' where workspace_id = $1`, [s.ws]);
  await q(`update email_messages set send_after = now() where workspace_id = $1 and status = 'queued'`, [s.ws]);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.length, c.once()], [10, true]);
});

test("what a test needs first, scheduled or not, and version B keeps up with A", async () => {
  const s = await setup(6);
  await assert.rejects(split(s, { split: "thirds" }), /how to split/);
  await assert.rejects(split(s, { split: "test", share: 60, by: "opens", hours: 1 }), /5 to 50/);
  await assert.rejects(split(s, { split: "test", share: 20, by: "luck", hours: 1 }), /what decides/);
  await assert.rejects(split(s, { split: "test", share: 20, by: "opens", hours: 0 }), /1 hour and 7 days/);
  const b = await split(s, { split: "test", share: 50, by: "goal", hours: 1 });
  assert.equal(await split(s, { split: "test", share: 50, by: "goal", hours: 2 }), b, "the same version B");
  await save(s, { from_name: "Ana" });
  assert.equal(await val(`select from_name r from emails where id = $1`, [b]), "Ana");
  await assert.rejects(start(s, b), /Set a goal first/);
  await save(s, { goal: { event: "paid", days: 1 } });
  await assert.rejects(start(s), /Version B was just edited/);
  await save(s, { subject: "" }, b);
  await assert.rejects(start(s, b), /subject to version B/);
  await save(s, { subject: "Version B" }, b);
  await start(s, b, new Date(Date.now() + 3_600_000).toISOString());
  assert.deepEqual([await status(s.id), await status(b)], ["scheduled", "scheduled"]);
  await assert.rejects(split(s, null), /not a draft/);
  await as(s.owner, `select campaign_cancel($1, $2) r`, [s.ws, s.id]);
  assert.equal(await status(b), "draft");
  await start(s, b, new Date(Date.now() + 3_600_000).toISOString());
  await q(`update campaigns set send_at = now() - interval '1 second' where email_id = $1`, [s.id]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual([c.count("Version A"), c.count("Version B")], [2, 1]);
  const one = await setup(1);
  await assert.rejects(start(one, await two(one, { split: "half" })), /at least 2 people/);
  assert.equal(await used(one.ws), 0);
});

test("a copy has the goal and its own version B, and both go together", async () => {
  const s = await setup(4);
  await save(s, { goal: { event: "paid", days: 5 } });
  const b = await two(s, { split: "half" });
  const made_ = await as<string>(s.owner, `select campaign_new($1, 'Copy', '', '', null, $2) r`, [s.ws, s.id]);
  const copy = await get({ ...s, id: made_ });
  assert.deepEqual([copy.goal.event, copy.ab.split, copy.b.subject, copy.b.id === b], ["paid", "half", "Version B", false]);
  await as(s.owner, `select campaign_delete($1, $2) r`, [s.ws, made_]);
  assert.equal(await val(`select count(*)::int r from emails where id = any ($1)`, [[made_, copy.b.id]]), 0);
  await split(s, null);
  assert.deepEqual([(await get(s)).b, await val(`select count(*)::int r from emails where id = $1`, [b])], [null, 0]);
});

test("another workspace sees and changes nothing", async () => {
  const [s, x] = [await setup(), await setup()];
  await two(s, { split: "half" });
  const out = { ...s, owner: x.owner };
  await assert.rejects(split(out, null), /Workspace not found/);
  await assert.rejects(split({ ...s, ws: x.ws, owner: x.owner }, null), /Campaign not found/);
  await assert.rejects(as(x.owner, `select campaign_pick($1, $2, 'a') r`, [s.ws, s.id]), /Workspace not found/);
  await assert.rejects(as(x.owner, `select campaign_versions($1, $2) r`, [s.ws, s.id]), /permission denied/);
  await assert.rejects(as(x.owner, `insert into goal_hits (message_id, workspace_id) values (gen_random_uuid(), $1)`, [x.ws]), /permission denied/);
  await save(s, { goal: { event: "paid", days: 5 } });
  await start(s, await val(`select b_email_id r from campaigns where email_id = $1`, [s.id]));
  await go(s.ws, catcher().sender);
  await event(x, "paid", "p0@x.com");
  await event(s, "paid", "p1@x.com");
  assert.equal(await as(x.owner, `select count(*)::int r from goal_hits`, []), 0);
  assert.equal(await as(s.owner, `select count(*)::int r from goal_hits`, []), 1);
});
