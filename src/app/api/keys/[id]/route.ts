import { bodyOf } from "@/mail/lib/body";
import { forgetKey } from "@/mail/lib/apiAuth";
import { makeKey } from "@/mail/lib/apiKeys";
import { requireUser } from "@/mail/lib/serverAuth";
import { fail } from "@/mail/lib/http";
import { isUuid } from "@/mail/lib/uuid";

/**
 * Replace a key: { hours }. A new one with the same name and limits comes back once, and the old one works for `hours`
 * more, 0 to 168, so an app can switch over without missing a send.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // The new key outlives the session, as in making one.
  const auth = await requireUser(request, { fresh: true });
  if ("denied" in auth) return auth.denied;
  const { id } = await params;
  const body = (await bodyOf(request)) as { hours?: unknown };
  const hours = Number(body.hours);
  if (!isUuid(id) || !Number.isInteger(hours)) return Response.json({ error: "Pick how long the old key works." }, { status: 400 });
  const old = await auth.sb.from("api_keys").select("test").eq("id", id).maybeSingle();
  if (old.error) return fail(old.error, 400);
  const { key, hash, prefix } = makeKey({ test: old.data?.test === true });
  const { data, error } = await auth.sb.rpc("replace_api_key", { p_key: id, p_prefix: prefix, p_hash: hash, p_hours: hours });
  if (error) return fail(error, 400);
  forgetKey(id);
  return Response.json({ id: data, key }, { headers: { "cache-control": "no-store" } });
}
