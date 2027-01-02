// The MCP server: JSON-RPC over plain HTTP POST (MCP's Streamable HTTP, without sessions or streams). Every request is
// answered on its own, so any server can take it and a restart loses nothing. Pure: `run` makes the REST call a tool
// stands for, so tests drive it with a fake one.
import { MAX_RPC_BATCH } from "../rateLimit.ts";
import { callOf, shownTool, TOOLS, type Call } from "./mcpTools.ts";

export const SERVER = { name: "agentsendly", title: "AgentSendly", version: "1.0.0" };
// Newest first. A client asking for one of these gets it back; any other gets the newest.
export const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

type Json = Record<string, unknown>;
export type Answer = { status: number; body: unknown };
export type McpOptions = {
  run: (c: Call) => Promise<Answer>;
  /** What this connection may do; null is everything. */
  scopes: readonly string[] | null;
  /** Signed in as an app (OAuth), not with a key. */
  oauth?: boolean;
};

export const INSTRUCTIONS =
  "AgentSendly sends email from the workspace's own domain. Call list_emails first and use an email's ID with the data it lists. When none fits, make one with create_email and look at it with preview_email. Call list_senders to see which domains can send. Give every send its own idempotency_key and reuse it when you retry. Ask the person before sending to anyone they didn't name, and before changing an email their app already sends. Campaigns are sent by a person, in the app.";

const err = (code: number, message: string) => ({ code, message });
const reply = (msgId: unknown, body: { result: unknown } | { error: { code: number; message: string } }) => ({ jsonrpc: "2.0", id: msgId, ...body });
const said = (value: unknown, isError: boolean) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }], isError });

async function one(msg: unknown, o: McpOptions): Promise<unknown | null> {
  if (typeof msg !== "object" || msg === null || Array.isArray(msg)) return reply(null, { error: err(-32600, "Invalid request") });
  const m = msg as Json;
  // Answers and notifications from the client (initialized, cancelled) need no reply.
  if (m.id === undefined || m.id === null) return null;
  if (m.jsonrpc !== "2.0" || typeof m.method !== "string") return reply(m.id, { error: err(-32600, "Invalid request") });
  const params = (typeof m.params === "object" && m.params !== null ? m.params : {}) as Json;
  switch (m.method) {
    case "initialize": {
      const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return reply(m.id, { result: { protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS } });
    }
    case "ping":
      return reply(m.id, { result: {} });
    case "tools/list": {
      const mine = TOOLS.filter((t) => !o.scopes || !t.route.scope || o.scopes.includes(t.route.scope)).map(shownTool);
      // Apps that sign in read each tool's sign-in: ChatGPT looks for securitySchemes on every tool.
      return reply(m.id, { result: { tools: o.oauth ? mine.map((t) => ({ ...t, securitySchemes: [{ type: "oauth2", scopes: ["mcp"] }] })) : mine } });
    }
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return reply(m.id, { error: err(-32602, `Unknown tool ${String(params.name)}`) });
      const args = (typeof params.arguments === "object" && params.arguments !== null && !Array.isArray(params.arguments) ? params.arguments : {}) as Json;
      try {
        // The route checks the scope, the plan and the fields: the same answer a REST call gets.
        const a = await o.run(callOf(tool, args));
        return reply(m.id, { result: said(a.body, a.status >= 400) });
      } catch (e) {
        return reply(m.id, { result: said(e instanceof Error ? e.message : String(e), true) });
      }
    }
    case "resources/list":
      return reply(m.id, { result: { resources: [] } });
    case "prompts/list":
      return reply(m.id, { result: { prompts: [] } });
    default:
      return reply(m.id, { error: err(-32601, `Method not found: ${m.method}`) });
  }
}

/** How many messages a POST body carries, each counted against the rate limit (a batch over the cap counts 1: it is
 *  refused without running anything). */
export const rpcCount = (body: unknown) => (Array.isArray(body) && body.length <= MAX_RPC_BATCH ? Math.max(1, body.length) : 1);

/** One POST body: a message or a batch. null means "accepted, nothing to send back" (HTTP 202). */
export async function handleMcp(body: unknown, o: McpOptions): Promise<unknown | null> {
  if (!Array.isArray(body)) return one(body, o);
  if (!body.length) return reply(null, { error: err(-32600, "Invalid request") });
  if (body.length > MAX_RPC_BATCH) return reply(null, { error: err(-32600, `Send up to ${MAX_RPC_BATCH} messages in a batch`) });
  const out = [];
  for (const m of body) {
    const r = await one(m, o);
    if (r) out.push(r);
  }
  return out.length ? out : null;
}

export const parseError = () => reply(null, { error: err(-32700, "Parse error") });
