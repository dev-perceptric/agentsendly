// The API's setup routes and the MCP server from the request to a real database, with a small stand-in for Supabase's
// REST server in between. They prove: an agent can design, preview, list and set up through MCP with the same answers as
// REST; a key made before gets a 403 from every new action; a test key changes nobody and nothing; each key has its own
// limit; and webhook history answers.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import pg from "pg";
import { makeKey } from "../../src/mail/lib/apiKeys.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const pool = new pg.Pool({ connectionString: url, max: 4 });
const q = async (sql: string, p: unknown[] = []) => (await pool.query(sql, p)).rows;

// Supabase's REST server, as much of it as these routes use: functions by name, and tables with plain filters.
const ROWS = new Set(["api_key_check"]);
const arg = (v: unknown) => (v !== null && typeof v === "object" && !(Array.isArray(v) && v.every((x) => typeof x !== "object")) ? JSON.stringify(v) : v);
async function rest(req: IncomingMessage, body: string): Promise<{ status: number; json: unknown }> {
  const u = new URL(req.url!, "http://db");
  const schema = (req.headers["content-profile"] ?? req.headers["accept-profile"] ?? "public") as string;
  const name = u.pathname.replace("/rest/v1/", "");
  if (name.startsWith("rpc/")) {
    const args = Object.entries(JSON.parse(body || "{}") as Record<string, unknown>);
    const fn = name.slice(4);
    const rows = await q(`select to_json(t) v from ${schema}.${fn}(${args.map(([k], i) => `${k} => $${i + 1}`).join(", ")}) t`, args.map(([, v]) => arg(v)));
    return { status: 200, json: ROWS.has(fn) ? rows.map((r) => r.v) : (rows[0]?.v ?? null) };
  }
  const where: string[] = [];
  const vals: unknown[] = [];
  const col = (c: string) => (c === "list_members.list_id" ? "(select list_id from mail.list_members m where m.contact_id = t.id and m.list_id::text = $LIST)" : `t.${c}`);
  for (const [k, raw] of u.searchParams) {
    if (["select", "order", "limit", "offset", "columns"].includes(k)) continue;
    const m = /^(not\.)?(eq|neq|gt|gte|in|is|cs)\.(.*)$/s.exec(raw)!;
    if (m[2] === "is") {
      where.push(`t.${k} is ${m[1] ? "not " : ""}null`);
      continue;
    }
    vals.push(m[2] === "in" ? m[3]!.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, "")) : m[3]);
    if (m[2] === "in") where.push(`t.${k}::text = any ($${vals.length})`);
    else if (m[2] === "cs") where.push(`t.${k} @> $${vals.length}::jsonb`);
    else where.push(`${col(k).replace("$LIST", `$${vals.length}`)}::text ${{ eq: "=", neq: "<>", gt: ">", gte: ">=" }[m[2]!]} $${vals.length}`);
  }
  const from = `${schema}.${name} t where ${where.join(" and ") || "true"}`;
  const rows = req.method === "DELETE" ? await q(`delete from ${from} returning to_json(t) v`, vals) : await q(`select to_json(t) v from ${from} limit ${u.searchParams.get("limit") ?? 1000}`, vals);
  const count = /list_members\(count\)/.test(u.searchParams.get("select") ?? "");
  for (const r of rows) if (count) r.v.list_members = await q(`select count(*)::int count from mail.list_members where list_id = $1`, [r.v.id]);
  if (name === "email_messages") for (const r of rows) r.v.emails = (await q(`select slug, kind, subject from mail.emails where id = $1`, [r.v.email_id]))[0];
  const list = rows.map((r) => r.v);
  return { status: 200, json: /vnd.pgrst.object/.test(req.headers.accept ?? "") ? (list[0] ?? null) : list };
}
const server = createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d)).on("end", () => {
    rest(req, body).then(
      ({ status, json }) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(json)),
      (e: { code?: string; message: string }) => res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ code: e.code ?? "XX000", message: e.message, details: null, hint: null })),
    );
  });
});
after(async () => {
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  await pool.end();
});

type Ctx = { params: Promise<{ id: string }> };
type Handler = (r: Request, c: Ctx) => Promise<Response>;
type Mod = Partial<Record<string, unknown>>;
const mods: Record<string, Mod> = {};
before(async () => {
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  Object.assign(process.env, { NEXT_PUBLIC_SUPABASE_URL: at, NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", SUPABASE_URL: at, SUPABASE_SECRET_KEY: "secret", SUPABASE_SERVICE_ROLE_KEY: "secret", APP_URL: "https://app.test", SECRETS_KEY: "k".repeat(40), TOKEN_KEY: "k".repeat(44) });
  for (const p of ["v1/emails", "v1/emails/[id]", "v1/emails/[id]/preview", "v1/emails/sends", "v1/contacts", "v1/lists", "v1/lists/[id]/contacts", "v1/domains", "v1/domains/[id]", "v1/domains/[id]/check", "v1/senders", "v1/suppressions", "v1/webhook-events", "v1/me", "mcp"])
    mods[p] = (await import(`../../src/app/api/${p}/route.ts`)) as Mod;
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ans = { status: number; body: Record<string, any> };
async function call(key: string, method: string, mod: string, o: { id?: string; query?: string; body?: unknown } = {}): Promise<Ans> {
  const r = await (mods[mod]![method] as Handler)(new Request(`https://app.test/api/${mod}${o.query ? `?${o.query}` : ""}`, { method, headers: { authorization: `Bearer ${key}` }, ...(o.body === undefined ? {} : { body: JSON.stringify(o.body) }) }), { params: Promise.resolve({ id: o.id ?? "" }) });
  return { status: r.status, body: await r.json() };
}
async function tool(key: string, name: string, args: object = {}): Promise<Ans["body"]> {
  const r = await call(key, "POST", "mcp", { body: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } } });
  const out = r.body.result as { isError: boolean; content: { text: string }[] };
  return { failed: out.isError, ...(JSON.parse(out.content[0]!.text) as object) };
}
async function setup() {
  const ws = randomUUID();
  const dom = `r${ws.slice(0, 8)}.acme.com`;
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '50k')`, [ws]);
  await q(`insert into mail.sending_domains (workspace_id, domain, mail_from, tracking_host, status, tx_ready) values ($1, $2, $3, $4, 'verified', true)`, [ws, dom, `send.${dom}`, `t.${dom}`]);
  const key = async (o: { scopes?: string[]; test?: boolean } = {}) => {
    const k = makeKey({ test: o.test });
    await q(`insert into mail.api_keys (workspace_id, name, prefix, key_hash, scopes, test) values ($1, 'K', $2, $3, $4, $5)`, [ws, k.prefix, k.hash, o.scopes ?? null, !!o.test]);
    return k.key;
  };
  return { ws, dom, key };
}
const count = async (table: string, ws: string) => (await q(`select count(*)::int n from mail.${table} where workspace_id = $1`, [ws]))[0].n as number;

test("an agent designs an email, sees how it comes out and changes it", async () => {
  const s = await setup();
  const k = await s.key();
  const made = await tool(k, "create_email", { name: "Order receipt", subject: "Order {{order}}", html: `<h1>Thanks, {{name | "there"}}</h1><p>Order {{order}} for {{who}}</p><script>alert(1)</script>` });
  assert.deepEqual([made.failed, made.id, made.data, made.test], [false, "order-receipt", ["order", "who"], false]);
  const shown = await tool(k, "preview_email", { id: "order-receipt", data: { order: "<1042>" } });
  assert.equal(shown.subject, "Order <1042>");
  assert.match(shown.html, /Thanks, there/);
  assert.match(shown.html, /Order &lt;1042&gt; for \{\{who\}\}/);
  assert.match(shown.text, /Order <1042> for \{\{who\}\}/);
  assert.doesNotMatch(shown.html, /alert|unsubscribe_url/);
  assert.deepEqual(shown.missing_data, ["who"]);

  const got = await tool(k, "get_email", { id: "order-receipt" });
  got.design.sections[0].columns[0].blocks[0].text = "Hello";
  const changed = await tool(k, "update_email", { id: "order-receipt", design: got.design, from: `hi@${s.dom}` });
  assert.deepEqual([changed.failed, changed.design.sections[0].columns[0].blocks[0].text, changed.from], [false, "Hello", `hi@${s.dom}`]);
  assert.equal(await count("email_versions", s.ws), 1);
  const wrong = await tool(k, "update_email", { id: "order-receipt", from: "hi@elsewhere.com" });
  assert.ok(wrong.failed && /in Domains first/.test(wrong.error.message));
  assert.equal((await call(k, "GET", "v1/emails/[id]", { id: "nope" })).status, 404);
  assert.equal((await call(k, "PATCH", "v1/emails/[id]", { id: "order-receipt", body: { html: 1 } })).body.error.code, "invalid_fields");
});

test("an agent adds a domain, makes a list and takes someone off it, and reads who it is", async () => {
  const s = await setup();
  const k = await s.key();
  const name = `n${s.ws.slice(0, 8)}.example.com`;
  const added = await tool(k, "add_domain", { domain: `https://${name}/` });
  assert.deepEqual([added.failed, added.domain, added.ready, added.records], [false, name, false, []]);
  await q(`update mail.sending_domains set records = '[{"key":"mx","type":"MX","name":"send.x","value":"10 mx.host.com","status":"waiting"}]' where domain = $1`, [name]);
  assert.deepEqual((await tool(k, "get_domain", { id: name })).records, [{ type: "MX", name: "send.x", value: "mx.host.com", priority: 10, status: "waiting" }]);
  assert.equal((await tool(k, "check_domain", { id: name })).checking, true);
  assert.equal((await tool(k, "list_domains")).data.length, 2);
  assert.deepEqual((await tool(k, "list_senders")).domains, [s.dom]);

  const list = await tool(k, "create_list", { name: "VIP" });
  assert.ok(list.id && !list.failed);
  assert.ok((await tool(k, "create_list", { name: "vip" })).failed);
  await tool(k, "add_contacts", { contacts: [{ email: "ana@example.com" }], list: list.id });
  assert.equal((await tool(k, "list_lists")).data[0].contacts, 1);
  assert.equal((await tool(k, "remove_from_list", { id: list.id, email: "Ana@example.com" })).removed, true);
  assert.equal((await tool(k, "remove_from_list", { id: list.id, email: "ana@example.com" })).error.code, "not_found");
  assert.equal(await count("contacts", s.ws), 1, "they stay in the audience");
  const me = await tool(k, "get_workspace");
  assert.deepEqual([me.workspace.id, me.key.scopes], [s.ws, null]);
});

test("a key made before this, with every scope there was, gets a 403 from each new action", async () => {
  const s = await setup();
  const k = await s.key({ scopes: ["emails:send", "emails:read", "contacts:read", "contacts:write", "blocked:read", "blocked:write", "webhooks:read", "webhooks:write"] });
  const tries: [string, string, object?][] = [["POST", "v1/emails", { body: { name: "A" } }], ["PATCH", "v1/emails/[id]", { id: "a", body: { name: "B" } }], ["POST", "v1/lists", { body: { name: "L" } }], ["DELETE", "v1/lists/[id]/contacts", { id: "a", query: "email=a@b.co" }], ["GET", "v1/domains"], ["POST", "v1/domains", { body: { domain: "a.co" } }], ["GET", "v1/domains/[id]", { id: "a" }], ["POST", "v1/domains/[id]/check", { id: "a" }], ["GET", "v1/senders"]];
  for (const [m, p, o] of tries) assert.deepEqual([(await call(k, m, p, o)).status], [403], `${m} ${p}`);
  const r = await call(k, "POST", "mcp", { body: { jsonrpc: "2.0", id: 1, method: "tools/list" } });
  const names = (r.body.result.tools as { name: string }[]).map((t) => t.name);
  assert.ok(names.includes("preview_email") && names.includes("create_webhook") && !names.some((n) => ["create_email", "update_email", "add_domain", "list_domains", "create_list"].includes(n)));
});

test("a test key answers like the real one and changes nothing", async () => {
  const s = await setup();
  const real = await s.key();
  const t = await s.key({ test: true });
  const list = (await call(real, "POST", "v1/lists", { body: { name: "VIP" } })).body.id as string;
  await call(real, "POST", "v1/contacts", { body: { contacts: [{ email: "ana@example.com" }], list } });
  await call(real, "POST", "v1/emails", { body: { name: "Hi", html: "<p>One</p>" } });
  await call(real, "POST", "v1/suppressions", { body: { emails: ["bad@example.com"] } });
  const all = () => Promise.all(["contacts", "lists", "list_members", "suppressions", "emails", "sending_domains", "jobs"].map((x) => q(`select md5(coalesce(string_agg(to_jsonb(t)::text, '' order by to_jsonb(t)::text), '')) h from mail.${x} t where workspace_id = $1`, [s.ws]).then((r) => r[0].h)));
  const was = await all();
  const tries: [string, string, number, object][] = [
    ["POST", "v1/contacts", 201, { body: { contacts: [{ email: "new@example.com" }, { email: "ana@example.com", first_name: "X" }], list } }],
    ["DELETE", "v1/contacts", 200, { query: "email=ana@example.com" }],
    ["POST", "v1/lists", 201, { body: { name: "New" } }],
    ["DELETE", "v1/lists/[id]/contacts", 200, { id: list, query: "email=ana@example.com" }],
    ["POST", "v1/suppressions", 201, { body: { emails: ["x@example.com"] } }],
    ["DELETE", "v1/suppressions", 200, { query: "email=bad@example.com" }],
    ["POST", "v1/emails", 201, { body: { name: "New", html: "<p>x</p>" } }],
    ["PATCH", "v1/emails/[id]", 200, { id: "hi", body: { html: "<p>Two</p>" } }],
    ["POST", "v1/domains", 201, { body: { domain: "fresh.example.com" } }],
    ["POST", "v1/domains/[id]/check", 202, { id: s.dom }],
  ];
  for (const [m, p, status, o] of tries) {
    const r = await call(t, m, p, o);
    assert.deepEqual([r.status, r.body.test], [status, true], `${m} ${p} ${JSON.stringify(r.body)}`);
  }
  assert.deepEqual(await all(), was);
  assert.equal((await call(t, "DELETE", "v1/contacts", { query: "email=nobody@example.com" })).status, 404, "a wrong address is still an error");
  assert.equal((await call(t, "POST", "v1/contacts", { body: { contacts: [{ email: "a@b.co" }], list: randomUUID() } })).body.error.code, "invalid_fields");
});

test("webhook history answers in pages, and sends can be found by a tag", async () => {
  const s = await setup();
  const k = await s.key();
  const e = (await q(`insert into mail.webhook_endpoints (workspace_id, host, sealed, secret_hint, events) values ($1, 'x.co', 's', 'abcd', array['email.sent']) returning id`, [s.ws]))[0].id;
  await q(`insert into mail.webhook_deliveries (workspace_id, endpoint_id, event, body) select $1, $2, 'email.sent', '{}' from generate_series(1, 3)`, [s.ws, e]);
  const a = await tool(k, "list_webhook_deliveries", { limit: 2 });
  const b = await tool(k, "list_webhook_deliveries", { limit: 2, cursor: a.next_cursor });
  assert.deepEqual([a.data.length, b.data.length, b.next_cursor], [2, 1, null]);
  assert.equal(new Set([...a.data, ...b.data].map((d: { id: string }) => d.id)).size, 3);
  assert.equal((await call(k, "GET", "v1/webhook-events", { query: "cursor=nope" })).body.error.code, "invalid_cursor");

  assert.equal((await call(k, "GET", "v1/emails/sends", { query: "tag=billing" })).status, 400);
  const email = (await q(`insert into mail.emails (workspace_id, name, kind, subject, html, text, slug) values ($1, 'E', 'transactional', 'S', '', '', 'e') returning id`, [s.ws]))[0].id;
  for (const v of ["billing", "growth"]) await q(`insert into mail.email_messages (workspace_id, email_id, to_email, dedupe, tx, tx_extra) values ($1, $2, 'a@b.co', $3, true, $4)`, [s.ws, email, randomUUID(), { tags: [{ name: "app", value: "web" }, { name: "team", value: v }] }]);
  const found = await tool(k, "list_sends", { tag: "team:billing" });
  assert.deepEqual(found.data.map((d: { tags: object[] }) => d.tags[1]), [{ name: "team", value: "billing" }]);
  assert.equal((await tool(k, "list_sends")).data.length, 2);
});

test("each key has its own limit, and the routes for people share one", async () => {
  const s = await setup();
  const [a, b] = [await s.key(), await s.key()];
  for (let i = 0; i < 120; i++) assert.equal((await call(a, "GET", "v1/me")).status, 200);
  const r = await call(a, "GET", "v1/me");
  assert.deepEqual([r.status, r.body.error.code], [429, "rate_limited"]);
  assert.equal((await call(b, "GET", "v1/me")).status, 200);
  assert.equal((await call(a, "GET", "v1/lists")).status, 200);
});
