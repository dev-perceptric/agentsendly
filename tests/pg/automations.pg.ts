// Automations on a real database with the real worker. They prove: each trigger starts one, once; every step does what it
// says, one time, also when the worker is lost halfway; waits wait; a click, a condition and a split pick the path;
// people who left never get another; publishing again leaves people inside where they were; it can't go live without a
// plan, an address and a domain, and it holds with a reason when one goes away; they go before campaigns and count the
// same; another workspace sees and changes nothing.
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
const catcher = (each?: (m: Outgoing) => void | Promise<void>) => {
  const sent: Outgoing[] = [];
  const sender: Sender = { send: async (m) => (sent.push(m), await each?.(m), `p-${randomUUID()}`), keyed: () => false };
  return { sent, sender, subjects: () => sent.map((m) => m.subject) };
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

async function setup(plan = "10k") {
  const [ws, owner] = [randomUUID(), randomUUID()];
  const t = ws.slice(0, 8);
  const dom = `t${t}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', $2)`, [ws, plan]);
  await q(`insert into auth.users (id, email) values ($1, $2)`, [owner, `owner-${t}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [ws, owner]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address) values ($1, 'Juniper', $2, '14 Elm St, Oslo') on conflict (workspace_id) do update set from_name = excluded.from_name, from_email = excluded.from_email, address = excluded.address`, [ws, `hi@${dom}`]);
  const list = await as<string>(owner, `select list_save($1, null, 'News') r`, [ws]);
  return { ws, owner, dom, list };
}
type S = Awaited<ReturnType<typeof setup>>;
type Step = Record<string, unknown>;
const HTML = '<html><body><p>Hi {{first_name|there}}, {{plan|no plan}}</p><a href="https://acme.com/pricing?a=1">A</a><a href="{{unsubscribe_url}}">Unsubscribe</a> {{company_address}}</body></html>';
let ids = 0;
const sid = () => `step${++ids}`;
/** An email step and its draft. */
const mail = (subject: string) => {
  const id = randomUUID();
  return { step: { id: sid(), kind: "email", email_id: id }, email: { id, name: subject, subject, doc: {} } };
};
const draft = (trigger: Step, steps: Step[], more: Step = {}) => ({ trigger, again: null, stop_event: "", steps, ...more });
const make = (s: S, d: Step, emails: Step[] = []) => as<string>(s.owner, `select automation_new($1, 'Welcome', $2, $3) r`, [s.ws, JSON.stringify(d), JSON.stringify(emails)]);
async function publish(s: S, id: string, html = HTML) {
  const rev = await val(`select draft_rev r from automations where id = $1`, [id]);
  const es = await q(`select e.id, e.draft_rev from emails e join automation_emails l on l.email_id = e.id where l.automation_id = $1 and l.source_id is null`, [id]);
  const builds = Object.fromEntries(es.map((e) => [e.id, { rev: e.draft_rev, html, text: "Hi {{first_name|there}} {{unsubscribe_url}}", links: ["https://acme.com/pricing?a=1"], preheader: "" }]));
  return val(`select automation_publish($1, $2, $3, $4, $5) r`, [s.ws, id, s.owner, rev, JSON.stringify(builds)]);
}
const event = (s: S, name: string, email: string, data = {}, key: string | null = null, contact = {}) => val(`select event_take($1, $2, $3, $4, $5, $6) r`, [s.ws, name, email, JSON.stringify(data), JSON.stringify(contact), key]);
const runs = (id: string) => q(`select r.*, c.email from automation_runs r join contacts c on c.id = r.contact_id where automation_id = $1 order by entered_at`, [id]);
const later = (id: string) => q(`update automation_runs set next_at = now() - interval '1 second', until = until - interval '40 days' where automation_id = $1 and status = 'active'`, [id]);
const used = async (ws: string) => (await val(`select sends r from tx_month where workspace_id = $1`, [ws])) ?? 0;
const EVENT = { kind: "event", name: "trial_started" };

test("an event starts it, a wait waits, and the emails hold what the event carried", async () => {
  const s = await setup();
  const [a, b] = [mail("Hi {{first_name|you}}, on {{plan}}"), mail("Still there?")];
  const id = await make(s, draft(EVENT, [a.step, { id: sid(), kind: "wait", amount: 2, unit: "days" }, b.step]), [a.email, b.email]);
  assert.equal((await event(s, "trial_started", "early@x.com")).started, 0);
  await publish(s, id);
  const r = await event(s, "trial_started", "Ana@X.com ", { plan: "Pro", first_name: "no" }, "k1", { first_name: "Ana" });
  assert.deepEqual([r.started, r.email, r.repeat], [1, "ana@x.com", false]);
  // The same key again, and the same event with no key: neither starts a second one.
  assert.equal((await event(s, "trial_started", "ana@x.com", {}, "k1")).repeat, true);
  assert.equal((await event(s, "trial_started", "ana@x.com")).started, 0);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual(c.subjects(), ["Hi Ana, on Pro"]);
  assert.match(c.sent[0]!.html, /14 Elm St, Oslo/);
  assert.ok(c.sent[0]!.headers.some((h) => h.name === "List-Unsubscribe"));
  assert.equal((await runs(id))[0].waits, "time");
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 1);
  await later(id);
  await go(s.ws, c.sender);
  assert.deepEqual(c.subjects(), ["Hi Ana, on Pro", "Still there?"]);
  assert.equal((await runs(id))[0].status, "done");
  assert.equal(await used(s.ws), 2);
  const st = await as<{ entered: number; done: number; steps: Record<string, { sent: number }> }>(s.owner, `select automation_stats($1, $2) r`, [s.ws, id]);
  assert.deepEqual([st.entered, st.done, st.steps[a.step.id as string]!.sent], [1, 1, 1]);
});

test("two of the same event at the same moment start it once", async () => {
  const s = await setup();
  const a = mail("One");
  const id = await make(s, draft(EVENT, [a.step], { again: 1 }), [a.email]);
  await publish(s, id);
  const got = await Promise.all(Array.from({ length: 6 }, () => event(s, "trial_started", "ana@x.com")));
  assert.equal(got.reduce((n, x) => n + x.started, 0), 1);
  const c = catcher();
  await Promise.all([go(s.ws, c.sender), go(s.ws, c.sender), go(s.ws, c.sender)]);
  assert.equal(c.sent.length, 1);
  // It lets people in again after a day.
  assert.equal((await event(s, "trial_started", "ana@x.com")).started, 0);
  await q(`update automation_runs set entered_at = now() - interval '25 hours' where automation_id = $1`, [id]);
  assert.equal((await event(s, "trial_started", "ana@x.com")).started, 1);
});

test("joining a list starts it: an import, by hand and from another automation. People already on it don't", async () => {
  const s = await setup();
  const people = (xs: string[]) => q(`select contacts_import($1, 'signups', $2, $3)`, [s.ws, s.list, JSON.stringify(xs.map((x) => ({ email: `${x}@x.com` })))]);
  await people(["old"]);
  const a = mail("Welcome");
  const id = await make(s, draft({ kind: "list", list_id: s.list }, [a.step]), [a.email]);
  await publish(s, id);
  await people(["old", "ana", "ben"]);
  assert.deepEqual((await runs(id)).map((r) => r.email).sort(), ["ana@x.com", "ben@x.com"]);
  const other = await make(s, draft(EVENT, [{ id: sid(), kind: "list", action: "add", list_id: s.list }]));
  await publish(s, other);
  await event(s, "trial_started", "cat@x.com");
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual(c.sent.map((m) => m.to).sort(), ["ana@x.com", "ben@x.com", "cat@x.com"]);
  await assert.rejects(as(s.owner, `select list_delete($1, $2) r`, [s.ws, s.list]), /uses it. Pause that automation first/);
});

test("a click starts one and picks the path of another; no click takes the other path", async () => {
  const s = await setup();
  const [a, yes, no, up] = [mail("Look"), mail("You looked"), mail("You didn't"), mail("Pricing help")];
  const wait = { id: sid(), kind: "click", days: 3, yes: [yes.step], no: [no.step] };
  const id = await make(s, draft(EVENT, [a.step, wait]), [a.email, yes.email, no.email]);
  const clicked = await make(s, draft({ kind: "click", url: "acme.com/pricing" }, [up.step]), [up.email]);
  const elsewhere = await make(s, draft({ kind: "click", url: "acme.com/other" }, [{ id: sid(), kind: "end" }]));
  for (const x of [id, clicked, elsewhere]) await publish(s, x);
  await event(s, "trial_started", "ana@x.com");
  await event(s, "trial_started", "ben@x.com");
  const c = catcher();
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 2);
  const m = await val(`select id r from email_messages where to_email = 'ana@x.com' and workspace_id = $1`, [s.ws]);
  await q(`update email_messages set sent_at = now() - interval '1 minute' where workspace_id = $1`, [s.ws]);
  // A scanner's click changes nothing.
  await q(`select email_click($1, 0, false)`, [m]);
  assert.equal((await runs(clicked)).length, 0);
  assert.equal(await val(`select email_click($1, 0, true) r`, [m]), "https://acme.com/pricing?a=1");
  await go(s.ws, c.sender);
  assert.deepEqual(c.subjects().slice(2).sort(), ["Pricing help", "You looked"]);
  assert.equal((await runs(elsewhere)).length, 0);
  await later(id);
  await go(s.ws, c.sender);
  assert.deepEqual([c.sent.at(-1)!.to, c.sent.at(-1)!.subject], ["ben@x.com", "You didn't"]);
  const st = await as<{ steps: Record<string, { yes: number; no: number }> }>(s.owner, `select automation_stats($1, $2) r`, [s.ws, id]);
  assert.deepEqual([st.steps[wait.id]!.yes, st.steps[wait.id]!.no], [1, 1]);
});

test("if and else reads the contact and the event, a split sends both ways, and paths join up again", async () => {
  const s = await setup();
  const [pro, free, both] = [mail("Pro"), mail("Free"), mail("Both")];
  const branch = { id: sid(), kind: "branch", match: "all", conds: [{ kind: "field", key: "plan", op: "is", value: "pro" }], yes: [pro.step], no: [free.step] };
  const id = await make(s, draft(EVENT, [branch, both.step]), [pro.email, free.email, both.email]);
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com", { plan: "Pro" });
  await event(s, "trial_started", "ben@x.com", { plan: "Hobby" });
  const c = catcher();
  await go(s.ws, c.sender);
  const to = (p: string) => c.sent.filter((m) => m.to.startsWith(p)).map((m) => m.subject);
  assert.deepEqual([to("ana"), to("ben")], [["Pro", "Both"], ["Free", "Both"]]);
  // The event's value stays with the run; it doesn't change the contact.
  assert.deepEqual(await val(`select fields r from contacts where workspace_id = $1 and email = 'ana@x.com'`, [s.ws]), {});
  const split = { id: sid(), kind: "split", percent: 50, yes: [], no: [] };
  const two = await make(s, draft({ kind: "event", name: "x" }, [split]));
  await publish(s, two);
  for (let i = 0; i < 40; i++) await event(s, "x", `p${i}@x.com`);
  await go(s.ws, c.sender);
  const r = await q(`select result, count(*)::int n from automation_log where automation_id = $1 group by 1`, [two]);
  assert.equal(r.length, 2);
  assert.ok(r.every((x) => x.n > 5), JSON.stringify(r));
});

test("a webhook step goes to its endpoint once, and one that's off is passed by", async () => {
  const s = await setup();
  const ep = await val(`insert into webhook_endpoints (workspace_id, host, sealed, secret_hint, events) values ($1, 'acme.com', 'x', 'y', '{email.sent}') returning id r`, [s.ws]);
  const id = await make(s, draft(EVENT, [{ id: sid(), kind: "webhook", endpoint_id: ep }]));
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com", { plan: "Pro" });
  await go(s.ws, catcher().sender);
  const d = await q(`select event, body from webhook_deliveries where endpoint_id = $1`, [ep]);
  assert.equal(d.length, 1);
  assert.deepEqual([d[0].event, d[0].body.data.contact.email, d[0].body.data.contact.fields.plan], ["automation.step", "ana@x.com", "Pro"]);
  await q(`update webhook_endpoints set active = false where id = $1`, [ep]);
  await event(s, "trial_started", "ben@x.com");
  await go(s.ws, catcher().sender);
  assert.deepEqual((await runs(id)).map((r) => r.status), ["done", "done"]);
});

test("people who leave get nothing more, and blocked people never start", async () => {
  const s = await setup();
  const [a, b] = [mail("One"), mail("Two")];
  const id = await make(s, draft(EVENT, [a.step, { id: sid(), kind: "wait", amount: 1, unit: "hours" }, b.step], { stop_event: "upgraded" }), [a.email, b.email]);
  await publish(s, id);
  for (const p of ["ana", "ben", "cat"]) await event(s, "trial_started", `${p}@x.com`);
  const c = catcher();
  await go(s.ws, c.sender);
  await q(`select email_unsubscribe(id) from email_messages where workspace_id = $1 and to_email = 'ana@x.com'`, [s.ws]);
  await event(s, "upgraded", "ben@x.com");
  await later(id);
  await go(s.ws, c.sender);
  assert.deepEqual(c.sent.filter((m) => m.subject === "Two").map((m) => m.to), ["cat@x.com"]);
  const r = Object.fromEntries((await runs(id)).map((x) => [x.email, [x.status, x.why]]));
  assert.deepEqual(r, { "ana@x.com": ["left", "Unsubscribed"], "ben@x.com": ["left", "Event: upgraded"], "cat@x.com": ["done", null] });
  assert.equal((await event(s, "trial_started", "ana@x.com")).started, 0);
  // Taken out with an email still in line: it's skipped and given back.
  await event(s, "trial_started", "dan@x.com");
  await q(`select automations_step($1)`, [s.ws]);
  const before = await used(s.ws);
  const run = (await runs(id)).find((x) => x.email === "dan@x.com");
  await as(s.owner, `select automation_take_out($1, $2) r`, [s.ws, run.id]);
  assert.equal(await used(s.ws), before - 1);
  const n = c.sent.length;
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, n);
});

test("a worker lost while sending never sends it twice, and the person goes on", async () => {
  const s = await setup();
  const [a, b] = [mail("One"), mail("Two")];
  const id = await make(s, draft(EVENT, [a.step, b.step]), [a.email, b.email]);
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com");
  await q(`select automations_step($1)`, [s.ws]);
  assert.equal((await val(`select automation_claim($1, 10) r`, [s.ws])).length, 1);
  // Nobody ever answers for it. Ten minutes later it's marked, never sent again.
  await q(`update email_messages set claimed_at = now() - interval '11 minutes' where workspace_id = $1`, [s.ws]);
  await q(`select sends_due()`);
  assert.equal(await val(`select count(*)::int r from jobs where workspace_id = $1 and kind = 'campaign_send' and status = 'queued'`, [s.ws]), 1);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.deepEqual(c.subjects(), ["Two"]);
});

test("publishing again leaves people inside where they were, and an unchanged email keeps its results", async () => {
  const s = await setup();
  const [a, b, n] = [mail("One"), mail("Old end"), mail("New end")];
  const wait = { id: sid(), kind: "wait", amount: 1, unit: "days" };
  const id = await make(s, draft(EVENT, [a.step, wait, b.step]), [a.email, b.email, n.email]);
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com");
  const c = catcher();
  await go(s.ws, c.sender);
  const rev = await as<number>(s.owner, `select automation_save($1, $2, null, $3, 0) r`, [s.ws, id, JSON.stringify(draft(EVENT, [a.step, n.step]))]);
  assert.equal(rev, 1);
  await assert.rejects(as(s.owner, `select automation_save($1, $2, null, $3, 0) r`, [s.ws, id, JSON.stringify(draft(EVENT, []))]), /Changed elsewhere/);
  assert.equal((await publish(s, id)).version, 2);
  await event(s, "trial_started", "ben@x.com");
  await later(id);
  await go(s.ws, c.sender);
  const to = (p: string) => c.sent.filter((m) => m.to.startsWith(p)).map((m) => m.subject);
  assert.deepEqual([to("ana"), to("ben")], [["One", "Old end"], ["One", "New end"]]);
  assert.equal(await val(`select count(*)::int r from automation_emails where automation_id = $1 and source_id = $2`, [id, a.email.id]), 1);
});

test("going live needs a plan, an address, a domain and finished steps", async () => {
  const s = await setup("free");
  const a = mail("One");
  const id = await make(s, draft(EVENT, [a.step]), [a.email]);
  await assert.rejects(publish(s, id), /need a paid plan/);
  await q(`update workspaces set plan = '10k' where id = $1`, [s.ws]);
  await q(`update send_settings set address = null where workspace_id = $1`, [s.ws]);
  await assert.rejects(publish(s, id), /postal address/);
  await q(`update send_settings set address = 'Oslo' where workspace_id = $1`, [s.ws]);
  await q(`update sending_domains set status = 'pending' where workspace_id = $1`, [s.ws]);
  await assert.rejects(publish(s, id), /isn't verified in Domains/);
  await q(`update sending_domains set status = 'verified' where workspace_id = $1`, [s.ws]);
  await assert.rejects(publish(s, id, ""), /Design every email first/);
  for (const [steps, trigger, why] of [
    [[], EVENT, /Add a step/],
    [[{ id: sid(), kind: "wait", amount: 0, unit: "days" }], EVENT, /between 1 minute/],
    [[{ id: sid(), kind: "list", action: "add", list_id: randomUUID() }], EVENT, /Pick a list/],
    [[{ id: sid(), kind: "branch", match: "all", conds: [], yes: [], no: [] }], EVENT, /Add a condition/],
    [[{ id: sid(), kind: "end" }], { kind: "list", list_id: "" }, /Pick the list/],
    [[{ id: sid(), kind: "end" }], { kind: "event", name: "" }, /Name the event/],
  ] as const) {
    const x = await make(s, draft(trigger as Step, steps as unknown as Step[]));
    await assert.rejects(publish(s, x), why);
  }
  const deep = (n: number): Step => ({ id: sid(), kind: "split", percent: 50, yes: n ? [deep(n - 1)] : [], no: [] });
  await assert.rejects(make(s, draft(EVENT, [deep(4)])), /3 deep/);
  await assert.rejects(make(s, draft(EVENT, [{ id: "same1", kind: "end" }, { id: "same1", kind: "end" }])), /same ID/);
  await assert.rejects(make(s, draft(EVENT, Array.from({ length: 51 }, () => ({ id: sid(), kind: "end" })))), /isn't valid/);
});

test("it holds with a reason when the domain or the plan goes, and nobody loses their place", async () => {
  const s = await setup();
  const a = mail("One");
  const id = await make(s, draft(EVENT, [a.step]), [a.email]);
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com");
  await q(`update sending_domains set status = 'pending' where workspace_id = $1`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  const state = async () => (await q(`select status, paused_why from automations where id = $1`, [id]))[0];
  assert.deepEqual([(await state()).status, /isn't verified/.test((await state()).paused_why)], ["paused", true]);
  const note = await val(`select sending_note_info($1, $2) r`, [s.ws, JSON.stringify({ about: "automation_held", automation_id: id })]);
  assert.equal(note.automation.name, "Welcome");
  // Paused: nobody new comes in.
  assert.equal((await event(s, "trial_started", "ben@x.com")).started, 0);
  await assert.rejects(as(s.owner, `select automation_resume($1, $2) r`, [s.ws, id]), /isn't verified/);
  await q(`update sending_domains set status = 'verified' where workspace_id = $1`, [s.ws]);
  await as(s.owner, `select automation_resume($1, $2) r`, [s.ws, id]);
  await go(s.ws, c.sender);
  assert.deepEqual(c.sent.map((m) => m.to), ["ana@x.com"]);
  // The month is full.
  await q(`update tx_month set sends = tx_month_cap('10k') where workspace_id = $1`, [s.ws]);
  await event(s, "trial_started", "cat@x.com");
  await go(s.ws, c.sender);
  assert.match((await state()).paused_why, /this month are used up/);
  assert.equal(await val(`select count(*)::int r from automation_log where automation_id = $1 and run_id = (select id from automation_runs where automation_id = $1 and status = 'active')`, [id]), 0);
  await q(`update tx_month set sends = 0 where workspace_id = $1`, [s.ws]);
  await as(s.owner, `select automation_resume($1, $2) r`, [s.ws, id]);
  await q(`update workspaces set plan = 'free' where id = $1`, [s.ws]);
  await go(s.ws, c.sender);
  assert.match((await state()).paused_why, /paid plan/);
  assert.equal(c.sent.length, 1);
});

test("too many bounces hold automations with campaigns, and an automation's email goes before a campaign's", async () => {
  const s = await setup();
  const a = mail("Automation");
  const id = await make(s, draft(EVENT, [a.step]), [a.email]);
  await publish(s, id);
  await q(`select contacts_import($1, 'signups', null, '[{"email": "ana@x.com"}, {"email": "ben@x.com"}]')`, [s.ws]);
  const camp = randomUUID();
  await q(`insert into emails (id, workspace_id, name, kind, subject, html, text, status, marketing, doc) values ($1, $2, 'June', 'broadcast', 'Campaign', '', '', 'draft', true, '{}')`, [camp, s.ws]);
  await q(`insert into campaigns (email_id, workspace_id, audience) values ($1, $2, '{"everyone": true}')`, [camp, s.ws]);
  await q(`select campaign_send($1, $2, $3, null, $4)`, [s.ws, camp, s.owner, JSON.stringify({ rev: 0, html: HTML, text: "", links: [] })]);
  await event(s, "trial_started", "ana@x.com");
  await q(`update send_settings set campaigns_paused = true where workspace_id = $1`, [s.ws]);
  const c = catcher();
  await go(s.ws, c.sender);
  assert.equal(c.sent.length, 0);
  await q(`update send_settings set campaigns_paused = false where workspace_id = $1`, [s.ws]);
  await go(s.ws, c.sender);
  assert.deepEqual(c.subjects(), ["Automation", "Campaign", "Campaign"]);
});

test("a copy has its own emails, a deleted one lets everyone out, and other workspaces see nothing", async () => {
  const [s, o] = [await setup(), await setup()];
  const a = mail("One");
  const id = await make(s, draft(EVENT, [a.step, { id: sid(), kind: "wait", amount: 1, unit: "days" }]), [a.email]);
  const copy = await as<string>(s.owner, `select automation_new($1, 'Copy', null, '[]', $2) r`, [s.ws, id]);
  const got = await as<{ draft: { steps: { email_id: string }[] }; emails: { id: string; subject: string }[] }>(s.owner, `select automation_get($1, $2) r`, [s.ws, copy]);
  assert.notEqual(got.draft.steps[0]!.email_id, a.email.id);
  assert.deepEqual([got.emails[0]!.id, got.emails[0]!.subject], [got.draft.steps[0]!.email_id, "One"]);
  await as(s.owner, `select automation_delete($1, $2) r`, [s.ws, copy]);
  assert.equal(await val(`select count(*)::int r from emails where id = $1`, [got.emails[0]!.id]), 0);
  await publish(s, id);
  await event(s, "trial_started", "ana@x.com");
  await go(s.ws, catcher().sender);
  for (const [sql, p] of [
    [`select automation_get($1, $2) r`, [s.ws, id]],
    [`select automation_stats($1, $2) r`, [s.ws, id]],
    [`select automation_people($1, $2) r`, [s.ws, id]],
    [`select automation_pause($1, $2) r`, [s.ws, id]],
    [`select automation_save($1, $2, 'Mine') r`, [s.ws, id]],
    [`select event_take($1, 'trial_started', 'a@x.com') r`, [s.ws]],
    [`select automation_publish($1, $2, null, 0, '{}') r`, [s.ws, id]],
  ] as const) await assert.rejects(as(o.owner, sql, p as unknown as unknown[]), /not found|permission denied/);
  assert.equal(await as(o.owner, `select automation_get($1, $2) r`, [o.ws, id]), null);
  for (const t of ["automations", "automation_versions", "automation_emails", "automation_runs", "automation_log", "app_events"]) {
    assert.equal(await as(o.owner, `select count(*)::int r from ${t} where workspace_id = $1`, [s.ws]), 0, t);
    assert.ok((await as<number>(s.owner, `select count(*)::int r from ${t}`, [])) > 0, t);
  }
  const p = await as<{ email: string; step: { kind: string }; status: string }[]>(s.owner, `select automation_people($1, $2, 'inside') r`, [s.ws, id]);
  assert.deepEqual([p.length, p[0]!.email, p[0]!.step.kind], [1, "ana@x.com", "wait"]);
  await assert.rejects(as(s.owner, `select automation_delete($1, $2) r`, [s.ws, id]), /Pause it first/);
  await as(s.owner, `select automation_pause($1, $2) r`, [s.ws, id]);
  await as(s.owner, `select automation_delete($1, $2) r`, [s.ws, id]);
  assert.equal((await runs(id))[0].status, "left");
  assert.equal((await as<unknown[]>(s.owner, `select automations_overview($1) r`, [s.ws])).length, 0);
});

test("the events an app sent are listed with what the last one carried, also when some carried nothing", async () => {
  const s = await setup();
  const seen = () => as<{ name: string; times: number; props: string[] }[]>(s.owner, `select app_events_seen($1) r`, [s.ws]);
  assert.deepEqual(await seen(), []);
  await event(s, "signed_up", "a@x.com");
  await event(s, "trial_started", "a@x.com", { plan: "Pro", days_left: 3 });
  await event(s, "trial_started", "b@x.com");
  const got = Object.fromEntries((await seen()).map((e) => [e.name, [Number(e.times), [...e.props].sort()]]));
  assert.deepEqual(got, { signed_up: [1, []], trial_started: [2, ["days_left", "plan"]] });
});
