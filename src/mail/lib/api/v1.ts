import "server-only";
import { requireKey, requireScope, type ApiCaller } from "../apiAuth.ts";
import type { Scope } from "../apiScopes.ts";
import { allowed } from "../limit.ts";
import { apiError as v2Error, ERROR_STATUS, requestId, type ApiErrorType, type FieldError } from "./errors.ts";

// The door of every route but the sends: a working key with the scope the route needs (T-A's requireKey and requireScope
// in the v2 shape), and a flat limit for each key, 120 calls a minute unless the route says more. Sends have their own
// plan limits (api_rate_take, 199).

const PER_MINUTE = 120;
/** Contacts, lists and blocked addresses: an app may save one person a call, so these take more. */
export const PEOPLE_PER_MINUTE = 600;
const MINUTE_S = 60;
export type Keyed = ApiCaller & { rid: string };

/** `scope` null for a route any working key may call. Routes with the same `perMinute` share one count, so a busy one with a
 *  limit of its own (events) never uses up the others'. */
export async function keyed(request: Request, scope: Scope | null, perMinute = PER_MINUTE): Promise<Keyed | { denied: Response }> {
  const rid = requestId(request);
  const c = await requireKey(request, { shape: "v2", requestId: rid });
  if ("denied" in c) return c;
  const no = scope && requireScope(c, scope, { shape: "v2", requestId: rid });
  if (no) return { denied: no };
  if (!allowed(`v1:${perMinute}:${c.keyId}`, perMinute)) return { denied: v2Error("rate_limit_error", "rate_limited", "Too many requests. Wait a minute.", { requestId: rid, headers: { "retry-after": String(MINUTE_S) } }) };
  return { ...c, rid };
}

const TYPE_OF = new Map<number, ApiErrorType>(Object.entries(ERROR_STATUS).map(([t, s]) => [s, t as ApiErrorType]));

/** An error answer by status, in T-A's shape: { error: { type, code, message, errors? }, request_id }. */
export function apiError(rid: string, status: number, code: string, message: string, o: { errors?: FieldError[]; headers?: Record<string, string> } = {}): Response {
  const type = TYPE_OF.get(status) ?? (status >= ERROR_STATUS.api_error ? "api_error" : "invalid_request_error");
  return v2Error(type, code, message, { requestId: rid, status, errors: o.errors, headers: o.headers });
}

export { jsonBody } from "../body.ts";

/** A page's size from ?limit=, 1 to 100. */
export const limitOf = (q: URLSearchParams, def = 50) => Math.min(Math.max(Number(q.get("limit")) || def, 1), 100);

/** A cursor: the created_at of the last row of the page before, as ISO time. */
export function cursorOf(q: URLSearchParams): string | null | false {
  const c = q.get("cursor");
  if (!c) return null;
  const t = Date.parse(c);
  return Number.isFinite(t) ? new Date(t).toISOString() : false;
}
