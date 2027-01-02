// The MCP tools. Each one is a REST route: its fields and scope come from the API's own description (spec.ts), so the two
// can't drift apart. Pure.
import { API_ROUTES, routeKey, type ApiRoute, type ApiType } from "../../mail/lib/api/spec.ts";

type Json = Record<string, unknown>;
export type Tool = { name: string; title: string; description: string; inputSchema: Json; annotations: Json };
export type ToolDef = Tool & { route: ApiRoute };

const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const SEND = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true };
const CHANGE = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const UNDO = { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false };

const LIST: { name: string; title: string; route: string; description: string; annotations: Json }[] = [
  { name: "list_emails", title: "List emails", route: "GET /api/v1/emails", description: "The emails designed in this workspace, each with the ID send_email takes and the data it needs. Call this before sending.", annotations: READ },
  {
    name: "send_email",
    title: "Send an email",
    route: "POST /api/v1/emails/send",
    description: "Send one email to one person now, or later with scheduled_at. Use a designed email's ID with its data, or send your own html and subject. Pass an idempotency_key for each thing you send, so a retry never sends it twice.",
    annotations: SEND,
  },
  { name: "send_emails", title: "Send several emails", route: "POST /api/v1/emails/send-batch", description: "Up to 100 sends in one call, each with the fields send_email takes. One result per send, in order.", annotations: SEND },
  { name: "list_sends", title: "List sends", route: "GET /api/v1/emails/sends", description: "What was sent, newest first, and whether each one was delivered, opened, clicked or bounced. Covers the app's own sends; pass type for campaigns, automations or all of them.", annotations: READ },
  { name: "get_send", title: "Get a send", route: "GET /api/v1/emails/sends/{id}", description: "One send: its status, its data and every event so far. For a campaign's or an automation's send, pass type: all.", annotations: READ },
  { name: "cancel_send", title: "Cancel a send", route: "DELETE /api/v1/emails/sends/{id}", description: "Stop a send that hasn't gone yet, like a scheduled one.", annotations: UNDO },
  { name: "list_contacts", title: "List contacts", route: "GET /api/v1/contacts", description: "The people in the audience, with their fields and whether they're subscribed. Pass a list's ID for the people on it, or an email to look one up.", annotations: READ },
  { name: "add_contacts", title: "Add contacts", route: "POST /api/v1/contacts", description: "Add people, or update the ones already there by email address. A blank value never clears one. Only add people who asked to hear from this company; bought lists aren't allowed.", annotations: CHANGE },
  { name: "delete_contact", title: "Delete a contact", route: "DELETE /api/v1/contacts", description: "Remove one person from the audience. If they unsubscribed, that is kept.", annotations: UNDO },
  { name: "list_lists", title: "List contact lists", route: "GET /api/v1/lists", description: "The contact lists and how many people are on each.", annotations: READ },
  { name: "send_event", title: "Send an event", route: "POST /api/v1/events", description: "Tell AgentSendly that something happened to one person, like trial_started. It starts the automations that wait for that event, which can email them. Only send events for people who agreed to hear from this company.", annotations: SEND },
  { name: "list_blocked", title: "List blocked addresses", route: "GET /api/v1/suppressions", description: "Addresses that get no email, and why: they bounced, marked an email as spam, or were blocked by hand.", annotations: READ },
  { name: "block_addresses", title: "Block addresses", route: "POST /api/v1/suppressions", description: "Stop all email to these addresses.", annotations: CHANGE },
  { name: "unblock_address", title: "Unblock an address", route: "DELETE /api/v1/suppressions", description: "Let an address get email again.", annotations: CHANGE },
  { name: "list_webhooks", title: "List webhooks", route: "GET /api/v1/webhooks", description: "The addresses told when an email is delivered, opened, bounced and so on.", annotations: READ },
  { name: "list_webhook_deliveries", title: "List webhook deliveries", route: "GET /api/v1/webhook-events", description: "What was sent to webhooks in the last 30 days, and how each one answered.", annotations: READ },
  { name: "list_api_requests", title: "List API requests", route: "GET /api/v1/request-logs", description: "API calls from the last 30 days, with their errors. Good for finding out why a send failed.", annotations: READ },
];

const typed = (t: ApiType): Json => (t === "array" ? { type: "array", items: {} } : t === "object" ? { type: "object", additionalProperties: true } : { type: t });
/** Lists whose items are plain text. */
const TEXT_LISTS = new Set(["cc", "bcc", "emails:addresses"]);

function schema(r: ApiRoute): Json {
  const fields = [...(r.params ?? []).filter((p) => p.in !== "header"), ...(r.body ?? [])];
  const text = (name: string) => TEXT_LISTS.has(name) || (name === "emails" && r.path === "/api/v1/suppressions");
  return {
    type: "object",
    properties: Object.fromEntries(fields.map((f) => [f.name, { ...typed(f.type), ...(f.type === "array" ? { items: { type: text(f.name) ? "string" : "object" } } : {}), description: f.description }])),
    required: fields.filter((f) => f.required).map((f) => f.name),
  };
}

export const TOOLS: ToolDef[] = LIST.map(({ route: key, ...t }) => {
  const route = API_ROUTES.find((r) => routeKey(r) === key);
  if (!route) throw new Error(`No API route ${key}`);
  return { ...t, inputSchema: schema(route), route };
});

/** The parts a client sees. */
export const shownTool = ({ name, title, description, inputSchema, annotations }: ToolDef): Tool => ({ name, title, description, inputSchema, annotations });

export type Call = { method: ApiRoute["method"]; path: string; id: string | null; query: string; body: Json | null };

/** A tool call as the REST call it stands for. Throws with words the model can act on. */
export function callOf(t: ToolDef, args: Json): Call {
  const params = t.route.params ?? [];
  const missing = params.find((p) => p.required && (args[p.name] === undefined || args[p.name] === ""));
  if (missing) throw new Error(`Pass ${missing.name}.`);
  const inPath = params.find((p) => p.in === "path");
  const id = inPath ? String(args[inPath.name]) : null;
  const q = new URLSearchParams();
  for (const p of params) if (p.in === "query" && args[p.name] !== undefined && args[p.name] !== null) q.set(p.name, String(args[p.name]));
  // Only the route's own fields go on; anything else would be dropped silently, so say it.
  const known = new Set([...params.map((p) => p.name), ...(t.route.body ?? []).map((f) => f.name)]);
  const extra = Object.keys(args).filter((k) => !known.has(k));
  if (extra.length) throw new Error(`${t.name} doesn't take ${extra.join(", ")}.`);
  const body = t.route.body ? Object.fromEntries((t.route.body ?? []).filter((f) => args[f.name] !== undefined).map((f) => [f.name, args[f.name]])) : null;
  return { method: t.route.method, path: id === null ? t.route.path : t.route.path.replace(`{${inPath!.name}}`, encodeURIComponent(id)), id, query: q.toString(), body };
}
