import { fail } from "@/mail/lib/http";
import { allowed } from "@/mail/lib/limit";
import { lookupRegistrar, typedHost } from "@/mail/lib/pages/registrar";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";

// Who a typed domain is registered with, for the Add domain screen. Any member.
//   GET ?workspaceId=&domain=mail.acme.com  → { registrar: { name, key, dnsKey, dnsUrl } | null }
// The lookup (5 s at most) fails quietly: null, never an error.

/** Lookups a member may make in a minute (one for each pause in typing). */
const LOOKUPS_A_MINUTE = 30;

export async function GET(request: Request) {
  try {
    const auth = await requireUser(request);
    if ("denied" in auth) return auth.denied;
    const q = new URL(request.url).searchParams;
    if (!(await roleIn(auth, q.get("workspaceId")))) return Response.json({ error: "Workspace not found." }, { status: 404 });
    const host = typedHost(q.get("domain") ?? "");
    if (!host) return Response.json({ registrar: null });
    if (!allowed(`registrar:${auth.user.id}`, LOOKUPS_A_MINUTE)) return Response.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
    return Response.json({ registrar: await lookupRegistrar(host) });
  } catch (e) {
    return fail(e);
  }
}
