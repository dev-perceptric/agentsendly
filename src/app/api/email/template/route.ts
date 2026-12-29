import { bodyOf } from "@/mail/lib/body";
import { noTurnsLeft } from "@/mail/lib/ai/turns";
import { emailTemplateBySlug } from "@/mail/lib/design/email/gallery/catalog";
import { templateDoc } from "@/mail/lib/design/email/gallery/kit";
import { rewriteTemplate, type RewriteAsk } from "@/mail/lib/design/email/gallery/rewrite";
import { emailChatParts } from "@/mail/lib/emails/server";
import { claudeChat } from "@/mail/lib/ai/client";
import { bad, publicMessage } from "@/mail/lib/http";
import { requireUser, roleIn } from "@/mail/lib/serverAuth";
import { serviceClient } from "@/mail/lib/serviceClient";

// Use template (docs/email-templates-plan.md, "In the app"): POST { workspaceId, template, about? } answers { doc,
// subject, preheader }, the gallery email in the workspace brand's words. Nothing is saved here: the screen that asked
// makes the draft.

const MAX_ABOUT = 2000;

export async function POST(request: Request) {
  const auth = await requireUser(request);
  if ("denied" in auth) return auth.denied;
  const b = (await bodyOf(request)) as { workspaceId?: unknown; template?: unknown; about?: unknown };
  if (!(await roleIn(auth, b.workspaceId))) return bad("Workspace not found.", 404);
  const ws = b.workspaceId as string;
  const t = typeof b.template === "string" ? emailTemplateBySlug(b.template) : undefined;
  if (!t) return bad("Template not found.", 404);
  const db = serviceClient();
  if (!db) return bad("The server is not set up for this.", 500);
  const model = claudeChat();
  if (!model) return bad("The AI isn't configured on the server (ANTHROPIC_API_KEY).", 503);
  const doc = templateDoc(t);
  const parts = await emailChatParts(db, ws, doc);
  const ask: RewriteAsk = { brand: parts.brand ?? null, about: typeof b.about === "string" ? b.about.trim().slice(0, MAX_ABOUT) : "" };
  const stop = await noTurnsLeft(ws);
  if (stop) return stop;
  try {
    const { doc: made, subject, preheader } = await rewriteTemplate(model, t, ask);
    return Response.json({ doc: made, subject, preheader });
  } catch (e) {
    return bad(publicMessage(e), 502);
  }
}
