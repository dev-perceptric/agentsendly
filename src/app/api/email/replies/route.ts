import { rawMail } from "@/mail/lib/email/s3";
import { takeReply } from "@/mail/lib/inbox/take";
import { parseReply } from "@/mail/lib/email/replies";
import { checkSns, SUBSCRIBE_HOST, type SnsMessage } from "@/mail/lib/email/sns";
import { serviceClient } from "@/mail/lib/serviceClient";
import { publicMessage } from "@/mail/lib/http";

const MAX = 1_000_000;

// Replies to our emails, from Amazon SES through SNS. Checked like SES's other events (/api/email/ses), against its own
// topic. Each reply goes once to the workspace's email.replied webhooks and to its Inbox (takeReply); the SNS message id
// tells a repeat from a new one.
export async function POST(request: Request) {
  const topic = process.env.SES_REPLY_TOPIC_ARN?.trim();
  const domain = process.env.REPLY_DOMAIN?.trim();
  const db = serviceClient();
  if (!topic || !domain || !db) return Response.json({ error: "Not set up." }, { status: 503 });
  const raw = await request.text();
  if (raw.length > MAX) return Response.json({ error: "Too large." }, { status: 413 });
  let m: SnsMessage;
  try {
    m = JSON.parse(raw) as SnsMessage;
  } catch {
    return Response.json({ error: "Not JSON." }, { status: 400 });
  }
  const bad = await checkSns(m, topic).catch((e: Error) => `Couldn't check the signature: ${e.message}`);
  if (bad) return Response.json({ error: bad }, { status: 403 });
  if (m.Type === "SubscriptionConfirmation") {
    if (!m.SubscribeURL || !SUBSCRIBE_HOST.test(m.SubscribeURL)) return Response.json({ error: "Bad subscribe address." }, { status: 400 });
    const res = await fetch(m.SubscribeURL, { signal: AbortSignal.timeout(10_000) }).catch(() => null);
    return res?.ok ? Response.json({ ok: true }) : Response.json({ error: "Couldn't confirm." }, { status: 502 });
  }
  if (m.Type !== "Notification") return Response.json({ ok: true });
  try {
    const raw = rawMail();
    const r = await parseReply(m, domain, raw);
    if (!r) return Response.json({ ok: true, ignored: true });
    const told = await Promise.all(r.sends.map((id) => takeReply(db, id, m.MessageId, r)));
    // Everything we keep is kept, so Amazon's copy can go. Left behind, it goes by itself.
    if (r.at) await raw?.remove(r.at).catch(() => {});
    return Response.json({ ok: true, told: told.reduce((n, d) => n + d, 0) });
  } catch (e) {
    // A 500, so SNS sends it again.
    return Response.json({ error: publicMessage(e) }, { status: 500 });
  }
}
