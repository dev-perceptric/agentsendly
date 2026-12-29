import { bodyOf } from "@/mail/lib/body";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { isUuid } from "@/mail/lib/uuid";
import { bad, publicMessage } from "@/mail/lib/http";
import { sendTests, TxError } from "@/mail/lib/emails/transactional";
import { cleanAddress, cleanData, LIMITS } from "@/mail/lib/emails/txInput";

// Test on an email sent by its ID (docs/transactional-build.md): POST { workspaceId, emailId, to:
// [up to 5 addresses], data }. Each test is marked test: not counted against the month, left out of the totals, and
// it can be sent again and again. Blocked addresses are still skipped.
export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; emailId?: unknown; to?: unknown; data?: unknown };
  const ws = typeof b.workspaceId === "string" && isUuid(b.workspaceId) ? b.workspaceId : null;
  const id = typeof b.emailId === "string" && isUuid(b.emailId) ? b.emailId : null;
  if (!ws || !id) return bad("Email not found.", 404);
  if (!(await roleIn(auth, ws))) return bad("Workspace not found.", 404);
  const typed = (Array.isArray(b.to) ? b.to : []).map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean);
  const to = typed.flatMap((x) => cleanAddress(x) ?? []);
  if (!typed.length) return bad("Add an address.");
  if (typed.length > LIMITS.copies) return bad(`Up to ${LIMITS.copies} addresses.`);
  const wrong = typed.find((x) => !cleanAddress(x));
  if (wrong) return bad(`Check ${wrong}.`);
  const data = cleanData(b.data);
  if (typeof data === "string") return bad(data);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  try {
    const sent = await sendTests(db, ws, id, to, data);
    return Response.json({ sent: sent.map((r, i) => ({ to: to[i], id: r.id, status: r.status === "skipped" ? "suppressed" : r.status })) });
  } catch (e) {
    if (e instanceof TxError) return bad(publicMessage(e), e.status);
    return bad(publicMessage(e), 500);
  }
}
