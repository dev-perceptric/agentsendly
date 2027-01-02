// The MCP tools. Each one is a REST route: its fields and scope come from the API's own description (spec.ts), so the two
// can't drift apart. Pure.
import { API_ROUTES, routeKey, type ApiRoute, type ApiType } from "../../mail/lib/api/spec.ts";

type Json = Record<string, unknown>;
export type Tool = { name: string; title: string; description: string; inputSchema: Json; annotations: Json };
export type ToolDef = Tool & { route: ApiRoute };

const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const SEND = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true };
const CHANGE = { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const MAKE = { ...CHANGE, idempotentHint: false };
const UNDO = { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false };

const LIST: { name: string; title: string; route: string; description: string; annotations: Json }[] = [
  { name: "list_emails", title: "List emails", route: "GET /api/v1/emails", description: "The emails designed in this workspace, each with the ID send_email takes and the data it needs. Call this before sending.", annotations: READ },
  { name: "get_email", title: "Get an email", route: "GET /api/v1/emails/{id}", description: "One designed email: its subject, sender, the data it needs and its design as blocks. Read it before you change the design.", annotations: READ },
  { name: "create_email", title: "Create an email", route: "POST /api/v1/emails", description: "Design a new email from html, or from the editor's own blocks. It sends nothing: the answer has the ID that send_email takes. Call preview_email next to see how it comes out.", annotations: MAKE },
  { name: "update_email", title: "Update an email", route: "PATCH /api/v1/emails/{id}", description: "Change an email's name, subject, sender or design. Only the fields you pass change, and a new design replaces the old one, which stays in the email's versions. An app may be sending this email, so its next sends use the change: ask the person first.", annotations: UNDO },
  { name: "preview_email", title: "Preview an email", route: "POST /api/v1/emails/{id}/preview", description: "How an email comes out with your data: its subject, HTML and text, plus the data that is missing and the problems that would stop a send. Sends nothing.", annotations: READ },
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
  { name: "create_list", title: "Create a contact list", route: "POST /api/v1/lists", description: "Make a contact list. Put people on it with add_contacts.", annotations: MAKE },
  { name: "remove_from_list", title: "Take someone off a list", route: "DELETE /api/v1/lists/{id}/contacts", description: "Take one person off a contact list. They stay in the audience, and their other lists don't change.", annotations: UNDO },
  { name: "send_event", title: "Send an event", route: "POST /api/v1/events", description: "Tell AgentSendly that something happened to one person, like trial_started. It starts the automations that wait for that event, which can email them. Only send events for people who agreed to hear from this company.", annotations: SEND },
  { name: "list_senders", title: "List senders", route: "GET /api/v1/senders", description: "Who this workspace can send as: any address on the domains that are ready. The test sender reaches only the workspace's own people.", annotations: READ },
  { name: "list_domains", title: "List sending domains", route: "GET /api/v1/domains", description: "The domains this workspace sends from, whether each is ready, and the DNS records still missing.", annotations: READ },
  { name: "get_domain", title: "Get a sending domain", route: "GET /api/v1/domains/{id}", description: "One domain and its DNS records, each with its status.", annotations: READ },
  { name: "add_domain", title: "Add a sending domain", route: "POST /api/v1/domains", description: "Add a domain the person owns. Its DNS records are ready within about a minute, from get_domain. The person adds them where their domain is managed.", annotations: MAKE },
  { name: "check_domain", title: "Check a sending domain", route: "POST /api/v1/domains/{id}/check", description: "Look up a domain's DNS records again after they were added. Call get_domain a little later for the result. DNS changes can take a few hours.", annotations: CHANGE },
  { name: "list_blocked", title: "List blocked addresses", route: "GET /api/v1/suppressions", description: "Addresses that get no email, and why: they bounced, marked an email as spam, or were blocked by hand.", annotations: READ },
  { name: "block_addresses", title: "Block addresses", route: "POST /api/v1/suppressions", description: "Stop all email to these addresses.", annotations: CHANGE },
  { name: "unblock_address", title: "Unblock an address", route: "DELETE /api/v1/suppressions", description: "Let an address get email again.", annotations: CHANGE },
  { name: "list_webhooks", title: "List webhooks", route: "GET /api/v1/webhooks", description: "The addresses told when an email is delivered, opened, bounced and so on.", annotations: READ },
  { name: "get_webhook", title: "Get a webhook", route: "GET /api/v1/webhooks/{id}", description: "One webhook: its address, its events and whether it's on.", annotations: READ },
  { name: "create_webhook", title: "Create a webhook", route: "POST /api/v1/webhooks", description: "Tell an https address when something happens to an email. The signing secret is in the answer once, so have the person store it right away.", annotations: { ...MAKE, openWorldHint: true } },
  { name: "update_webhook", title: "Update a webhook", route: "PATCH /api/v1/webhooks/{id}", description: "Change a webhook's address, events or note, or turn it on or off. roll_secret stops the old signing secret at once, so ask the person first.", annotations: { ...UNDO, idempotentHint: false, openWorldHint: true } },
  { name: "list_webhook_deliveries", title: "List webhook deliveries", route: "GET /api/v1/webhook-events", description: "What was sent to webhooks in the last 30 days, and how each one answered.", annotations: READ },
  { name: "list_api_requests", title: "List API requests", route: "GET /api/v1/request-logs", description: "API calls from the last 30 days, with their errors. Good for finding out why a send failed.", annotations: READ },
  { name: "get_workspace", title: "Get the workspace", route: "GET /api/v1/me", description: "The workspace this connection works in, its plan, and what the connection may do.", annotations: READ },
];

const typed = (t: ApiType): Json => (t === "array" ? { type: "array", items: {} } : t === "object" ? { type: "object", additionalProperties: true } : { type: t });

function schema(r: ApiRoute): Json {
  const fields = [...(r.params ?? []).filter((p) => p.in !== "header"), ...(r.body ?? [])];
  return {
    type: "object",
    properties: Object.fromEntries(fields.map((f) => [f.name, { ...typed(f.type), ...(f.type === "array" ? { items: { type: ("items" in f && f.items) || "object" } } : {}), description: f.description }])),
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

/** `pattern` is the route as the spec names it, with {id} in it. */
export type Call = { method: ApiRoute["method"]; pattern: string; path: string; id: string | null; query: string; body: Json | null };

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
  return { method: t.route.method, pattern: t.route.path, path: id === null ? t.route.path : t.route.path.replace(`{${inPath!.name}}`, encodeURIComponent(id)), id, query: q.toString(), body };
}
