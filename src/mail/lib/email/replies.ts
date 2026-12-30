// Replies to our emails. A send with `replies`, or any campaign or automation email with the Inbox on, has the Reply-To
// r-<send id>@REPLY_DOMAIN. Amazon SES receives that domain's mail and posts to SES_REPLY_TOPIC_ARN, whose SNS messages
// come to /api/email/replies: with the email inside, or with where it is in S3 (s3.ts), which has room for files. The send's id is random and only its reader has it, so it's what says which
// send this answers. Who a reply is from is only what the email says, so SES's own checks go along with it.

import PostalMime, { type Email } from "postal-mime";
import { htmlToText } from "../design/email/html.ts";
import { isUuid } from "../uuid.ts";
import type { Raw, S3Place } from "./s3.ts";
import type { SnsMessage } from "./sns.ts";

type Verdict = { status?: string };
type Received = {
  notificationType?: string;
  receipt?: { recipients?: string[]; spamVerdict?: Verdict; virusVerdict?: Verdict; spfVerdict?: Verdict; dkimVerdict?: Verdict; dmarcVerdict?: Verdict; action?: { type?: string; bucketName?: string; objectKey?: string } };
  content?: string;
};

export type Reply = {
  from: string | null;
  from_name: string | null;
  subject: string;
  text: string;
  html: string | null;
  message_id: string | null;
  /** An out-of-office note or another automatic answer. */
  auto: boolean;
  spam: boolean;
  /** SES's DMARC check passed, so the From address is real. */
  verified: boolean;
  attachments: { filename: string | null; type: string; size: number }[];
};

/** A file that came with a reply. Its content goes to the Inbox alone. */
export type ReplyFile = { name: string; type: string; size: number; content: Uint8Array };
export type Parsed = {
  sends: string[];
  reply: Reply;
  /** The Message-IDs before this one, for the answer's References. */
  refs: string;
  files: ReplyFile[];
  /** Where it is in S3, to delete once it's kept. */
  at: S3Place | null;
};

const TEXT_MAX = 100_000;
const HTML_MAX = 200_000;
const LINE_MAX = 500;
const REFS_MAX = 4000;
const FILES_MAX = 50;

/** The send a reply address belongs to: "r-<uuid>@reply.acme.com". */
export function sendOf(address: string, domain: string): string | null {
  const [local, host, more] = address.trim().toLowerCase().split("@");
  if (more !== undefined || host !== domain.toLowerCase() || !local?.startsWith("r-")) return null;
  const id = local.slice(2);
  return isUuid(id) ? id : null;
}

const headerOf = (e: Email, name: string) => e.headers.find((h) => h.key === name)?.value.trim().toLowerCase() ?? "";

/** The sends an SES notification answers, and the reply. Null when it isn't a reply, it carries a virus, or it's gone from S3. */
export async function parseReply(m: Pick<SnsMessage, "Message">, domain: string, raw: Raw | null = null): Promise<Parsed | null> {
  let r: Received;
  try {
    r = JSON.parse(m.Message) as Received;
  } catch {
    return null;
  }
  const { bucketName: bucket, objectKey: key } = r.receipt?.action ?? {};
  const at = bucket && key ? { bucket, key } : null;
  if (r.notificationType !== "Received" || (typeof r.content !== "string" && !at) || r.receipt?.virusVerdict?.status === "FAIL") return null;
  const sends = [...new Set((r.receipt?.recipients ?? []).flatMap((a) => sendOf(a, domain) ?? []))];
  if (!sends.length) return null;
  let email: string | Uint8Array | null;
  if (typeof r.content === "string") {
    // The rule's encoding is UTF-8 or Base64, and the notification doesn't say which: an email has colons, base64 never does.
    email = r.content.includes(":") ? r.content : Buffer.from(r.content, "base64");
  } else {
    if (!raw) throw new Error("Amazon's key isn't set, so the email can't be read");
    email = await raw.get(at!);
  }
  if (!email) return null;
  const e = await PostalMime.parse(email);
  const files = e.attachments.map((a) => ({ name: a.filename?.trim() || "File", type: a.mimeType, content: typeof a.content === "string" ? new TextEncoder().encode(a.content) : new Uint8Array(a.content) }));
  const auto = headerOf(e, "auto-submitted");
  return {
    sends,
    refs: (e.references ?? e.inReplyTo ?? "").replace(/\s+/g, " ").trim().slice(-REFS_MAX),
    files: files.slice(0, FILES_MAX).map((f) => ({ ...f, size: f.content.byteLength })),
    at,
    reply: {
      from: e.from?.address?.toLowerCase() || null,
      from_name: e.from?.name?.slice(0, LINE_MAX) || null,
      subject: (e.subject ?? "").slice(0, LINE_MAX),
      text: (e.text ?? (e.html ? htmlToText(e.html) : "")).slice(0, TEXT_MAX),
      html: e.html?.slice(0, HTML_MAX) ?? null,
      message_id: e.messageId?.slice(0, LINE_MAX) ?? null,
      auto: (!!auto && auto !== "no") || ["bulk", "junk", "auto_reply"].includes(headerOf(e, "precedence")),
      spam: r.receipt?.spamVerdict?.status === "FAIL",
      verified: r.receipt?.dmarcVerdict?.status === "PASS",
      attachments: e.attachments.map((a, i) => ({ filename: a.filename, type: a.mimeType, size: files[i]!.content.byteLength })),
    },
  };
}
