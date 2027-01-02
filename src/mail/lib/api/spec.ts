// The /api/v1 routes in one description. It builds GET /api/v1/openapi.json, the guide at /docs and the MCP tools
// (src/lib/api/mcpTools.ts), and tests/apiV4.test.ts fails when a route under src/app/api/v1 has no entry here. Runs
// anywhere.

import { BLOCK_TYPES } from "../design/email/parts.ts";
import { WEBHOOK_EVENTS } from "../webhooks/events.ts";

export type ApiType = "string" | "integer" | "boolean" | "object" | "array";
export type ApiParam = { name: string; in: "query" | "path" | "header"; type: ApiType; required?: boolean; description: string };
/** `items` is what an array holds, when that is plain text. Any other array holds objects. */
export type ApiField = { name: string; type: ApiType; required?: boolean; items?: "string"; description: string };
export type ApiGroup = "Emails" | "Contacts" | "Domains" | "Blocked" | "Webhooks" | "Logs" | "Account";
export type ApiRoute = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  summary: string;
  group: ApiGroup;
  /** The key scope it needs (T2); null when any working key can call it. */
  scope: string | null;
  /** Calls it without a key (the spec itself). */
  open?: boolean;
  params?: ApiParam[];
  body?: ApiField[];
  example?: Record<string, unknown>;
  answer: { status: number; example: unknown };
  /** Error codes this route can answer, beyond the shared ones. */
  errors?: string[];
};

export const API_BASE = "https://agentsendly.com";

/** HTTP statuses, by name. */
export const HTTP = { ok: 200, created: 201, accepted: 202, bad: 400, unauthorized: 401, forbidden: 403, notFound: 404, conflict: 409, tooMany: 429, server: 500 } as const;
const EXAMPLE_MS = 41;

const SEND_ANSWER = { id: "6f1c2a4e-0b7d-4a31-9d55-1d2c7f0a9e10", status: "queued", email: "order-receipt", to: "ana@example.com", repeat: false, test: false };
const SEND_STATE = {
  id: SEND_ANSWER.id, email: "order-receipt", to: "ana@example.com", status: "delivered", test: false, subject: "Order {{order}}", reason: null, created_at: "2026-12-15T10:00:00Z",
  scheduled_at: null, sent_at: "2026-12-15T10:00:02Z", delivered_at: "2026-12-15T10:00:04Z", opened_at: null, clicked_at: null, tags: [],
};
const ENDPOINT = {
  id: "0c3a…", url: "https://example.com/hooks/agentsendly", description: "Our app", events: ["email.delivered", "email.bounced"],
  active: true, off_reason: null, failures_in_row: 0, secret_hint: "whsec_…a1b2", created_at: "2026-12-15T10:00:00Z",
};
const EMAIL = {
  id: "order-receipt", name: "Order receipt", subject: "Order {{order}}", preheader: "", from: null, from_name: null, reply_to: null, data: ["order"],
  design: { v: 1, settings: { width: 600 }, sections: [{ id: "s1", columns: [{ id: "c1", width: 100, blocks: [{ id: "b1", type: "heading", level: 1, text: "Thanks for your order" }] }] }] },
  updated_at: "2026-12-15T10:00:00Z",
};
/** What creating and updating an email share. */
const EMAIL_FIELDS: ApiField[] = [
  { name: "subject", type: "string", description: "Up to 300 characters. It can use {{fields}}. Defaults to the HTML's title, then to the name." },
  { name: "preheader", type: "string", description: "The line an inbox shows after the subject, up to 200 characters." },
  { name: "html", type: "string", description: "The email as HTML or MJML, up to 500,000 characters. It's turned into blocks your team can edit, and what an email can't hold is left out. {{fields}} take the send's data, and {{name | \"there\"}} has a fallback. Images need an https URL." },
  {
    name: "design", type: "object",
    description: `The email as the editor's own blocks, in place of html: { sections: [{ columns: [{ width, blocks }] }] }. A block has a type and its fields, like { type: "heading", text, level }, { type: "text", html }, { type: "button", label, url, align }, { type: "image", src, alt, align } or { type: "list", items, ordered }. The types are ${BLOCK_TYPES.join(", ")}. GET an email to see a whole one. It replaces the design that was there.`,
  },
  { name: "from", type: "string", description: "The From address, on one of your domains. null uses the workspace's." },
  { name: "from_name", type: "string", description: "The sender's name, up to 80 characters." },
  { name: "reply_to", type: "string", description: "Where answers go." },
];
const DOMAIN = {
  id: "5b7e…", domain: "acme.com", ready: false, error: null,
  records: [{ type: "TXT", name: "send.acme.com", value: "v=spf1 include:amazonses.com ~all", status: "waiting" }],
  checked_at: "2026-12-15T10:00:00Z", created_at: "2026-12-15T09:58:00Z",
};
const DOMAIN_ID: ApiParam = { name: "id", in: "path", type: "string", required: true, description: "The domain's ID, or the domain itself, like acme.com." };
const ID = (what: string): ApiParam => ({ name: "id", in: "path", type: "string", required: true, description: `The ${what}'s ID.` });
const PAGE: ApiParam[] = [
  { name: "cursor", in: "query", type: "string", description: "The next_cursor from the previous page." },
  { name: "limit", in: "query", type: "integer", description: "1 to 100." },
];
const SEND_TYPE: ApiParam = { name: "type", in: "query", type: "string", description: "transactional, campaign, automation or all. Without it you get transactional sends. With it, each send also has its type and the email's name." };
const IDEMPOTENCY: ApiParam = { name: "Idempotency-Key", in: "header", type: "string", description: "Repeating a key within 24 hours returns the original response without another send." };

export const API_ROUTES: ApiRoute[] = [
  // Emails
  {
    method: "GET", path: "/api/v1/emails", group: "Emails", scope: "emails:read", summary: "List your emails and the data each one uses",
    answer: { status: HTTP.ok, example: { data: [{ id: "order-receipt", name: "Order receipt", subject: "Order {{order}}", data: ["order", "total"], updated_at: "2026-12-15T10:00:00Z" }] } },
  },
  {
    method: "POST", path: "/api/v1/emails", group: "Emails", scope: "emails:write", summary: "Create an email",
    body: [
      { name: "name", type: "string", required: true, description: "What your team calls it, up to 200 characters." },
      { name: "id", type: "string", description: "The ID your app sends with: lowercase letters, digits and dashes, up to 60. Made from the name when you leave it out." },
      ...EMAIL_FIELDS,
    ],
    example: { name: "Order receipt", subject: "Order {{order}}", html: "<h1>Thanks, {{name | \"there\"}}</h1><p>Your order {{order}} is on its way.</p>" },
    answer: { status: HTTP.created, example: { ...EMAIL, notes: [], test: false } },
    errors: ["invalid_fields"],
  },
  { method: "GET", path: "/api/v1/emails/{id}", group: "Emails", scope: "emails:read", summary: "Retrieve an email and its design", params: [ID("email")], answer: { status: HTTP.ok, example: EMAIL } },
  {
    method: "PATCH", path: "/api/v1/emails/{id}", group: "Emails", scope: "emails:write", summary: "Update an email",
    params: [ID("email")],
    body: [{ name: "name", type: "string", description: "What your team calls it, up to 200 characters." }, ...EMAIL_FIELDS],
    example: { subject: "Your order {{order}}" },
    answer: { status: HTTP.ok, example: { ...EMAIL, notes: [], test: false } },
    errors: ["invalid_fields"],
  },
  {
    method: "POST", path: "/api/v1/emails/{id}/preview", group: "Emails", scope: "emails:read", summary: "See how an email comes out, without sending it",
    params: [ID("email")],
    body: [{ name: "data", type: "object", description: "Values to fill in, as for a send. One you leave out stays as {{name}} and is listed in missing_data." }],
    example: { data: { order: "1042" } },
    answer: { status: HTTP.ok, example: { subject: "Order 1042", preheader: "", html: "<!doctype html>…", text: "Thanks, there…", missing_data: [], problems: [], warnings: [] } },
    errors: ["email_empty", "invalid_fields"],
  },
  {
    method: "POST", path: "/api/v1/emails/send", group: "Emails", scope: "emails:send", summary: "Send an email",
    params: [IDEMPOTENCY],
    body: [
      { name: "email", type: "string", required: true, description: "The email's ID, from Emails." },
      { name: "to", type: "string", required: true, description: "The recipient's email address." },
      { name: "data", type: "object", description: "The values the email uses, as {{name}}. Up to 50." },
      { name: "subject", type: "string", description: "Up to 255 characters. Defaults to the email's subject." },
      { name: "preheader", type: "string", description: "Up to 255 characters." },
      { name: "from", type: "string", description: "The From address for this send, on one of your verified domains. Defaults to the email's own." },
      { name: "from_name", type: "string", description: "The sender's name for this send, up to 100 characters." },
      { name: "html", type: "string", description: "A finished email, sent exactly as given: no design, no {{name}} values and no tracked links. Needs a subject. An ID you don't have yet is created." },
      { name: "text", type: "string", description: "The plain text that goes with html. Defaults to the text in it." },
      { name: "reply_to", type: "string", description: "The reply-to address for this send." },
      { name: "replies", type: "boolean", description: "Receive replies as the email.replied webhook, and in the Inbox when it's on, in place of reply_to. Default false." },
      { name: "retry_unclear", type: "boolean", description: "Try again when the mail service never confirms the send, up to 3 tries. The email may arrive twice, so use it for sign-in codes. Default false." },
      { name: "optional", type: "boolean", description: "For emails people can do without, such as tips and digests. A spam complaint about one unsubscribes the address from optional emails only, so sign-in codes still arrive." },
      { name: "cc", type: "array", items: "string", description: "Up to 5 addresses." },
      { name: "bcc", type: "array", items: "string", description: "Up to 5 addresses." },
      { name: "attachments", type: "array", description: "Up to 5 files and 10 MB in total: { filename, content } with base64 content, or { filename, url }." },
      { name: "tags", type: "array", description: "Up to 5 { name, value } pairs for filtering sends." },
      { name: "headers", type: "object", description: "Up to 10 headers: any starting with X-, and List-Unsubscribe, List-Unsubscribe-Post, List-ID, List-Help, In-Reply-To, References, Auto-Submitted, Precedence, Feedback-ID, Importance and Priority." },
      { name: "scheduled_at", type: "string", description: "ISO time, up to 7 days ahead." },
      { name: "idempotency_key", type: "string", description: "The same as the Idempotency-Key header." },
    ],
    example: { email: "order-receipt", to: "ana@example.com", data: { order: "1042", total: "$18" }, idempotency_key: "order-1042" },
    answer: { status: HTTP.accepted, example: SEND_ANSWER },
    errors: ["missing_data", "email_not_found", "email_empty", "invalid_fields", "domain_not_verified", "key_domain", "test_domain_only", "test_members_only", "test_limit_exceeded", "no_sender", "sending_paused", "daily_limit_exceeded", "monthly_limit_exceeded", "idempotency_in_progress"],
  },
  {
    method: "POST", path: "/api/v1/emails/send-batch", group: "Emails", scope: "emails:send", summary: "Send up to 100 emails in one request",
    body: [{ name: "emails", type: "array", required: true, description: "Up to 100 sends, each using the POST /api/v1/emails/send format. The response lists results in the same order." }],
    example: { emails: [{ email: "order-receipt", to: "ana@example.com", data: { order: "1042" }, idempotency_key: "order-1042" }] },
    answer: { status: HTTP.accepted, example: { data: [SEND_ANSWER] } },
    errors: ["invalid_fields", "batch_too_large"],
  },
  {
    method: "GET", path: "/api/v1/emails/sends", group: "Emails", scope: "emails:read", summary: "List sends, newest first",
    params: [
      SEND_TYPE,
      { name: "email", in: "query", type: "string", description: "The email's ID." },
      { name: "to", in: "query", type: "string", description: "The recipient's email address." },
      { name: "status", in: "query", type: "string", description: "queued, sending, sent, delivered, opened, clicked, suppressed, canceled, bounced, complained or failed." },
      { name: "since", in: "query", type: "string", description: "ISO time." },
      { name: "tag", in: "query", type: "string", description: "Only sends with this tag, as name:value, like team:billing. Tags are kept for 30 days." },
      ...PAGE,
    ],
    answer: { status: HTTP.ok, example: { data: [SEND_STATE], next_cursor: null } },
  },
  { method: "GET", path: "/api/v1/emails/sends/{id}", group: "Emails", scope: "emails:read", summary: "Retrieve a send, with its data and events", params: [ID("send"), SEND_TYPE], answer: { status: HTTP.ok, example: SEND_STATE } },
  { method: "DELETE", path: "/api/v1/emails/sends/{id}", group: "Emails", scope: "emails:send", summary: "Cancel a queued send", params: [ID("send")], answer: { status: HTTP.ok, example: { id: SEND_ANSWER.id, status: "canceled" } } },
  // Contacts
  {
    method: "GET", path: "/api/v1/contacts", group: "Contacts", scope: "contacts:read", summary: "List contacts, by address",
    params: [
      { name: "list", in: "query", type: "string", description: "Only the people on this list, by its ID." },
      { name: "email", in: "query", type: "string", description: "Only this address." },
      { name: "cursor", in: "query", type: "string", description: "The next_cursor from the previous page." },
      { name: "limit", in: "query", type: "integer", description: "1 to 500." },
    ],
    answer: { status: HTTP.ok, example: { data: [{ id: "4b1e…", email: "ana@example.com", first_name: "Ana", last_name: "Ruiz", company: "Acme", title: null, fields: { plan: "pro" }, subscribed: true, created_at: "2026-12-15T10:00:00Z" }], next_cursor: null } },
  },
  {
    method: "POST", path: "/api/v1/contacts", group: "Contacts", scope: "contacts:write", summary: "Add or update up to 1,000 contacts",
    body: [
      { name: "contacts", type: "array", required: true, description: "People, each with an email and any of first_name, last_name, company, title, fields (your own values, up to 50) and unsubscribed: true. A person already there is updated, and a blank value changes nothing. unsubscribed blocks the address; nothing here unblocks one." },
      { name: "list", type: "string", description: "A list's ID, from GET /api/v1/lists. Everyone in the call is put on it." },
    ],
    example: { contacts: [{ email: "ana@example.com", first_name: "Ana", fields: { plan: "pro" } }] },
    answer: { status: HTTP.created, example: { added: 1, updated: 0, unsubscribed: 0, skipped: 0, test: false } },
    errors: ["invalid_fields"],
  },
  {
    method: "DELETE", path: "/api/v1/contacts", group: "Contacts", scope: "contacts:write", summary: "Delete a contact",
    params: [{ name: "email", in: "query", type: "string", required: true, description: "The contact's address. If they unsubscribed, that is kept." }],
    answer: { status: HTTP.ok, example: { deleted: true, email: "ana@example.com", test: false } },
  },
  {
    method: "GET", path: "/api/v1/lists", group: "Contacts", scope: "contacts:read", summary: "List your contact lists",
    answer: { status: HTTP.ok, example: { data: [{ id: "8d2f…", name: "Newsletter", contacts: 1204, created_at: "2026-12-15T10:00:00Z" }] } },
  },
  {
    method: "POST", path: "/api/v1/lists", group: "Contacts", scope: "lists:write", summary: "Create a contact list",
    body: [{ name: "name", type: "string", required: true, description: "Up to 80 characters. A workspace has up to 200 lists, each with its own name." }],
    example: { name: "Newsletter" },
    answer: { status: HTTP.created, example: { id: "8d2f…", name: "Newsletter", contacts: 0, test: false } },
    errors: ["invalid_fields"],
  },
  {
    method: "DELETE", path: "/api/v1/lists/{id}/contacts", group: "Contacts", scope: "lists:write", summary: "Take someone off a list",
    params: [ID("list"), { name: "email", in: "query", type: "string", required: true, description: "The contact's address. They stay in your contacts." }],
    answer: { status: HTTP.ok, example: { removed: true, email: "ana@example.com", test: false } },
  },
  {
    method: "POST", path: "/api/v1/events", group: "Contacts", scope: "contacts:write", summary: "Tell your automations and goals that something happened",
    params: [{ name: "Idempotency-Key", in: "header", type: "string", description: "Repeating a key within 30 days returns the original answer and starts nothing." }],
    body: [
      { name: "name", type: "string", required: true, description: "What happened, like trial_started. Letters, digits, dots, dashes and underscores, up to 60." },
      { name: "email", type: "string", required: true, description: "Whom it happened to. Someone new is added to your contacts." },
      { name: "properties", type: "object", description: "Up to 50 values, like { plan: \"pro\" }. The automation's emails and conditions can use them, and a goal can add up an amount." },
      { name: "contact", type: "object", description: "What to keep on the contact: any of first_name, last_name, company, title and fields. A blank value never clears one." },
    ],
    example: { name: "trial_started", email: "ana@example.com", properties: { plan: "pro", days_left: 14 }, contact: { first_name: "Ana" } },
    answer: { status: HTTP.accepted, example: { id: "c41f…", name: "trial_started", email: "ana@example.com", started: 1, repeat: false, test: false } },
    errors: ["invalid_fields"],
  },
  // Domains
  {
    method: "GET", path: "/api/v1/domains", group: "Domains", scope: "domains:read", summary: "List your sending domains and their DNS records",
    answer: { status: HTTP.ok, example: { data: [DOMAIN] } },
  },
  {
    method: "POST", path: "/api/v1/domains", group: "Domains", scope: "domains:write", summary: "Add a sending domain",
    body: [{ name: "domain", type: "string", required: true, description: "A domain you own, like acme.com. Up to 20 in a workspace." }],
    example: { domain: "acme.com" },
    answer: { status: HTTP.created, example: { ...DOMAIN, records: [], checked_at: null, test: false } },
    errors: ["invalid_fields"],
  },
  { method: "GET", path: "/api/v1/domains/{id}", group: "Domains", scope: "domains:read", summary: "Retrieve a sending domain and its DNS records", params: [DOMAIN_ID], answer: { status: HTTP.ok, example: DOMAIN } },
  { method: "POST", path: "/api/v1/domains/{id}/check", group: "Domains", scope: "domains:write", summary: "Check a domain's DNS records again", params: [DOMAIN_ID], answer: { status: HTTP.accepted, example: { ...DOMAIN, checking: true, test: false } } },
  {
    method: "GET", path: "/api/v1/senders", group: "Domains", scope: "domains:read", summary: "List who you can send as",
    answer: { status: HTTP.ok, example: { domains: ["acme.com"], default_from: "hello@acme.com", default_name: "Acme", test_sender: "test@example.com" } },
  },
  // Blocked
  {
    method: "GET", path: "/api/v1/suppressions", group: "Blocked", scope: "blocked:read", summary: "List blocked addresses",
    params: [
      { name: "cursor", in: "query", type: "string", description: "The next_cursor from the previous page." },
      { name: "limit", in: "query", type: "integer", description: "1 to 500." },
    ],
    answer: { status: HTTP.ok, example: { data: [{ email: "ana@example.com", reason: "bounced", source: "provider", created_at: "2026-12-15T10:00:00Z" }], next_cursor: null } },
  },
  {
    method: "POST", path: "/api/v1/suppressions", group: "Blocked", scope: "blocked:write", summary: "Block addresses",
    body: [{ name: "emails", type: "array", items: "string", required: true, description: "Addresses to block." }],
    answer: { status: HTTP.created, example: { added: 1, test: false } },
  },
  {
    method: "DELETE", path: "/api/v1/suppressions", group: "Blocked", scope: "blocked:write", summary: "Unblock an address",
    params: [{ name: "email", in: "query", type: "string", required: true, description: "The address to unblock. Unsubscribes aren't affected." }],
    answer: { status: HTTP.ok, example: { removed: true, email: "ana@example.com", test: false } },
  },
  // Webhooks
  { method: "GET", path: "/api/v1/webhooks", group: "Webhooks", scope: "webhooks:read", summary: "List webhook endpoints", answer: { status: HTTP.ok, example: { data: [ENDPOINT] } } },
  {
    method: "POST", path: "/api/v1/webhooks", group: "Webhooks", scope: "webhooks:write", summary: "Add a webhook endpoint",
    body: [
      { name: "url", type: "string", required: true, description: "An https URL." },
      { name: "events", type: "array", items: "string", required: true, description: `The events to receive: ${WEBHOOK_EVENTS.join(", ")}.` },
      { name: "description", type: "string", description: "Up to 120 characters." },
    ],
    example: { url: "https://example.com/hooks/agentsendly", events: ["email.delivered", "email.bounced"] },
    answer: { status: HTTP.created, example: { ...ENDPOINT, secret: "whsec_…" } },
    errors: ["invalid_endpoint", "unknown_event", "too_many_endpoints"],
  },
  { method: "GET", path: "/api/v1/webhooks/{id}", group: "Webhooks", scope: "webhooks:read", summary: "Retrieve a webhook endpoint", params: [ID("endpoint")], answer: { status: HTTP.ok, example: ENDPOINT } },
  {
    method: "PATCH", path: "/api/v1/webhooks/{id}", group: "Webhooks", scope: "webhooks:write", summary: "Update a webhook endpoint",
    params: [ID("endpoint")],
    body: [
      { name: "url", type: "string", description: "A new URL. The signing secret doesn't change." },
      { name: "events", type: "array", items: "string", description: "The events to receive. This replaces the ones it has." },
      { name: "description", type: "string", description: "Up to 120 characters." },
      { name: "active", type: "boolean", description: "Whether the endpoint is enabled. Enabling it resets the failure count." },
      { name: "roll_secret", type: "boolean", description: "true generates a new secret, returned once. The previous secret stops working immediately." },
    ],
    answer: { status: HTTP.ok, example: ENDPOINT },
  },
  { method: "DELETE", path: "/api/v1/webhooks/{id}", group: "Webhooks", scope: "webhooks:write", summary: "Delete a webhook endpoint", params: [ID("endpoint")], answer: { status: HTTP.ok, example: { id: "0c3a…", deleted: true } } },
  {
    method: "GET", path: "/api/v1/webhook-events", group: "Webhooks", scope: "webhooks:read", summary: "List webhook deliveries from the last 30 days",
    params: [
      { name: "endpoint", in: "query", type: "string", description: "Filter by endpoint ID." },
      { name: "status", in: "query", type: "string", description: "pending, retrying, done or failed." },
      ...PAGE,
    ],
    answer: { status: HTTP.ok, example: { data: [{ id: "9a7c…", endpoint_id: "0c3a…", type: "email.delivered", status: "done", attempts: 1, answer_code: HTTP.ok, created_at: "2026-12-15T10:00:05Z" }], next_cursor: null } },
  },
  // Logs
  {
    method: "GET", path: "/api/v1/request-logs", group: "Logs", scope: "emails:read", summary: "List API requests from the last 30 days",
    params: [
      { name: "status", in: "query", type: "string", description: "2xx, 4xx or 5xx." },
      { name: "key", in: "query", type: "string", description: "Filter by key ID." },
      ...PAGE,
    ],
    answer: { status: HTTP.ok, example: { data: [{ id: 1, method: "POST", route: "/api/v1/emails/send", status: HTTP.accepted, ms: EXAMPLE_MS, request_id: "req_…", key_name: "Production", key_prefix: "as_ab12", created_at: "2026-12-15T10:00:00Z" }], next_cursor: null } },
  },
  // Account
  { method: "GET", path: "/api/v1/me", group: "Account", scope: null, summary: "Retrieve the workspace for this key", answer: { status: HTTP.ok, example: { workspace: { id: "…", name: "Acme" }, plan: "50k", key: { name: "Production", scopes: null, test: false } } } },
  { method: "GET", path: "/api/v1/openapi.json", group: "Account", scope: null, open: true, summary: "This specification in OpenAPI 3.1 format", answer: { status: HTTP.ok, example: { openapi: "3.1.0" } } },
];

/** The error codes every route can answer. */
export const SHARED_ERRORS: { status: number; type: string; code: string; when: string }[] = [
  { status: HTTP.bad, type: "invalid_request_error", code: "invalid_json", when: "The body isn't a JSON object." },
  { status: HTTP.unauthorized, type: "authentication_error", code: "invalid_key", when: "The key is missing, wrong or revoked." },
  { status: HTTP.unauthorized, type: "authentication_error", code: "key_expired", when: "The key has expired." },
  { status: HTTP.forbidden, type: "permission_error", code: "permission_denied", when: "The key doesn't have the required scope." },
  { status: HTTP.forbidden, type: "permission_error", code: "ip_not_allowed", when: "The key is limited to other IP addresses. The answer has yours." },
  { status: HTTP.notFound, type: "not_found_error", code: "not_found", when: "No resource has this ID." },
  { status: HTTP.conflict, type: "conflict_error", code: "idempotency_in_progress", when: "The original request with this key is still in progress." },
  { status: HTTP.tooMany, type: "rate_limit_error", code: "rate_limited", when: "Too many requests. Wait for the Retry-After period." },
  { status: HTTP.server, type: "api_error", code: "server_error", when: "An internal error occurred. Try again." },
];

/** Every route's key: "POST /api/v1/emails/send". */
export const routeKey = (r: Pick<ApiRoute, "method" | "path">) => `${r.method} ${r.path}`;

const schemaOf = (t: ApiType, items?: "string") => (t === "array" ? { type: "array", items: items ? { type: items } : {} } : { type: t });

/** The routes as OpenAPI 3.1. */
export function openApi(base = API_BASE) {
  const paths = API_ROUTES.reduce<Record<string, Record<string, unknown>>>((acc, r) => {
    const op: Record<string, unknown> = {
      summary: r.summary,
      tags: [r.group],
      ...(r.scope ? { description: `Needs the ${r.scope} scope.` } : {}),
      ...(r.open ? { security: [] } : {}),
      parameters: (r.params ?? []).map((p) => ({ name: p.name, in: p.in, required: p.in === "path" ? true : !!p.required, description: p.description, schema: schemaOf(p.type) })),
      responses: {
        [String(r.answer.status)]: { description: "OK", content: { "application/json": { example: r.answer.example } } },
        default: { description: "An error", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
      },
    };
    if (r.body) {
      op.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: r.body.filter((f) => f.required).map((f) => f.name),
              properties: Object.fromEntries(r.body.map((f) => [f.name, { ...schemaOf(f.type, f.items), description: f.description }])),
            },
            ...(r.example ? { example: r.example } : {}),
          },
        },
      };
    }
    (acc[r.path] ??= {})[r.method.toLowerCase()] = op;
    return acc;
  }, {});
  return {
    openapi: "3.1.0",
    info: { title: "AgentSendly API", version: "1" },
    servers: [{ url: base }],
    security: [{ key: [] }],
    components: {
      securitySchemes: { key: { type: "http", scheme: "bearer", description: "An API key from API keys: as_…" } },
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: { type: "object", properties: { type: { type: "string" }, code: { type: "string" }, message: { type: "string" }, errors: { type: "array", items: { type: "object" } } } },
            request_id: { type: "string" },
          },
        },
      },
    },
    paths,
  };
}
