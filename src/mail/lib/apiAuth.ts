import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hashKey, isScope, keyFromHeader, type Scope } from "./apiKeys.ts";
import { apiError, ERROR_STATUS, type ApiErrorOpts, type ApiErrorType } from "./api/errors.ts";
import { serviceClient } from "./serviceClient.ts";
import { publicMessage } from "./http.ts";
import { isAccessToken } from "../../lib/oauth/rules.ts";
import { ApiError } from "../../lib/api/types.ts";
import { appScopes } from "../../lib/api/accessLevels.ts";
import { trustedIp } from "../../lib/clientIp.ts";
import { ipAllowed } from "./ipAllow.ts";
import { allowed, spent } from "./limit.ts";

// "Bearer " at the start of an Authorization header, any case and spacing: matches "Bearer as_1" and "bearer  as_1"; not "Basic x".
const BEARER = /^Bearer\s+/i;

/**
 * Who calls: a key's server client and workspace. `scopes` null (or left out) is full access; `test` marks a test key;
 * `legacy422` a key that still gets 422 for a blocked address.
 */
export type ApiCaller = {
  sb: SupabaseClient;
  keyId: string;
  workspaceId: string;
  scopes?: Scope[] | null;
  test?: boolean;
  legacy422?: boolean;
  /** The one domain it may send from, when it's kept to one (253). */
  fromDomain?: string | null;
  plan?: string;
  keyName?: string;
  keyPrefix?: string;
};

/** How a refusal reads: the old `{ error }` (the default, for older routes and CLIs) or the v1 error shape. */
export type KeyOpts = { shape?: "v2"; requestId?: string };

type KeyRow = {
  key_id: string;
  workspace_id: string;
  name: string;
  prefix: string;
  scopes: string[] | null;
  expired: boolean;
  test: boolean;
  legacy_422: boolean;
  from_domain?: string | null;
  allowed_ips?: string[] | null;
  plan: string;
};
type Kept = Omit<ApiCaller, "sb"> & { until: number; expired: boolean; ips: string[] | null };

const callerOf = (sb: SupabaseClient, k: Kept): ApiCaller => ({
  sb,
  keyId: k.keyId,
  workspaceId: k.workspaceId,
  scopes: k.scopes ?? null,
  test: k.test ?? false,
  legacy422: k.legacy422 ?? false,
  fromDomain: k.fromDomain ?? null,
  plan: k.plan,
  keyName: k.keyName,
  keyPrefix: k.keyPrefix,
});

/**
 * Check a request carries a working API key. Returns a server client and the key's workspace; every query a route
 * makes with it must filter by that workspace. Or a Response to send back: 401 for a missing, wrong, revoked or
 * expired key (`key_expired`), 403 from an address the key isn't for, 429 after many wrong keys from one address.
 */
export async function requireKey(request: Request, o: KeyOpts = {}): Promise<ApiCaller | { denied: Response }> {
  const deny = (type: ApiErrorType, code: string, error: string, more: Pick<ApiErrorOpts, "errors" | "headers"> = {}) =>
    o.shape === "v2"
      ? { denied: apiError(type, code, error, { requestId: o.requestId, ...more }) }
      : { denied: Response.json({ error }, { status: ERROR_STATUS[type], headers: more.headers }) };
  const header = request.headers.get("authorization");
  const token = header?.replace(BEARER, "").trim() ?? "";
  if (isAccessToken(token)) return appCaller(token, deny);
  const key = keyFromHeader(header);
  if (!key) return deny("authentication_error", "missing_key", "Send an API key as 'Authorization: Bearer as_...'. Create one in API keys.");
  const sb = serviceClient();
  if (!sb) return deny("api_error", "not_configured", "The server is not set up for API keys.");
  const hash = hashKey(key);
  let kept = keys.get(hash);
  const ip = trustedIp(request.headers);
  // Someone trying keys: no more look-ups for a minute. A key that worked before goes on working from there.
  const wrong = `wrong-key:${ip}`;
  if (ip && !kept && spent(wrong, WRONG_PER_MINUTE)) return deny("rate_limit_error", "rate_limited", "Too many wrong keys from this address. Wait a minute.", { headers: { "retry-after": "60" } });
  if (!kept || kept.until <= Date.now()) {
    const { data, error } = await sb.rpc("api_key_check", { p_hash: hash });
    if (error) return deny("api_error", "internal_error", publicMessage(error));
    const row = (data as KeyRow[] | null)?.[0];
    if (!row) {
      keys.delete(hash);
      if (ip) allowed(wrong, WRONG_PER_MINUTE);
      return deny("authentication_error", "invalid_key", "This API key is invalid or was revoked.");
    }
    if (keys.size >= MAX_KEPT) keys.delete(keys.keys().next().value!);
    kept = {
      keyId: row.key_id,
      workspaceId: row.workspace_id,
      scopes: row.scopes?.filter(isScope) ?? null,
      test: row.test,
      legacy422: row.legacy_422,
      fromDomain: row.from_domain ?? null,
      plan: row.plan,
      keyName: row.name,
      keyPrefix: row.prefix,
      expired: row.expired,
      ips: row.allowed_ips?.length ? row.allowed_ips : null,
      until: Date.now() + KEY_TTL_MS,
    };
    keys.set(hash, kept);
  }
  if (kept.expired) return deny("authentication_error", "key_expired", "This API key has expired. Create a new one in API keys.");
  // The address goes back to the caller, who may need to add it, and not into the request log.
  if (kept.ips && !ipAllowed(ip, kept.ips)) return deny("permission_error", "ip_not_allowed", "This key can't be used from this IP address. Add the address to the key in API keys.", { errors: [{ field: "ip", message: ip || "unknown" }] });
  return callerOf(sb, kept);
}

type Deny = (type: ApiErrorType, code: string, error: string) => { denied: Response };

/** An app someone connected (OAuth): it acts in their workspace, with the scopes its access level has. */
async function appCaller(token: string, deny: Deny): Promise<ApiCaller | { denied: Response }> {
  const sb = serviceClient();
  if (!sb) return deny("api_error", "not_configured", "The server is not set up for API keys.");
  const { oauthCtx } = await import("../../lib/oauth/store.ts");
  try {
    const c = await oauthCtx(token);
    return { sb, keyId: `app:${c.grantId}`, workspaceId: c.workspaceId, scopes: appScopes(c.access, c.role), keyName: "Connected app" };
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) return deny("authentication_error", "invalid_key", e.message);
    return deny("api_error", "internal_error", "Couldn't check the sign-in just now. Try again in a moment.");
  }
}

/**
 * A 403 `permission_denied` when the key lacks `scope`, or null when it may go on. A key with no scopes has full access. `write` doesn't include `read`.
 */
export function requireScope(caller: ApiCaller, scope: Scope, o: KeyOpts = {}): Response | null {
  if (!caller.scopes || caller.scopes.includes(scope)) return null;
  const message = `This key can't do that. It needs the ${scope} scope.`;
  return o.shape === "v2"
    ? apiError("permission_error", "permission_denied", message, { requestId: o.requestId, errors: [{ field: "scope", message: scope }] })
    : Response.json({ error: message }, { status: ERROR_STATUS.permission_error });
}

// A working key, kept 5 seconds by its hash so a busy script's calls don't each look it up. A revoked key stops within
// that (or at once when this process revokes it: forgetKey). Wrong keys are never kept; an expired one is, so it
// keeps answering key_expired without a read.
const KEY_TTL_MS = 5_000;
/** Wrong keys from one address in a minute before it has to wait. */
const WRONG_PER_MINUTE = 30;
const MAX_KEPT = 2000;
const keys = new Map<string, Kept>();

/** Drop kept keys: one by its id, or all. */
export function forgetKey(keyId?: string) {
  if (!keyId) return keys.clear();
  for (const [h, v] of keys) if (v.keyId === keyId) keys.delete(h);
}
