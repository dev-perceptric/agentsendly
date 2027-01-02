// Events Amazon couldn't hand to the app (it was down for over an hour, say) are handed over again, by the same door they
// missed, where each is checked as always and counts once. What the app still won't take stays in the queue for the next
// look, and the people who run AgentSendly hear of it.
import { call, type Rpc } from "../../src/mail/lib/jobs.ts";
import { deadQueue, SqsError, sqsClient } from "../../src/mail/lib/email/sqs.ts";

const ROUNDS = 20;
const OFF_MS = 3_600_000;
const TIMEOUT_MS = 30_000;

export type DeadDeps = { queue: ReturnType<typeof sqsClient>; url: string; /** Each topic and the app's address for it. */ doors: Map<string, string>; fetchFn?: typeof fetch; log: (m: string, x?: Record<string, unknown>) => void; now?: () => number };

export function deadFromEnv(env: NodeJS.ProcessEnv, app: string, log: DeadDeps["log"]): DeadDeps | null {
  const events = env.SES_SNS_TOPIC_ARN?.trim() ?? "";
  const q = deadQueue(events);
  const [id, secret] = [env.AWS_ACCESS_KEY_ID?.trim(), env.AWS_SECRET_ACCESS_KEY?.trim()];
  if (!q || !id || !secret) return null;
  const doors = new Map([[events, `${app}/api/email/ses`]]);
  const replies = env.SES_REPLY_TOPIC_ARN?.trim();
  if (replies) doors.set(replies, `${app}/api/email/replies`);
  return { queue: sqsClient({ region: q.region, creds: { accessKeyId: id, secretAccessKey: secret, sessionToken: env.AWS_SESSION_TOKEN?.trim() || undefined } }), url: q.url, doors, log };
}

export function deadLetters(rpc: Rpc, d: DeadDeps | null): () => Promise<void> {
  const now = d?.now ?? Date.now;
  let offUntil = 0;
  const handOver = async (body: string): Promise<string | null> => {
    let topic: unknown;
    try {
      topic = (JSON.parse(body) as { TopicArn?: unknown }).TopicArn;
    } catch {
      return "not an event";
    }
    const door = d!.doors.get(String(topic));
    if (!door) return "another topic";
    const res = await (d!.fetchFn ?? fetch)(door, { method: "POST", headers: { "content-type": "text/plain; charset=UTF-8" }, body, signal: AbortSignal.timeout(TIMEOUT_MS) }).catch((e: Error) => e);
    if (res instanceof Error) return "no answer";
    await res.body?.cancel();
    return res.ok ? null : `answered ${res.status}`;
  };
  return async () => {
    if (!d || now() < offUntil) return;
    let back = 0;
    let why: string | null = null;
    for (let i = 0; i < ROUNDS && !why; i++) {
      let got;
      try {
        got = await d.queue.take(d.url);
      } catch (e) {
        if (!(e instanceof SqsError) || !e.off) throw e;
        // No queue on this server: look again in an hour.
        offUntil = now() + OFF_MS;
        return;
      }
      if (!got.length) break;
      for (const m of got) {
        const no = await handOver(m.Body);
        if (no) {
          why = no;
          continue;
        }
        await d.queue.remove(d.url, m.ReceiptHandle);
        back++;
      }
    }
    if (back) d.log("events handed over again", { events: back });
    if (why) await call(rpc, "ops_fail", { p_kind: "sns", p_name: "Events from Amazon", p_code: why });
  };
}
