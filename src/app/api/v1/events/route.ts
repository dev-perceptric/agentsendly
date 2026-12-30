import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { jsonBody, keyed } from "@/mail/lib/api/v1";
import { EVENT_NAME } from "@/mail/lib/automations/ready";
import { validAddress } from "@/mail/lib/email/mime";
import { dbError } from "@/mail/lib/errors";

// Something a person did in the customer's app. It starts the automations that wait for it, and ends the ones it stops
// (mail.event_take in 006_automations.sql).
//   POST { name, email, properties?, contact? }   with contacts:write and an optional Idempotency-Key header
// A test key checks the call and starts nothing.
const PER_MINUTE = 1200;
const PROPERTIES_MAX = 50;
const KEY_MAX = 200;

type Body = { name?: unknown; email?: unknown; properties?: unknown; contact?: unknown };
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isPlain = (v: unknown) => v === null || ["string", "number", "boolean"].includes(typeof v);

async function post_(request: Request) {
  const c = await keyed(request, "contacts:write", PER_MINUTE);
  if ("denied" in c) return c.denied;
  const b = (await jsonBody(request)) as Body | null | undefined;
  if (!isObject(b)) return apiError("invalid_request_error", "invalid_json", "Send a JSON body.", { requestId: c.rid });
  const { name, properties = {}, contact = {} } = b as Body;
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const key = request.headers.get("idempotency-key")?.trim() || null;
  const errors: { field: string; message: string }[] = [];
  if (typeof name !== "string" || !EVENT_NAME.test(name)) errors.push({ field: "name", message: "Use letters, digits, dots, dashes and underscores, up to 60, like trial_started." });
  if (!validAddress(email)) errors.push({ field: "email", message: "Check this address." });
  if (!isObject(properties) || !Object.values(properties).every(isPlain)) errors.push({ field: "properties", message: "Pass an object of text, numbers and true or false." });
  else if (Object.keys(properties).length > PROPERTIES_MAX) errors.push({ field: "properties", message: `Up to ${PROPERTIES_MAX} properties.` });
  if (!isObject(contact)) errors.push({ field: "contact", message: "Pass an object, like { first_name }." });
  if (key && key.length > KEY_MAX) errors.push({ field: "Idempotency-Key", message: `Up to ${KEY_MAX} characters.` });
  if (errors.length) return apiError("validation_error", "invalid_fields", "Check the event.", { requestId: c.rid, errors });
  if (c.test) return apiJson({ id: null, name, email, started: 0, repeat: false, test: true, request_id: c.rid }, { status: 202, requestId: c.rid });
  const { data, error } = await c.sb.rpc("event_take", { p_ws: c.workspaceId, p_name: name, p_email: email, p_data: properties, p_contact: contact, p_key: key });
  if (error) return apiFail(dbError(error), { requestId: c.rid });
  const r = data as { id: string; name: string; email: string; started: number; repeat: boolean };
  return apiJson({ ...r, test: false, request_id: c.rid }, { status: 202, requestId: c.rid });
}

export const POST = logged("/api/v1/events", post_);
