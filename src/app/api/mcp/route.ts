import { anyJson, TOO_BIG } from "@/mail/lib/body";
import { requireKey } from "@/mail/lib/apiAuth";
import { requestId } from "@/mail/lib/api/errors";
import { handleMcp, parseError, rpcCount, type Answer } from "@/lib/api/mcp";
import type { Call } from "@/lib/api/mcpTools";
import { appUrl } from "@/lib/appUrl";
import { challengeHeader } from "@/lib/oauth/rules";
import { hashed, take } from "@/lib/limits";
import { PER_MINUTE } from "@/lib/rateLimit";
import * as emails from "../v1/emails/route";
import * as email from "../v1/emails/[id]/route";
import * as preview from "../v1/emails/[id]/preview/route";
import * as send from "../v1/emails/send/route";
import * as batch from "../v1/emails/send-batch/route";
import * as sends from "../v1/emails/sends/route";
import * as sendOne from "../v1/emails/sends/[id]/route";
import * as contacts from "../v1/contacts/route";
import * as lists from "../v1/lists/route";
import * as listPeople from "../v1/lists/[id]/contacts/route";
import * as domains from "../v1/domains/route";
import * as domain from "../v1/domains/[id]/route";
import * as domainCheck from "../v1/domains/[id]/check/route";
import * as senders from "../v1/senders/route";
import * as events from "../v1/events/route";
import * as blocked from "../v1/suppressions/route";
import * as webhooks from "../v1/webhooks/route";
import * as webhook from "../v1/webhooks/[id]/route";
import * as hookEvents from "../v1/webhook-events/route";
import * as requestLogs from "../v1/request-logs/route";
import * as me from "../v1/me/route";

export const dynamic = "force-dynamic";

// The MCP server over HTTP. A tool runs the REST route it stands for, right here in the process, with the caller's own
// key: the same checks, limits and answers, and a line in the request log.

type Handler = (r: Request, c: { params: Promise<{ id: string }> }) => Promise<Response>;
const ROUTES: Record<string, Partial<Record<Call["method"], Handler>>> = {
  "/api/v1/emails": emails,
  "/api/v1/emails/{id}": email,
  "/api/v1/emails/{id}/preview": preview,
  "/api/v1/emails/send": send,
  "/api/v1/emails/send-batch": batch,
  "/api/v1/emails/sends": sends,
  "/api/v1/emails/sends/{id}": sendOne,
  "/api/v1/contacts": contacts,
  "/api/v1/lists": lists,
  "/api/v1/lists/{id}/contacts": listPeople,
  "/api/v1/domains": domains,
  "/api/v1/domains/{id}": domain,
  "/api/v1/domains/{id}/check": domainCheck,
  "/api/v1/senders": senders,
  "/api/v1/events": events,
  "/api/v1/suppressions": blocked,
  "/api/v1/webhooks": webhooks,
  "/api/v1/webhooks/{id}": webhook,
  "/api/v1/webhook-events": hookEvents,
  "/api/v1/request-logs": requestLogs,
  "/api/v1/me": me,
};
/** Attachments can be 10 MB, a third more in base64. */
const MAX_BODY = 20 * 1024 * 1024;
const MINUTE_S = 60;

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => {
  const all = { "cache-control": "no-store", ...headers };
  return body === null ? new Response(null, { status, headers: all }) : Response.json(body, { status, headers: all });
};

/** What a route's key check reads: who asks, and from which address (src/lib/clientIp.ts). */
const FROM = ["authorization", "x-forwarded-for", "x-real-ip", "fly-client-ip", process.env.CLIENT_IP_HEADER?.trim().toLowerCase() ?? ""].filter(Boolean);

async function run(from: Headers, c: Call): Promise<Answer> {
  const handler = ROUTES[c.pattern]?.[c.method];
  if (!handler) throw new Error("This tool isn't available.");
  const request = new Request(`${appUrl()}${c.path}${c.query ? `?${c.query}` : ""}`, { method: c.method, headers: { ...Object.fromEntries(FROM.flatMap((h) => (from.has(h) ? [[h, from.get(h)!]] : []))), "content-type": "application/json" }, ...(c.body ? { body: JSON.stringify(c.body) } : {}) });
  const res = await handler(request, { params: Promise.resolve({ id: c.id ?? "" }) });
  return { status: res.status, body: await res.json().catch(() => null) };
}

export async function POST(request: Request) {
  const c = await requireKey(request, { shape: "v2", requestId: requestId(request) });
  if ("denied" in c) {
    // No or bad sign-in: tell the app where to sign in (RFC 9728), so Claude can start OAuth.
    c.denied.headers.set("cache-control", "no-store");
    if (c.denied.status === 401) c.denied.headers.set("www-authenticate", challengeHeader(appUrl(), request.headers.get("authorization") ? "invalid_token" : undefined));
    return c.denied;
  }
  const body = await anyJson(request, MAX_BODY);
  if (body === TOO_BIG) return json({ error: { type: "invalid_request_error", code: "too_large", message: "Send up to 20 MB." } }, 413);
  if (body === undefined) return json(parseError(), 400);
  const wait = await take(hashed("mcp", c.keyId), { windowS: MINUTE_S, max: PER_MINUTE }, rpcCount(body));
  if (wait) return json({ error: { type: "rate_limit_error", code: "rate_limited", message: `Too many requests. Try again in ${wait} seconds.` } }, 429, { "retry-after": String(wait) });
  const out = await handleMcp(body, { run: (call) => run(request.headers, call), scopes: c.scopes ?? null, oauth: c.keyId.startsWith("app:") });
  return out === null ? json(null, 202) : json(out);
}

// This server answers each POST on its own: no event stream and no sessions to end.
const notAllowed = () => json({ error: { type: "invalid_request_error", code: "method_not_allowed", message: "Send MCP messages with POST." } }, 405, { allow: "POST" });
export const GET = notAllowed;
export const DELETE = notAllowed;
