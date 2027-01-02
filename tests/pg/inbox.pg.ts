// The Inbox on a real database with the real worker. They prove: an answer to a campaign, an automation or an API send
// starts one conversation, once; the next one joins it, also after we answered; automatic notes and spam bother nobody;
// our answer goes out once, from the same address, counted, and only to someone who wrote; with it off nothing is kept
// but webhooks go on; another workspace, and anyone not in this one, sees and changes nothing.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import pg from "pg";
import type { Outgoing } from "../../src/mail/lib/email/provider.ts";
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
const work = async (ws: string, kind: "send" | "campaign_send") => {
  const sent: Outgoing[] = [];
  const sender: Sender = { send: async (m) => (sent.push(m), `p-${randomUUID()}`), keyed: () => false };
  const job: Job = { id: randomUUID(), workspace_id: ws, kind, key: ws, payload: {}, attempts: 1, max_attempts: 3 };
  await (kind === "send" ? send : campaignSend)(rpc, { sender, base: "https://app.test", secret: SECRET, replyDomain: "reply.test", roundMs: 20_000, sleep: async () => {} })(job, new AbortController().signal);
  return sent;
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
async function setup(on = true) {
  const [ws, owner, mate] = [randomUUID(), randomUUID(), randomUUID()];
  const t = ws.slice(0, 8);
  const dom = `i${t}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '10k')`, [ws]);
  await q(`insert into auth.users (id, email) values ($1, $2), ($3, $4)`, [owner, `owner-${t}@team.io`, mate, `mate-${t}@team.io`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner'), ($1, $3, 'member')`, [ws, owner, mate]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`insert into send_settings (workspace_id, from_name, from_email, address, reply_to) values ($1, 'Juniper', $2, '14 Elm St, Oslo', 'team@juniper.co') on conflict (workspace_id) do update set from_name = excluded.from_name, from_email = excluded.from_email, address = excluded.address, reply_to = excluded.reply_to`, [ws, `hi@${dom}`]);
  if (on) await q(`select inbox_switch($1, $2, true)`, [ws, owner]);
  return { ws, owner, mate, dom };
}
type S = Awaited<ReturnType<typeof setup>>;
type Item = { id: string; kind: string; text: string; status: string | null; author: string | null; files: { id: string; name: string; kept: boolean }[]; verified: boolean };
type Full = { conversation: { id: string; state: string; waiting: boolean; assignee: string | null; email: string; subject: string; last_text: string }; first: { subject: string; campaign: string | null } | null; items: Item[]; contact: { first_name: string; lists: string[] } | null; blocked: string | null };
type List = { on: boolean; any: boolean; open: number; mine: number; rows: { id: string; email: string; state: string }[] };
const HTML = '<html><body><p>Hi {{first_name|there}}</p><a href="{{unsubscribe_url}}">Unsubscribe</a> {{company_address}}</body></html>';
/** One contact, and a campaign that went to them. */
async function campaign(s: S, own: string | null = null) {
  const list = await as<string>(s.owner, `select list_save($1, null, $2) r`, [s.ws, `News ${randomUUID().slice(0, 6)}`]);
  await val(`select contacts_import($1, 'api', $2, $3) r`, [s.ws, list, JSON.stringify([{ email: "ana@x.com", first_name: "Ana" }])]);
  const id = await as<string>(s.owner, `select campaign_new($1, 'June', 'June news') r`, [s.ws]);
  await q(`update emails set reply_to = $2 where id = $1`, [id, own]);
  await as(s.owner, `select campaign_save($1, $2, $3) r`, [s.ws, id, JSON.stringify({ audience: { lists: [list] } })]);
  const rev = await val(`select draft_rev r from emails where id = $1`, [id]);
  return { id, rev, list };
}
const api = async (s: S, opts: object = {}) => {
  const e = await val(`select transactional_own($1, 'receipt') r`, [s.ws]);
  return (await val(`select transactional_send_v2($1, $2, 'ana@x.com', '{}', $3, null, $4, null) r`, [s.ws, e, randomUUID(), JSON.stringify({ subject: "Receipt", from: `billing@${s.dom}`, from_name: "Juniper billing", body: { html: "<p>1</p>", text: "1" }, reply_domain: "reply.test", ...opts })])) as { id: string };
};
const reply = (text: string, more: object = {}) => ({ from: "ana@x.com", from_name: "Ana Ruiz", subject: "Re: June", text, html: null, message_id: `<${randomUUID()}@x.com>`, auto: false, spam: false, verified: true, attachments: [], ...more });
const take = (id: string, ref: string, r: object, kept: object = {}) => val(`select inbox_take($1, $2, $3, $4) r`, [id, ref, JSON.stringify(r), JSON.stringify(kept)]) as Promise<{ told: number; kept: boolean; id?: string }>;
const list = (s: S, tab = "open", words = "", user = s.owner) => as<List>(user, `select inbox_list($1, $2, $3) r`, [s.ws, tab, words]);
const get = (s: S, id: string) => as<Full>(s.owner, `select inbox_get($1, $2) r`, [s.ws, id]);
const answer = (s: S, id: string, text: string, key: string = randomUUID(), to = "ana@x.com", done = false) =>
  val(`select inbox_answer($1, $2, $3, $4, $5, $6) r`, [s.ws, s.owner, id, key, JSON.stringify({ to, subject: "Re: June", text, body: { html: `<p>${text}</p>`, text }, headers: { "In-Reply-To": "<b@x.com>" }, reply_domain: "reply.test" }), done]) as Promise<{ id: string; repeat: boolean }>;
const used = async (ws: string) => (await val(`select sends r from tx_month where workspace_id = $1`, [ws])) ?? 0;
const idOf = (m: Outgoing) => /^r-(.+)@reply\.test$/.exec(m.replyTo ?? "")?.[1] ?? "";

/** Sends the campaign the way the app does. */
async function sendCampaign(s: S, own: string | null = null) {
  const c = await campaign(s, own);
  const build = JSON.stringify({ rev: c.rev, html: HTML, text: "Hi {{unsubscribe_url}}", links: [], preheader: "" });
  const args = await val(`select pg_get_function_identity_arguments(oid) r from pg_proc where proname = 'campaign_send' and pronamespace = 'mail'::regnamespace`);
  assert.match(args, /p_ws uuid, p_id uuid, p_by uuid/);
  await q(`select campaign_send(p_ws => $1, p_id => $2, p_by => $3, p_send_at => null, p_build => $4)`, [s.ws, c.id, s.owner, build]);
  const [m] = await work(s.ws, "campaign_send");
  return { ...c, sent: m! };
}

test("a campaign's answers come to the Inbox when it's on, and to the mailbox when one was picked or it's off", async () => {
  const [s, off] = [await setup(), await setup(false)];
  assert.equal((await sendCampaign(off)).sent.replyTo, "team@juniper.co");
  assert.equal((await sendCampaign(s, "sam@juniper.co")).sent.replyTo, "sam@juniper.co");
  const c = await sendCampaign(s);
  const id = idOf(c.sent);
  assert.ok(id);
  const r = await take(id, "sns-1", reply("When does it open?\nThanks"), { refs: "<a@a>", files: [{ name: "roof.png", type: "image/png", size: 9, path: "p/0" }] });
  assert.deepEqual([r.kept, r.told], [true, 0]);
  const f = await get(s, r.id!);
  assert.deepEqual([f.conversation.state, f.conversation.waiting, f.conversation.email, f.conversation.last_text], ["open", true, "ana@x.com", "When does it open? Thanks"]);
  assert.deepEqual([f.first!.subject, f.first!.campaign, f.contact!.first_name, f.contact!.lists.length, f.blocked], ["June news", c.id, "Ana", 2, null]);
  assert.deepEqual(f.items.map((i) => [i.kind, i.verified, i.files.map((x) => [x.name, x.kept])]), [["in", true, [["roof.png", true]]]]);
  // Turned off since: what that campaign brings in is still kept, because nothing else would show it.
  await q(`select inbox_switch($1, $2, false)`, [s.ws, s.owner]);
  assert.equal((await take(id, "sns-2", reply("Hello?"))).id, r.id);
});

test("an automation's emails say the Inbox takes their answers, and a test of a campaign does too", async () => {
  const s = await setup();
  const eid = randomUUID();
  const a = await as<string>(s.owner, `select automation_new($1, 'Welcome', $2, $3) r`, [s.ws, JSON.stringify({ trigger: { kind: "event", name: "joined" }, again: null, stop_event: "", steps: [{ id: "step1", kind: "email", email_id: eid }] }), JSON.stringify([{ id: eid, name: "Welcome", subject: "Welcome", doc: {} }])]);
  const rev = await val(`select draft_rev r from automations where id = $1`, [a]);
  const erev = await val(`select draft_rev r from emails where id = $1`, [eid]);
  await q(`select automation_publish($1, $2, $3, $4, $5)`, [s.ws, a, s.owner, rev, JSON.stringify({ [eid]: { rev: erev, html: HTML, text: "Hi {{unsubscribe_url}}", links: [], preheader: "" } })]);
  await q(`select event_take($1, 'joined', 'ana@x.com', '{}', '{}', null)`, [s.ws]);
  const [m] = await work(s.ws, "campaign_send");
  assert.equal((await take(idOf(m!), "sns-1", reply("Hi"))).kept, true);
  const c = await campaign(s);
  await q(`select campaign_test($1, $2, $3, '{}', $4)`, [s.ws, c.id, [await val(`select email r from auth.users where id = $1`, [s.owner])], JSON.stringify({ html: HTML, text: "Hi {{unsubscribe_url}}", links: [], preheader: "" })]);
  assert.ok(idOf((await work(s.ws, "send"))[0]!));
});

test("the same message twice, and two at once, make one conversation with each message once", async () => {
  const s = await setup();
  const m = await api(s);
  const [a, b] = [reply("One"), reply("Two")];
  const r = await Promise.all([take(m.id, "1", a), take(m.id, "2", b), take(m.id, "1", a), take(m.id, "3", b)]);
  assert.equal(new Set(r.map((x) => x.id)).size, 1);
  assert.deepEqual((await get(s, r[0]!.id!)).items.map((i) => i.text).sort(), ["One", "Two"]);
  assert.equal((await list(s)).rows.length, 1);
});

test("we answer once, from the address it came from, in the same thread, and their next one opens it again", async () => {
  const s = await setup();
  const m = await api(s);
  await work(s.ws, "send");
  const { id } = await take(m.id, "1", reply("Is this right?"));
  const before_ = await used(s.ws);
  const key = randomUUID();
  const [x, y] = await Promise.all([answer(s, id!, "Yes, it is.", key, "ana@x.com", true), answer(s, id!, "Yes, it is.", key, "ana@x.com", true)].map((p) => p.catch((e: Error) => e)));
  const ok = [x, y].filter((r): r is { id: string; repeat: boolean } => !(r instanceof Error));
  assert.ok(ok.length >= 1 && new Set(ok.map((r) => r.id)).size === 1);
  assert.equal((await answer(s, id!, "Yes, it is.", key)).repeat, true);
  const sent = await work(s.ws, "send");
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0]!.from, sent[0]!.to, sent[0]!.subject, sent[0]!.html, sent[0]!.replyTo], [`"Juniper billing" <billing@${s.dom}>`, "ana@x.com", "Re: June", "<p>Yes, it is.</p>", `r-${ok[0]!.id}@reply.test`]);
  assert.ok(sent[0]!.headers.some((h) => h.name === "In-Reply-To" && h.value === "<b@x.com>"));
  assert.equal((await used(s.ws)) - before_, 1);
  let f = await get(s, id!);
  assert.deepEqual([f.conversation.state, f.conversation.waiting, f.items.map((i) => i.kind), f.items[1]!.status, f.items[1]!.author], ["done", false, ["in", "out"], "sent", s.owner]);
  // It isn't one of the workspace's emails.
  assert.ok(!(await as<{ name: string }[]>(s.owner, `select transactional_overview($1) r`, [s.ws])).some((e) => e.name === "Inbox answer"));
  assert.equal((await take(ok[0]!.id, "2", reply("Great"))).id, id);
  f = await get(s, id!);
  assert.deepEqual([f.conversation.state, f.conversation.waiting, f.items.length], ["open", true, 3]);
});

test("it only writes to people in the conversation, and never to a blocked address", async () => {
  const s = await setup();
  const { id } = await take((await api(s)).id, "1", reply("Hi", { from: "work@y.com" }));
  await assert.rejects(answer(s, id!, "Hi", randomUUID(), "stranger@z.com"), /not in this conversation/);
  await answer(s, id!, "Hi", randomUUID(), "work@y.com");
  await answer(s, id!, "Hi", randomUUID(), "ana@x.com");
  await q(`insert into suppressions (workspace_id, email_clean, reason, source) values ($1, 'work@y.com', 'bounced', 'manual'), ($1, 'ana@x.com', 'unsubscribed', 'manual')`, [s.ws]);
  const n = (await get(s, id!)).items.length;
  await assert.rejects(answer(s, id!, "Hi", randomUUID(), "work@y.com"), /in Blocked/);
  assert.equal((await get(s, id!)).items.length, n);
  // An unsubscribe is about campaigns: someone who writes to us still gets an answer.
  await answer(s, id!, "Hi", randomUUID(), "ana@x.com");
  await assert.rejects(answer(s, id!, "  "), /Write your answer/);
  await assert.rejects(answer(s, randomUUID(), "Hi"), /not found/);
});

test("automatic notes start nothing and open nothing; spam waits in its own tab", async () => {
  const s = await setup();
  const m = await api(s);
  assert.equal((await take(m.id, "1", reply("Away", { auto: true }))).kept, false);
  const { id } = await take(m.id, "2", reply("Hi"));
  await as(s.owner, `select inbox_state($1, $2, 'done') r`, [s.ws, id]);
  assert.equal((await take(m.id, "3", reply("Away", { auto: true }))).kept, true);
  const f = await get(s, id!);
  assert.deepEqual([f.conversation.state, f.conversation.last_text, f.items.length], ["done", "Hi", 2]);
  const bad = await take((await api(s)).id, "4", reply("Buy now", { spam: true }));
  assert.deepEqual([(await list(s)).rows.length, (await list(s, "spam")).rows[0]!.id], [0, bad.id]);
  await as(s.owner, `select inbox_state($1, $2, 'open') r`, [s.ws, bad.id]);
  assert.equal((await list(s)).open, 1);
  // Called spam by the team: more of it stays there.
  await as(s.owner, `select inbox_state($1, $2, 'spam') r`, [s.ws, bad.id]);
  await q(`select inbox_take($1, '5', $2, '{}')`, [(await val(`select message_id r from inbox_conversations where id = $1`, [bad.id])), JSON.stringify(reply("Buy again"))]);
  assert.equal((await list(s)).open, 0);
});

test("off: an API send's answer goes to the webhooks alone; on: to both", async () => {
  const s = await setup(false);
  await q(`insert into webhook_endpoints (workspace_id, sealed, host, secret_hint, events, active) values ($1, 'x', 'app.example', 'abcd', '{email.replied}', true)`, [s.ws]);
  const m = await api(s);
  assert.deepEqual([(await take(m.id, "1", reply("Hi"))), (await list(s)).any], [{ told: 1, kept: false }, false]);
  await q(`select inbox_switch($1, $2, true)`, [s.ws, s.owner]);
  const r = await take(m.id, "2", reply("Hi again"));
  assert.deepEqual([r.told, r.kept], [1, true]);
  assert.equal((await take(m.id, "2", reply("Hi again"))).told, 0);
  assert.equal((await take(randomUUID(), "9", reply("Nobody's"))).kept, false);
});

test("a conversation can be given to someone, noted on, found and deleted", async () => {
  const s = await setup();
  const { id } = await take((await api(s)).id, "1", reply("About the blue 100%_one"), { files: [{ name: "a.pdf", type: "application/pdf", size: 1, path: "p/1" }, { name: "b", type: "x", size: 1 }] });
  await take((await api(s)).id, "2", reply("Something else", { from: "bo@y.com", from_name: "Bo" }));
  await as(s.owner, `select inbox_assign($1, $2, $3) r`, [s.ws, id, s.mate]);
  assert.deepEqual([(await list(s, "mine")).rows.length, (await list(s, "mine", "", s.mate)).rows.map((r) => r.id), (await list(s, "open", "", s.mate)).mine], [0, [id], 1]);
  await as(s.mate, `select inbox_note($1, $2, 'Call Ana') r`, [s.ws, id]);
  const f = await get(s, id!);
  assert.deepEqual([f.items[1]!.kind, f.items[1]!.author, f.conversation.waiting, f.conversation.last_text], ["note", s.mate, true, "About the blue 100%_one"]);
  assert.deepEqual([(await list(s, "open", "100%_")).rows.length, (await list(s, "open", "BO@")).rows.length, (await list(s, "open", "call ana")).rows.length, (await list(s, "open", "zzz")).rows.length], [1, 1, 1, 0]);
  await assert.rejects(as(s.owner, `select inbox_assign($1, $2, $3) r`, [s.ws, id, randomUUID()]), /not in this workspace/);
  // Someone who left isn't shown as looking after it.
  await q(`delete from members where user_id = $1`, [s.mate]);
  assert.equal((await get(s, id!)).conversation.assignee, null);
  assert.deepEqual(await val(`select inbox_delete($1, $2) r`, [s.ws, id]), ["p/1"]);
  assert.equal(await get(s, id!), null);
  assert.equal((await list(s)).rows.length, 1);
});

test("pages follow on without a gap", async () => {
  const s = await setup();
  for (let i = 0; i < 5; i++) await take((await api(s)).id, `${i}`, reply(`m${i}`));
  const seen: string[] = [];
  let at: { last_at: string; id: string } | undefined;
  for (;;) {
    const p = await as<{ rows: { id: string; last_at: string }[] }>(s.owner, `select inbox_list($1, 'open', '', $2, $3, 2) r`, [s.ws, at?.last_at ?? null, at?.id ?? null]);
    if (!p.rows.length) break;
    seen.push(...p.rows.map((r) => r.id));
    at = p.rows.at(-1);
  }
  assert.equal(new Set(seen).size, 5);
  assert.equal(seen.length, 5);
});

test("another workspace sees and changes nothing, and the server's own steps are the server's", async () => {
  const [s, other] = [await setup(), await setup()];
  const { id } = await take((await api(s)).id, "1", reply("Private"));
  for (const sql of [`select inbox_list($1) r`, `select inbox_get($1, '${id}') r`, `select inbox_state($1, '${id}', 'done') r`, `select inbox_assign($1, '${id}', null) r`, `select inbox_note($1, '${id}', 'x') r`]) await assert.rejects(as(other.owner, sql, [s.ws]), /Workspace not found/);
  assert.equal(await as(other.owner, `select inbox_get($1, $2) r`, [other.ws, id]), null);
  await assert.rejects(as(other.owner, `select inbox_note($1, $2, 'x') r`, [other.ws, id]), /Conversation not found/);
  await assert.rejects(answer(other, id!, "Hi"), /not found/);
  await assert.rejects(q(`select inbox_delete($1, $2)`, [other.ws, id]), /not found/);
  for (const t of ["inbox_conversations", "inbox_messages", "inbox_files"]) assert.equal(await as(other.owner, `select count(*)::int r from ${t}`, []), 0);
  assert.equal(await as(s.owner, `select count(*)::int r from inbox_messages`, []), 1);
  await assert.rejects(as(s.owner, `update inbox_conversations set state = 'done' where id = $1`, [id]), /permission denied/);
  const open = await q(`select p.proname from pg_proc p where p.pronamespace = 'mail'::regnamespace and p.proname like 'inbox\\_%' and has_function_privilege('authenticated', p.oid, 'execute') order by 1`);
  assert.deepEqual(open.map((r) => r.proname), ["inbox_assign", "inbox_get", "inbox_list", "inbox_note", "inbox_notify_get", "inbox_notify_set", "inbox_state"]);
  assert.deepEqual(await q(`select p.proname from pg_proc p where p.pronamespace = 'mail'::regnamespace and p.proname like 'inbox\\_%' and has_function_privilege('anon', p.oid, 'execute')`), []);
});
