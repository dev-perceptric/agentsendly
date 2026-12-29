import { checkSns, parseSesEvent, SUBSCRIBE_HOST, type SnsMessage } from "@/mail/lib/email/sns";
import { serviceClient } from "@/mail/lib/serviceClient";
import { dbError } from "@/mail/lib/errors";
import { publicMessage } from "@/mail/lib/http";

// Amazon SES's email events through SNS (docs/ses-plan.md). Each message is checked against Amazon's certificate and
// our topic (SES_SNS_TOPIC_ARN) before anything changes; a subscription is confirmed only for that topic. SNS retries
// anything that isn't 2xx, and email_event_apply counts each event once (the SNS message id).
export async function POST(request: Request) {
  const topic = process.env.SES_SNS_TOPIC_ARN?.trim();
  const db = serviceClient();
  if (!topic || !db) return Response.json({ error: "Not set up." }, { status: 503 });
  const raw = await request.text();
  if (raw.length > 256_000) return Response.json({ error: "Too large." }, { status: 413 });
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

  const event = parseSesEvent(m);
  if (!event) return Response.json({ ok: true, ignored: true });
  const { data, error } = await db.rpc("email_event_apply", { p_event: event });
  // A 500, so the sender tries the event again; the details go to the log under the answer's ref.
  if (error) return Response.json({ error: publicMessage(dbError(error)) }, { status: 500 });
  return Response.json({ ok: true, result: data });
}
