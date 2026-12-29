// The MCP tools stand for REST routes. They prove: each tool's route is in the spec; what an AI fills in lands in the
// path, the query and the body where the route reads it; and a call with too narrow a sign-in isn't even listed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { handleMcp } from "../src/lib/api/mcp";
import { callOf, TOOLS, type Call } from "../src/lib/api/mcpTools";
import { API_ROUTES, routeKey } from "../src/mail/lib/api/spec";

const tool = (name: string) => TOOLS.find((t) => t.name === name)!;

test("every tool is one route of the API, and takes its required fields", () => {
  const routes = new Set(API_ROUTES.map(routeKey));
  assert.equal(new Set(TOOLS.map((t) => t.name)).size, TOOLS.length);
  for (const t of TOOLS) {
    assert.ok(routes.has(routeKey(t.route)), t.name);
    const need = [...(t.route.params ?? []), ...(t.route.body ?? [])].filter((f) => f.required).map((f) => f.name);
    const shown = (t.inputSchema as { properties: Record<string, unknown> }).properties;
    for (const n of need) assert.ok(n in shown, `${t.name} doesn't take ${n}`);
  }
});

test("a tool's fields land where its route reads them", () => {
  const send = callOf(tool("send_email"), { email: "receipt", to: "ana@example.com", data: { order: "1" }, idempotency_key: "k" });
  assert.equal(`${send.method} ${send.path}`, "POST /api/v1/emails/send");
  assert.deepEqual(send.body, { email: "receipt", to: "ana@example.com", data: { order: "1" }, idempotency_key: "k" });
  const got = callOf(tool("get_send"), { id: "a/../b" });
  assert.equal(got.path, `/api/v1/emails/sends/${encodeURIComponent("a/../b")}`, "an ID can't leave its place in the path");
  const un = callOf(tool("unblock_address"), { email: "a+b@example.com" });
  assert.deepEqual([un.path, un.query], ["/api/v1/suppressions", "email=a%2Bb%40example.com"]);
  assert.throws(() => callOf(tool("list_emails"), { extra: 1 }), /doesn.t take extra/);
});

test("a sign-in that may only read sees no tool that sends, and a route's refusal is a tool error", async () => {
  const run = async (_: Call) => ({ status: 403, body: { error: { code: "domain_not_verified" } } });
  const list = (await handleMcp({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { run, scopes: ["emails:read"] })) as { result: { tools: { name: string }[] } };
  const names = list.result.tools.map((t) => t.name);
  assert.ok(names.includes("list_sends") && !names.includes("send_email"));
  const r = (await handleMcp({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "send_email", arguments: {} } }, { run, scopes: null })) as { result: { isError: boolean; content: { text: string }[] } };
  assert.equal(r.result.isError, true);
  assert.match(r.result.content[0].text, /domain_not_verified/);
});
