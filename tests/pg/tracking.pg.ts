// Opens, clicks and unsubscribes on a real database. They prove: an open counts once, and a mail app's own loading of
// pictures never counts as one; a click by a scanner still goes to its address but isn't counted; a link keeps going
// where it went when the email was sent; unsubscribing stops optional emails and never a receipt, and a test changes
// no one; a workspace that asks for two-factor keeps out anyone who signed in without it.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
after(() => pool.end());

async function setup() {
  const ws = randomUUID();
  const dom = `o${ws.slice(0, 8)}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '50k')`, [ws]);
  await q(`insert into sending_domains (workspace_id, domain, mail_from, tracking_host, status) values ($1, $2, $3, $4, 'verified')`, [ws, dom, `bounce.${dom}`, `t.${dom}`]);
  await q(`update send_settings set from_name = 'Juniper', from_email = $2 where workspace_id = $1`, [ws, `hi@${dom}`]);
  const email = (await q(`insert into emails (workspace_id, name, kind, subject, html, text, links, status, marketing, slug, built_rev) values ($1, 'Tips', 'transactional', 'Hi', '<p>Hi</p>', 'Hi', '{https://acme.com/a,https://acme.com/b}', 'draft', false, 'tips', 0) returning id`, [ws]))[0].id as string;
  return { ws, email };
}
type S = Awaited<ReturnType<typeof setup>>;
const put = async (s: S, to: string, opts: object = {}) => (await q(`select transactional_send_v2($1, $2, $3, '{}', $4, null, $5, null) r`, [s.ws, s.email, to, randomUUID(), opts]))[0].r as { id: string; status: string };
const went = (id: string, ago = "1 minute") => q(`update email_messages set status = 'sent', sent_at = now() - $2::interval where id = $1`, [id, ago]);
const msg = async (id: string) => (await q(`select first_open_at is not null opened, bot_open, first_click_at is not null clicked from email_messages where id = $1`, [id]))[0];
const open = async (id: string, bot: boolean) => (await q(`select email_open($1, $2) r`, [id, bot]))[0].r;
const click = async (id: string, link: number, human = true) => (await q(`select email_click($1, $2, $3) r`, [id, link, human]))[0].r;

test("an open counts once; one made by a mail app doesn't, until a person opens it", async () => {
  const s = await setup();
  const { id } = await put(s, "ana@example.com");
  assert.equal(await open(id, false), false, "not sent yet");
  await went(id);
  assert.equal(await open(id, true), true);
  assert.deepEqual(await msg(id), { opened: true, bot_open: true, clicked: false });
  assert.equal(await open(id, false), true);
  assert.equal((await msg(id)).bot_open, false);
  assert.equal(await open(id, false), false, "the second open changes nothing");
});

test("a click goes to its address, and counts only when a person made it", async () => {
  const s = await setup();
  const { id } = await put(s, "ana@example.com");
  await went(id, "2 seconds");
  assert.equal(await click(id, 0), "https://acme.com/a");
  assert.equal((await msg(id)).clicked, false, "seconds after sending is a scanner");
  await went(id);
  await q(`delete from email_events where message_id = $1`, [id]);
  assert.equal(await click(id, 1, false), "https://acme.com/b");
  assert.equal((await msg(id)).clicked, false);
  assert.equal(await click(id, 1), "https://acme.com/b");
  assert.equal((await msg(id)).clicked, true);
  assert.equal(await click(id, 9), null, "a link it never had");
  assert.equal(await click(randomUUID(), 0), null);
});

test("unsubscribing stops optional emails and never a receipt; from a test it changes no one", async () => {
  const s = await setup();
  const tip = await put(s, "ana@example.com", { optional: true });
  assert.deepEqual((await q(`select email_unsubscribe_info($1) r`, [tip.id]))[0].r, { from: "Juniper", to: "a***@example.com", done: false, topic: null, topics: [] });
  assert.equal((await q(`select email_unsubscribe($1) r`, [tip.id]))[0].r, true);
  assert.equal((await q(`select email_unsubscribe_info($1) r`, [tip.id]))[0].r.done, true);
  assert.equal((await put(s, "ana@example.com", { optional: true })).status, "skipped");
  assert.equal((await put(s, "ana@example.com")).status, "queued");
  const t = await put(s, "ben@example.com");
  await q(`update email_messages set test = true where id = $1`, [t.id]);
  await q(`select email_unsubscribe($1)`, [t.id]);
  assert.equal((await q(`select 1 from suppressions where workspace_id = $1 and email_clean = 'ben@example.com'`, [s.ws])).length, 0);
  assert.equal((await q(`select email_unsubscribe($1) r`, [randomUUID()]))[0].r, false);
});

test("two-factor: a workspace that asks for it is closed to a sign-in without it", async () => {
  const s = await setup();
  const user = randomUUID();
  await q(`insert into auth.users (id, email) values ($1, $2)`, [user, `${user}@x.co`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'owner')`, [s.ws, user]);
  const c = await pool.connect();
  const member = async (aal: string) => {
    await c.query(`select set_config('request.jwt.claim.sub', $1, false), set_config('request.jwt.claims', $2, false)`, [user, JSON.stringify({ sub: user, role: "authenticated", aal })]);
    return (await c.query(`select is_member($1) r`, [s.ws])).rows[0].r as boolean;
  };
  try {
    assert.equal(await member("aal1"), true);
    await q(`update workspaces set require_mfa = true where id = $1`, [s.ws]);
    assert.deepEqual([await member("aal1"), await member("aal2")], [false, true]);
    await q(`update workspaces set require_mfa = false where id = $1`, [s.ws]);
    await q(`insert into auth.mfa_factors (user_id, status) values ($1, 'verified')`, [user]);
    assert.deepEqual([await member("aal1"), await member("aal2")], [false, true], "someone who has it must use it");
  } finally {
    c.release(true);
  }
});
