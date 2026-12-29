// Files for AI agents: /llms.txt and the MCP server card. They prove: every address is on the public address the request
// came in on, the card's tools are exactly the MCP server's own (so a new tool can't be left out), and sign-in points
// at the OAuth metadata.
import { test } from "node:test";
import assert from "node:assert/strict";
import { llmsTxt, serverCard } from "../src/lib/agentFiles";
import { TOOLS } from "../src/lib/api/mcpTools";
import { publicOrigin } from "../src/lib/publicUrl";

const ORIGIN = "https://agentsendly.com";


test("llms.txt says what AgentSendly is, where the docs, API and MCP server are, and how to sign in", () => {
  const t = llmsTxt(ORIGIN);
  assert.match(t, /^# AgentSendly\n\n> /);
  assert.match(t, /https:\/\/agentsendly\.com\/docs/);
  assert.match(t, /REST API base: https:\/\/agentsendly\.com\/api\/v1\n/);
  assert.match(t, /MCP server \(Streamable HTTP\): https:\/\/agentsendly\.com\/api\/mcp\n/);
  assert.match(t, /Authorization: Bearer as_/);
  assert.match(t, /https:\/\/agentsendly\.com\/\.well-known\/oauth-authorization-server/);
  for (const tool of TOOLS) assert.ok(t.includes(`- ${tool.name}: ${tool.title}`), tool.name);
  assert.doesNotMatch(t, /[\u{1F300}-\u{1FAFF}]/u);
});

test("the server card lists exactly the MCP server's tools, with streamable HTTP and OAuth sign-in", () => {
  const c = serverCard(ORIGIN);
  assert.equal(c.name, "agentsendly");
  assert.equal(c.endpoint, `${ORIGIN}/api/mcp`);
  assert.deepEqual(c.transport, { type: "streamable-http", url: `${ORIGIN}/api/mcp` });
  assert.equal(c.authentication.required, true);
  assert.equal(c.authentication.oauth2.authorizationServerMetadata, `${ORIGIN}/.well-known/oauth-authorization-server`);
  assert.equal(c.authentication.oauth2.protectedResourceMetadata, `${ORIGIN}/.well-known/oauth-protected-resource`);
  assert.deepEqual(c.authentication.oauth2.scopes, ["mcp"]);
  assert.deepEqual(c.tools.map((t) => t.name), TOOLS.map((t) => t.name));
  for (const [i, t] of c.tools.entries()) assert.equal(t.name, TOOLS[i].name);
  for (const name of ["send_email", "list_emails"]) assert.ok(c.tools.some((t) => t.name === name), name);
  // JSON all the way through.
  assert.deepEqual(JSON.parse(JSON.stringify(c)), c);
});

test("addresses follow the public address, never the server's bind-all one", () => {
  const h = (o: Record<string, string>) => ({ get: (k: string) => o[k] ?? null });
  assert.equal(serverCard(publicOrigin(h({ host: "[::]:3000" }), {})).endpoint, "http://localhost:3000/api/mcp");
  assert.equal(serverCard(publicOrigin(h({ "x-forwarded-host": "app.example.com", "x-forwarded-proto": "https" }), {})).endpoint, "https://app.example.com/api/mcp");
  assert.match(llmsTxt(publicOrigin(h({}), { APP_URL: "https://agentsendly.com/" })), /https:\/\/agentsendly\.com\/api\/v1\n/);
});
