// What agents can do over the API besides sending. They prove: a design from html or blocks is cleaned before it's kept,
// and what was left out is said; keys and apps made before keep exactly the access they had; every tool reaches a route;
// nothing that deletes a design, a domain or a webhook, or sends a campaign, is a tool; and a page's end is exact.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { APP_SCOPES, appScopes, savedAccess } from "../src/lib/api/accessLevels";
import { callOf, TOOLS } from "../src/lib/api/mcpTools";
import { pageCursor, readPageCursor } from "../src/mail/lib/api/cursor";
import { API_ROUTES } from "../src/mail/lib/api/spec";
import { isScope, SCOPES } from "../src/mail/lib/apiScopes";
import { domainView } from "../src/mail/lib/email/domainApi";
import { parseEmail } from "../src/mail/lib/emails/designInput";
import { roleOf } from "../src/mail/lib/webhooks/manage";

const read = (p: string) => readFileSync(join(import.meta.dirname, "..", p), "utf8");
const ok = (r: ReturnType<typeof parseEmail>) => ("errors" in r ? assert.fail(JSON.stringify(r.errors)) : r);
const fields = (r: ReturnType<typeof parseEmail>) => ("errors" in r ? r.errors.map((e) => e.field) : []);

test("html becomes blocks, cleaned, with its title as the subject", () => {
  const html = `<html><head><title>Your order</title></head><body><h1>Thanks, {{name | "there"}}</h1><p onclick="x()">Order {{order}} <a href="javascript:alert(1)">bad</a></p><script>alert(1)</script><img src="http://x.co/a.png"><a href="https://acme.com/o" style="background-color:#000000">See it</a></body></html>`;
  const r = ok(parseEmail({ name: "Receipt", html }, true));
  const blocks = r.values.doc!.sections.flatMap((s) => s.columns.flatMap((c) => c.blocks));
  const all = JSON.stringify(r.values.doc);
  assert.equal(r.values.subject, "Your order");
  assert.deepEqual(blocks.map((b) => b.type), ["heading", "text", "button", "footer"]);
  assert.ok(all.includes("{{order}}"));
  assert.doesNotMatch(all, /script|onclick|javascript:/);
  assert.deepEqual(r.notes, ["An image without an https URL was excluded."]);
});

test("blocks work without IDs or columns, and a block we don't know is left out and counted", () => {
  const r = ok(parseEmail({ name: "Hi", preheader: "Soon", design: { sections: [{ blocks: [{ type: "heading", text: "Hi" }, { type: "iframe", src: "x" }, { type: "html", html: "<b>ok</b><script>1</script>" }] }] } }, true));
  const blocks = r.values.doc!.sections[0]!.columns[0]!.blocks;
  assert.deepEqual(blocks.map((b) => b.type), ["heading", "html"]);
  assert.doesNotMatch(JSON.stringify(blocks), /script/);
  assert.equal(r.values.doc!.settings.preheader, "Soon");
  assert.match(r.notes[0]!, /^1 block was left out/);
});

test("a wrong body names each field, and a change can't move an ID", () => {
  assert.deepEqual(fields(parseEmail({}, true)), ["name"]);
  assert.deepEqual(fields(parseEmail({}, false)), ["body"]);
  assert.deepEqual(fields(parseEmail([], true)), ["body"]);
  assert.deepEqual(fields(parseEmail({ id: "new-id" }, false)), ["id"]);
  assert.deepEqual(fields(parseEmail({ name: "A", id: "Bad ID" }, true)), ["id"]);
  assert.deepEqual(fields(parseEmail({ name: "A", html: "<p>x</p>", design: {} }, true)), ["design"]);
  assert.deepEqual(fields(parseEmail({ name: "A", html: "<script>1</script>" }, true)), ["html"]);
  assert.deepEqual(fields(parseEmail({ name: "A", design: { sections: [] } }, true)), ["design"]);
  assert.deepEqual(fields(parseEmail({ name: "A", html: "x".repeat(500_001) }, true)), ["html"]);
  assert.deepEqual(fields(parseEmail({ name: "A", marketing: true }, true)), ["marketing"]);
  assert.deepEqual(ok(parseEmail({ from: null, subject: " Hi\r\nthere " }, false)).values, { from_email: null, subject: "Hi there" });
});

test("apps connected before keep the access they had, and only an owner or admin's app adds domains", () => {
  const before = { read: ["emails:read", "contacts:read", "blocked:read", "webhooks:read"], full: ["emails:read", "emails:send", "contacts:read", "contacts:write", "blocked:read", "blocked:write", "webhooks:read"] };
  assert.deepEqual(APP_SCOPES.read, before.read);
  assert.deepEqual(APP_SCOPES.full, before.full);
  assert.equal(savedAccess("anything"), "read");
  assert.ok(appScopes("setup", "admin").includes("domains:write") && appScopes("setup", "owner").includes("domains:write"));
  assert.ok(!appScopes("setup", "member").includes("domains:write") && appScopes("setup", "member").includes("emails:write"));
  assert.ok(!APP_SCOPES.setup.includes("webhooks:write"), "webhooks are set up with a key");
});

test("the database knows every scope, and every route asks for one that exists", () => {
  const sql = /function mail\.api_scopes\(\)[\s\S]*?array\[([\s\S]*?)\]/.exec(read("supabase/migrations/011_agent_api.sql"))![1]!;
  assert.deepEqual([...sql.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort(), [...SCOPES].sort());
  for (const r of API_ROUTES) assert.ok(r.scope === null || isScope(r.scope), `${r.method} ${r.path}`);
});

test("every tool has its route in the MCP server, with the path the spec gives it", () => {
  const src = read("src/app/api/mcp/route.ts");
  for (const t of TOOLS) {
    assert.ok(src.includes(`"${t.route.path}":`), t.name);
    assert.equal(callOf(t, Object.fromEntries((t.inputSchema.required as string[]).map((k) => [k, "x"]))).pattern, t.route.path);
  }
  const check = callOf(TOOLS.find((t) => t.name === "check_domain")!, { id: "acme.com" });
  assert.deepEqual([check.method, check.path, check.id], ["POST", "/api/v1/domains/acme.com/check", "acme.com"]);
  const off = callOf(TOOLS.find((t) => t.name === "remove_from_list")!, { id: "l1", email: "a+b@x.com" });
  assert.deepEqual([off.path, off.query], ["/api/v1/lists/l1/contacts", "email=a%2Bb%40x.com"]);
});

test("what can't be undone stays out of the tools", () => {
  const gone = TOOLS.filter((t) => t.route.method === "DELETE").map((t) => t.name);
  assert.deepEqual(gone, ["cancel_send", "delete_contact", "remove_from_list", "unblock_address"]);
  assert.ok(!API_ROUTES.some((r) => /campaign/.test(r.path)));
  assert.ok(!API_ROUTES.some((r) => r.method === "DELETE" && /domains|emails\/\{id\}$/.test(r.path)));
});

test("lists of text are text for an AI, and lists of things are objects", () => {
  const items = (tool: string, field: string) => ((TOOLS.find((t) => t.name === tool)!.inputSchema as { properties: Record<string, { items: { type: string } }> }).properties[field]!.items.type);
  assert.deepEqual([items("create_webhook", "events"), items("update_webhook", "events"), items("block_addresses", "emails"), items("send_email", "cc")], ["string", "string", "string", "string"]);
  assert.deepEqual([items("send_emails", "emails"), items("add_contacts", "contacts"), items("send_email", "tags")], ["object", "object", "object"]);
});

test("a cursor keeps the time to the microsecond, and a made-up one is refused", () => {
  const end = { created_at: "2026-12-15T10:00:00.123456+00:00", id: "6f1c2a4e-0b7d-4a31-9d55-1d2c7f0a9e10" };
  assert.deepEqual(readPageCursor(pageCursor(end)), end);
  for (const bad of ["x", "2026-12-15", pageCursor({ ...end, id: "1" }), pageCursor({ ...end, created_at: "now(),x" })]) assert.equal(readPageCursor(bad), null);
});

test("a domain's records read the way a DNS provider asks for them, without the mail service's own words", () => {
  const d = domainView({ id: "1", domain: "acme.com", ready: false, checked_at: null, created_at: "2026-12-15T10:00:00Z", error: "AccessDenied: arn:aws:ses", records: [{ key: "mx", type: "MX", name: "send.acme.com", value: "10 feedback.example.com", status: "waiting" }] });
  assert.deepEqual(d.records, [{ type: "MX", name: "send.acme.com", value: "feedback.example.com", priority: 10, status: "waiting" }]);
  assert.doesNotMatch(d.error!, /arn|AccessDenied/);
});

test("admins set up webhooks as owners do; members only look", async () => {
  const as = async (role: string) => (await roleOf((async () => ({ data: role, error: null })) as never, { ws: crypto.randomUUID(), user: crypto.randomUUID() })).role;
  assert.deepEqual([await as("owner"), await as("admin"), await as("member")], ["owner", "owner", "member"]);
});
