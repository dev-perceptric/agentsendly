// Contacts, lists and segments on a real database. They prove: one address is one contact however it's typed; an import
// adds and updates without blanking and counts each; bought lists are refused; someone who left the tool a file came from
// stays left; a segment picks who its rule says, and a value is only ever text; another workspace sees and changes
// nothing; a deleted list never widens an audience.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import pg from "pg";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;
const one = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r;
after(() => pool.end());

async function setup() {
  const ws = randomUUID();
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '50k')`, [ws]);
  return ws;
}
const put = (ws: string, rows: object[], source = "signups", list: string | null = null) => one(`select contacts_import($1, $2, $3, $4) r`, [ws, source, list, JSON.stringify(rows)]);
const seg = async (ws: string, conds: object[], match = "all") =>
  (await q(`select email from contacts c where id in (select id from contacts_in($1, $2)) order by email`, [
    ws,
    { segments: [await one(`select segment_save($1, null, $2, $3) r`, [ws, randomUUID(), { match, conds }])] },
  ])).map((x) => x.email.split("@")[0]);

test("one address is one contact, and an import updates without blanking", async () => {
  const ws = await setup();
  assert.deepEqual(await put(ws, [{ email: " Ana@Example.com ", first_name: "Ana", fields: { plan: "pro", "bad key": "x" } }, { email: "ana@example.com", company: "Acme" }, { email: "nope" }, { email: "a,b@example.com" }]), {
    added: 1, updated: 0, invalid: 2, unsubscribed: 0,
  });
  assert.deepEqual(await put(ws, [{ email: "ANA@example.com", first_name: "", last_name: "Ruiz", fields: { city: "Oslo" } }]), { added: 0, updated: 1, invalid: 0, unsubscribed: 0 });
  await put(ws, [{ email: "ana@example.com", first_name: "Ana" }]);
  const [c] = await q(`select email, first_name, last_name, company, fields from contacts where workspace_id = $1`, [ws]);
  assert.deepEqual(c, { email: "ana@example.com", first_name: "Ana", last_name: "Ruiz", company: "Acme", fields: { plan: "pro", city: "Oslo" } });
});

test("bought lists are refused, and people who left elsewhere stay left", async () => {
  const ws = await setup();
  await assert.rejects(put(ws, [{ email: "a@x.com" }], "bought"), /Bought and rented lists/);
  await assert.rejects(put(ws, [{ email: "a@x.com" }], "somewhere"), /where these contacts came from/);
  assert.equal((await put(ws, [{ email: "left@x.com", unsubscribed: true }, { email: "in@x.com", unsubscribed: false }])).unsubscribed, 1);
  assert.deepEqual(await q(`select email_clean, reason from suppressions where workspace_id = $1`, [ws]), [{ email_clean: "left@x.com", reason: "unsubscribed" }]);
  const o = await one(`select audience_overview($1) r`, [ws]);
  assert.deepEqual([o.people, o.subscribed], [2, 1]);
  // Deleted and added again: still left.
  await q(`select contacts_delete($1, array(select id from contacts where workspace_id = $1))`, [ws]);
  await put(ws, [{ email: "left@x.com" }]);
  assert.equal((await one(`select contacts_page($1) r`, [ws])).rows[0].blocked, "unsubscribed");
});

test("each kind of condition picks the right people", async () => {
  const ws = await setup();
  await put(ws, [{ email: "ana@acme.com", first_name: "Ana", fields: { plan: "Pro" } }, { email: "ben@beta.io", company: "Beta" }]);
  await put(ws, [{ email: "cat@acme.com" }], "event");
  const id = async (e: string) => (await q(`select id from contacts where workspace_id = $1 and email = $2`, [ws, e]))[0].id;
  const list = await one(`select list_save($1, null, 'VIP') r`, [ws]);
  assert.equal(await one(`select list_members_set($1, $2, array[$3]::uuid[], true) r`, [ws, list, await id("ben@beta.io")]), 1);
  await q(`update contacts set created_at = now() - interval '40 days' where email = 'cat@acme.com' and workspace_id = $1`, [ws]);
  const email = (await q(`insert into emails (workspace_id, name, kind, subject, html, text, slug) values ($1, 'E', 'transactional', 'S', '', '', 'e') returning id`, [ws]))[0].id;
  const msg = (to: string, open: string | null, bot = false) =>
    q(`insert into email_messages (workspace_id, email_id, to_email, dedupe, status, sent_at, first_open_at, bot_open) values ($1, $2, $3, $4, 'delivered', now(), now() - $5::interval, $6)`, [ws, email, to, randomUUID(), open, bot]);
  await msg("ana@acme.com", "3 days");
  await msg("ben@beta.io", "60 days");
  await msg("cat@acme.com", "1 day", true);

  assert.deepEqual(await seg(ws, [{ kind: "field", key: "email", op: "ends", value: "@ACME.com" }]), ["ana", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "field", key: "plan", op: "is", value: "pro" }]), ["ana"]);
  assert.deepEqual(await seg(ws, [{ kind: "field", key: "plan", op: "is_not", value: "pro" }]), ["ben", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "field", key: "company", op: "empty" }]), ["ana", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "list", op: "in", value: list }]), ["ben"]);
  assert.deepEqual(await seg(ws, [{ kind: "list", op: "not_in", value: list }]), ["ana", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "added", op: "within", days: 30 }]), ["ana", "ben"]);
  assert.deepEqual(await seg(ws, [{ kind: "added", op: "before", days: 30 }]), ["cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "source", op: "is", value: "event" }]), ["cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "opened", op: "did", days: 30 }]), ["ana"], "a mail app loading the picture isn't an open");
  assert.deepEqual(await seg(ws, [{ kind: "opened", op: "did" }]), ["ana", "ben"]);
  assert.deepEqual(await seg(ws, [{ kind: "clicked", op: "did_not" }]), ["ana", "ben", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "source", op: "is", value: "event" }, { kind: "list", op: "in", value: list }], "any"), ["ben", "cat"]);
  assert.deepEqual(await seg(ws, [{ kind: "source", op: "is", value: "event" }, { kind: "list", op: "in", value: list }]), []);
});

test("a value is only text, and anything unknown is refused", async () => {
  const ws = await setup();
  await put(ws, [{ email: "ana@acme.com" }]);
  for (const value of ["' or true --", "\\' or 1=1; drop table mail.contacts; --", "%", "$$", "%L"]) {
    assert.deepEqual(await seg(ws, [{ kind: "field", key: "company", op: "is", value }]), [], value);
    assert.equal((await one(`select contacts_page($1, null, null, $2) r`, [ws, value])).total, 0, value);
  }
  const count = (rule: unknown) => one(`select segment_count($1, $2) r`, [ws, JSON.stringify(rule)]);
  await assert.rejects(count({ match: "all", conds: [{ kind: "field", key: "x' or true", op: "is", value: "1" }] }), /Pick a field/);
  await assert.rejects(count({ match: "all", conds: [{ kind: "nope", op: "is", value: "1" }] }), /isn't valid/);
  await assert.rejects(count({ match: "all", conds: [{ kind: "opened", op: "maybe" }] }), /isn't valid/);
  await assert.rejects(count({ match: "all", conds: [{ kind: "added", op: "within", days: "1 day'; --" }] }), /number of days/);
  await assert.rejects(count({ match: "or true", conds: [{ kind: "opened", op: "did" }] }), /isn't valid/);
  await assert.rejects(count({ match: "all", conds: [] }), /Add a condition/);
  await assert.rejects(count({}), /isn't valid/);
  const other = await setup();
  const theirs = await one(`select list_save($1, null, 'Theirs') r`, [other]);
  await assert.rejects(count({ match: "all", conds: [{ kind: "list", op: "in", value: theirs }] }), /was deleted/);
});

test("an audience adds up its picks, leaves people out, and stops when a list is gone", async () => {
  const ws = await setup();
  const [a, b] = [await one(`select list_save($1, null, 'A') r`, [ws]), await one(`select list_save($1, null, 'B') r`, [ws])];
  await put(ws, [{ email: "ana@x.com" }, { email: "both@x.com" }], "signups", a);
  await put(ws, [{ email: "ben@x.com" }, { email: "both@x.com" }], "signups", b);
  const who = async (aud: object) => (await q(`select email from contacts_in($1, $2) order by email`, [ws, aud])).map((x) => x.email.split("@")[0]);
  assert.deepEqual(await who({ lists: [a, b] }), ["ana", "ben", "both"]);
  assert.deepEqual(await who({ everyone: true, not_lists: [b] }), ["ana"]);
  assert.deepEqual(await who({}), [], "nothing picked is no one");
  assert.deepEqual(await who({ not_lists: [b] }), []);
  await q(`select list_delete($1, $2)`, [ws, b]);
  await assert.rejects(who({ everyone: true, not_lists: [b] }), /was deleted/);
  await one(`select segment_save($1, null, 'Uses A', $2) r`, [ws, { match: "all", conds: [{ kind: "list", op: "in", value: a }] }]);
  await assert.rejects(q(`select list_delete($1, $2)`, [ws, a]), /A segment uses this list/);
});

test("another workspace's people see and change nothing", async () => {
  const ws = await setup();
  const mine = await setup();
  const me = randomUUID();
  await q(`insert into auth.users (id, email) values ($1, $2)`, [me, `${me}@x.co`]);
  await q(`insert into members (workspace_id, user_id, role) values ($1, $2, 'member')`, [mine, me]);
  const list = await one(`select list_save($1, null, 'L') r`, [ws]);
  await put(ws, [{ email: "ana@x.com" }], "signups", list);
  const [{ id }] = await q(`select id from contacts where workspace_id = $1`, [ws]);
  const c = await pool.connect();
  try {
    const as = async (sql: string, p: unknown[] = []) => {
      await c.query("begin");
      try {
        await c.query(`select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)`, [me, JSON.stringify({ sub: me })]);
        await c.query("set local role authenticated");
        return (await c.query(sql, p)).rows;
      } finally {
        await c.query("rollback");
      }
    };
    for (const t of ["contacts", "lists", "list_members", "segments"]) assert.equal((await as(`select * from mail.${t}`)).length, 0, t);
    const calls: [string, unknown[]][] = [
      [`select mail.audience_overview($1)`, [ws]],
      [`select mail.contacts_page($1)`, [ws]],
      [`select mail.contact_activity($1, $2)`, [ws, id]],
      [`select mail.contact_save($1, $2, '{"first_name":"X"}')`, [ws, id]],
      [`select mail.contacts_delete($1, array[$2]::uuid[])`, [ws, id]],
      [`select mail.contacts_import($1, 'manual', null, '[]')`, [ws]],
      [`select mail.list_save($1, $2, 'X')`, [ws, list]],
      [`select mail.list_delete($1, $2)`, [ws, list]],
      [`select mail.list_members_set($1, $2, '{}', true)`, [ws, list]],
      [`select mail.segment_save($1, null, 'X', '{}')`, [ws]],
      [`select mail.segment_delete($1, $2)`, [ws, id]],
      [`select mail.segment_count($1, '{}')`, [ws]],
    ];
    for (const [sql, p] of calls) await assert.rejects(as(sql, p), /Workspace not found/, sql);
    // Through their own workspace, someone else's rows aren't there either.
    await assert.rejects(as(`select mail.contact_activity($1, $2)`, [mine, id]), /Contact not found/);
    await assert.rejects(as(`select mail.contacts_import($1, 'manual', $2, '[]')`, [mine, list]), /List not found/);
    assert.equal((await as(`select mail.contacts_delete($1, array[$2]::uuid[]) r`, [mine, id]))[0].r, 0);
    // The parts that build SQL, and direct writes, aren't theirs to call.
    for (const sql of [`select mail.contacts_in('${mine}', '{"everyone":true}')`, `select mail.segment_sql('${mine}', '{}')`, `insert into mail.contacts (workspace_id, email) values ('${mine}', 'x@x.co')`, `delete from mail.contacts`])
      await assert.rejects(as(sql), /permission denied/, sql);
    // Their own works.
    await as(`select mail.contact_save($1, null, '{"email":"new@x.com"}')`, [mine]);
  } finally {
    c.release();
  }
});

test("pages go on from the last one, and a person's panel has their lists and emails", async () => {
  const ws = await setup();
  await put(ws, Array.from({ length: 7 }, (_, i) => ({ email: `p${i}@x.com` })));
  const seen: string[] = [];
  let before: string | null = null;
  let id: string | null = null;
  for (;;) {
    const p = await one(`select contacts_page($1, null, null, '', $2, $3, 3) r`, [ws, before, id]);
    assert.equal(p.total, 7);
    if (!p.rows.length) break;
    seen.push(...p.rows.map((r: { email: string }) => r.email));
    ({ created_at: before, id } = p.rows.at(-1));
  }
  assert.equal(new Set(seen).size, 7);
  const l = await one(`select list_save($1, null, 'News') r`, [ws]);
  const cid = await one(`select contact_save($1, null, $2) r`, [ws, { email: "ana@x.com", first_name: "Ana", lists: [l] }]);
  await one(`select contact_save($1, $2, '{"first_name":""}') r`, [ws, cid]);
  const a = await one(`select contact_activity($1, $2) r`, [ws, cid]);
  assert.deepEqual([a.lists[0].name, a.contact.first_name, a.emails], ["News", null, []]);
  await assert.rejects(one(`select contact_save($1, $2, '{"email":"p1@x.com"}') r`, [ws, cid]), /Another contact has that address/);
});
