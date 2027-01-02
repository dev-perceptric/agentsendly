// inbox_note: an email to the people who look after a workspace's Inbox when someone answered (src/mail/lib/inbox/note.ts).
// The database batches them and takes each answer once. If nobody got the email for certain, the answers are handed back
// and the job tries again. A send with no clear answer is never repeated.

import { mime, validAddress } from "../../src/mail/lib/email/mime.ts";
import { outcomeOf } from "../../src/mail/lib/email/provider.ts";
import { noteEmail, type NoteBatch } from "../../src/mail/lib/inbox/note.ts";
import { call, JobError, type Handler, type Rpc } from "../../src/mail/lib/jobs.ts";
import { isUuid } from "../../src/mail/lib/uuid.ts";
import type { Mailer } from "./mailer.ts";

const RETRY_S = 120;
/** So an out-of-office note doesn't answer ours (RFC 3834). */
const AUTOMATIC = [
  { name: "Auto-Submitted", value: "auto-generated" },
  { name: "X-Auto-Response-Suppress", value: "All" },
];

export const inboxNote =
  (rpc: Rpc, o: { mailer: Mailer | null; base: string; from: string; replyDomain?: string }): Handler =>
  async (job) => {
    const ws = job.workspace_id ?? "";
    if (!isUuid(ws)) throw new JobError("inbox_note needs a workspace", { retry: false });
    // Before anything is taken: without a mailer the answers stay new.
    if (!o.mailer) throw new JobError("Email isn't set up on the worker.", { retry: false });
    const batch = await call<NoteBatch | null>(rpc, "inbox_note_take", { p_ws: ws, p_own: [o.from, ...(o.replyDomain ? [o.replyDomain] : [])] });
    const people = (batch?.people ?? []).filter((p) => validAddress(p.email));
    if (!batch || !people.length) return;
    let went = 0;
    for (const p of people) {
      try {
        const parts = noteEmail(p, batch.workspace, o.base);
        const raw = mime({ from: { name: "AgentSendly", email: o.from }, to: p.email, replyTo: null, subject: parts.subject, html: parts.html, text: parts.text, extra: AUTOMATIC });
        await o.mailer.send({ from: o.from, to: p.email, raw, tags: { inbox: "note" } });
        went++;
      } catch (e) {
        const out = outcomeOf(e);
        // Only while nobody has it yet: a retry after the first copy would send theirs again.
        if ((out === "later" || out === "retry") && !went) {
          await call(rpc, "inbox_note_back", { p_ws: ws, p_ids: batch.ids });
          throw new JobError("The email provider said not now; trying again", { retryAfterS: RETRY_S });
        }
        if (out === "unknown") went++;
      }
    }
    if (!went) throw new JobError("The email about new answers failed", { retry: false });
  };
