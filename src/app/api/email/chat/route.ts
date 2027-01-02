import { textLimited } from "@/mail/lib/readLimited";
import { noTurnsLeft } from "@/mail/lib/ai/turns";
import { runEmailChat, type EmailChatCtx, type EmailChatResult } from "@/mail/lib/design/email/chat";
import { readEmailDoc } from "@/mail/lib/design/email/doc";
import { MAX_ASSET_BYTES, sniffImage } from "@/mail/lib/design/assets";
import { claudeChat } from "@/mail/lib/ai/client";
import { readScope } from "@/mail/lib/design/email/scope";
import { emailChatParts } from "@/mail/lib/emails/server";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";
import { bad, publicMessage } from "@/mail/lib/http";

// One AI turn on an email built with blocks: POST { workspaceId, ref?, doc, subject, message, history?, confirmed? }. The
// email and the brand kit's draft styles go to runEmailChat. Each change is saved as a version under `ref` (with the
// email as it was before the first one). `scope` says what the turn may change (the parts the person added, or the
// whole email) and `turnWith` names the other emails in the same turn.

const REF = /^em:[0-9a-f-]{36}$/;

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const text = await textLimited(request, 8_000_000);
  if (text === null) return bad("This request is too large.", 413);
  const b = (JSON.parse(text || "{}") ?? {}) as { workspaceId?: unknown; ref?: unknown; doc?: unknown; subject?: unknown; message?: unknown; history?: unknown; confirmed?: unknown; image?: unknown; scope?: unknown; turnWith?: unknown };
  if (!(await roleIn(auth, b.workspaceId))) return bad("Workspace not found.", 404);
  const ws = b.workspaceId as string;
  const message = typeof b.message === "string" ? b.message.trim().slice(0, 4000) : "";
  if (!message) return bad("Describe the change.");
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const model = claudeChat();
  if (!model) return bad("The AI isn't set up on the server (ANTHROPIC_API_KEY).", 503);

  // A screenshot to build from: an image, known by its bytes, up to 5 MB.
  let image: EmailChatCtx["image"];
  if (typeof b.image === "string" && b.image) {
    const raw = Uint8Array.from(Buffer.from(b.image, "base64"));
    const kind = raw.length <= MAX_ASSET_BYTES ? sniffImage(raw) : null;
    if (!kind) return bad("Use a PNG, JPEG, GIF or WebP image up to 5 MB.");
    image = { type: kind.type, data: Buffer.from(raw).toString("base64") };
  } else if ((b.doc as { sections?: unknown } | undefined)?.sections === undefined) return bad("Send the email.");
  const doc = readEmailDoc(b.doc, { allowHtml: true });
  // The brand kit, its styles and the last emails (src/mail/lib/emails/server.ts).
  const parts = await emailChatParts(db, ws, doc);
  const system = parts.system;
  const history = (Array.isArray(b.history) ? b.history : [])
    .filter((h): h is { role: "user" | "assistant"; text: string } => !!h && (h.role === "user" || h.role === "assistant") && typeof h.text === "string")
    .slice(-10);
  const ctx: EmailChatCtx = {
    doc,
    ...parts,
    subject: typeof b.subject === "string" ? b.subject.slice(0, 200) : "",
    history,
    confirmed: b.confirmed === true,
    ...(image ? { image } : {}),
    ...(b.scope !== undefined ? { scope: readScope(b.scope) } : {}),
    ...(Array.isArray(b.turnWith)
      ? {
          turnWith: b.turnWith
            .filter((t): t is { name: string; subject: string } => !!t && typeof t === "object" && typeof (t as { name?: unknown }).name === "string")
            .slice(0, 4)
            .map((t) => ({ name: t.name.slice(0, 200), subject: typeof t.subject === "string" ? t.subject.slice(0, 200) : "" })),
        }
      : {}),
  };
  const stop = await noTurnsLeft(ws);
  if (stop) return stop;
  let out: EmailChatResult;
  try {
    out = await runEmailChat(model, message, ctx);
  } catch (e) {
    return bad(publicMessage(e), 502);
  }
  const ref = typeof b.ref === "string" && REF.test(b.ref) ? b.ref : null;
  if (ref && out.lines.length) {
    const { count: n } = await db.from("email_versions").select("id", { count: "exact", head: true }).eq("workspace_id", ws).eq("ref", ref);
    if (!n) await db.rpc("email_version_add", { p_ws: ws, p_user: auth.user.id, p_ref: ref, p_doc: doc, p_subject: ctx.subject, p_note: "Before the AI", p_ai: false });
    await db.rpc("email_version_add", { p_ws: ws, p_user: auth.user.id, p_ref: ref, p_doc: out.doc, p_subject: out.subject, p_note: message.slice(0, 300), p_ai: true });
  }
  return Response.json({ doc: out.doc, system: JSON.stringify(out.system) === JSON.stringify(system) ? null : out.system, subject: out.subject, reply: out.reply, lines: out.lines, ask: out.ask ?? null });
}
