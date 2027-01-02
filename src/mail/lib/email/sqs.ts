// The queue events from Amazon wait in when the app couldn't take them: SNS tries for about an hour, then puts the event
// here (its dead-letter queue) for two weeks. worker/setupSes.ts makes it and worker/jobs/deadLetters.ts empties it.
// Calls: AWS's SQS API reference, JSON protocol.
import { signV4, type Creds } from "./sigv4.ts";

export const DEAD_QUEUE = "agentsendly-dead";
const KEEP_S = 14 * 86_400;
const TIMEOUT_MS = 20_000;

export class SqsError extends Error {
  readonly code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
  /** There's no such queue, or the key may not use it: this server wasn't set up for it. */
  get off(): boolean {
    return /NonExistentQueue|QueueDoesNotExist|AccessDenied/.test(this.code);
  }
}

export type QueueMessage = { MessageId: string; ReceiptHandle: string; Body: string };

/** The queue of the account a topic belongs to. Null when the topic isn't an address of Amazon's. */
export function deadQueue(topic: string): { url: string; arn: string; region: string } | null {
  const m = /^arn:aws:sns:([a-z0-9-]+):(\d{12}):/.exec(topic);
  if (!m) return null;
  return { region: m[1]!, url: `https://sqs.${m[1]}.amazonaws.com/${m[2]}/${DEAD_QUEUE}`, arn: `arn:aws:sqs:${m[1]}:${m[2]}:${DEAD_QUEUE}` };
}

/** Who may put events there: SNS, for these topics only. */
export const deadQueuePolicy = (arn: string, account: string): string =>
  JSON.stringify({
    Version: "2012-10-17",
    Statement: [{ Sid: "sns", Effect: "Allow", Principal: { Service: "sns.amazonaws.com" }, Action: "sqs:SendMessage", Resource: arn, Condition: { ArnLike: { "aws:SourceArn": `arn:aws:sns:*:${account}:agentsendly-*` } } }],
  });

export function sqsClient(o: { region: string; creds: Creds; fetchFn?: typeof fetch }) {
  const url = `https://sqs.${o.region}.amazonaws.com/`;
  const call = async <T>(action: string, body: object): Promise<T> => {
    const text = JSON.stringify(body);
    const headers = signV4({ method: "POST", url, body: text, region: o.region, service: "sqs", creds: o.creds, headers: { "content-type": "application/x-amz-json-1.0", "x-amz-target": `AmazonSQS.${action}` } });
    const res = await (o.fetchFn ?? fetch)(url, { method: "POST", headers, body: text, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const said = await res.text();
    let j: { __type?: string; message?: string; Message?: string } = {};
    try {
      j = said ? (JSON.parse(said) as typeof j) : {};
    } catch {
      if (res.ok) throw new SqsError("SQS answered with something that isn't JSON", "");
    }
    if (!res.ok) throw new SqsError(`SQS answered ${res.status}: ${j.message ?? j.Message ?? said.slice(0, 200)}`, j.__type ?? "");
    return j as T;
  };
  return {
    /** Makes the queue, or brings one that's there up to date. */
    async make(q: { url: string; arn: string }): Promise<void> {
      await call("CreateQueue", { QueueName: DEAD_QUEUE });
      await call("SetQueueAttributes", { QueueUrl: q.url, Attributes: { MessageRetentionPeriod: String(KEEP_S), Policy: deadQueuePolicy(q.arn, q.arn.split(":")[4]!) } });
    },
    /** Up to 10, kept from other readers for 5 minutes. */
    async take(queue: string): Promise<QueueMessage[]> {
      return (await call<{ Messages?: QueueMessage[] }>("ReceiveMessage", { QueueUrl: queue, MaxNumberOfMessages: 10, VisibilityTimeout: 300 })).Messages ?? [];
    },
    async remove(queue: string, receipt: string): Promise<void> {
      await call("DeleteMessage", { QueueUrl: queue, ReceiptHandle: receipt });
    },
  };
}
