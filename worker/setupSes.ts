// Sets up Amazon SES for this server: what ops/emails.sh runs, inside the worker's container. Every step can be repeated.
//   node worker/setupSes.ts connect <domain>    makes the configuration set, the topic SES reports to and the domain;
//                                               prints "topic", "replies", "files", "sandbox" and a "record" line for
//                                               each DNS record
//   node worker/setupSes.ts subscribe <topic> <https address>   SES's events go to the app from then on
//   node worker/setupSes.ts test <from> <to>    sends one email
// Needs AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY and SES_REGION. Lines are "name<TAB>value…"; a problem goes to stderr.
import { checkSesRecords, systemResolver, type SesIdentity } from "../src/mail/lib/email/domains.ts";
import { createHash } from "node:crypto";
import { s3Headers } from "../src/mail/lib/email/s3.ts";
import { sesClient } from "../src/mail/lib/email/ses.ts";
import { deadQueue, sqsClient } from "../src/mail/lib/email/sqs.ts";
import { signV4 } from "../src/mail/lib/email/sigv4.ts";

const NAME = "agentsendly";
export const EVENTS = ["DELIVERY", "BOUNCE", "COMPLAINT", "REJECT", "DELIVERY_DELAY"];
const env = process.env;
const region = env.SES_REGION?.trim() || "us-east-2";
const creds = { accessKeyId: env.AWS_ACCESS_KEY_ID?.trim() ?? "", secretAccessKey: env.AWS_SECRET_ACCESS_KEY?.trim() ?? "" };

type Answer = { status: number; text: string; code: string };
async function aws(service: "ses" | "sns", method: string, url: string, body = "", type = "application/json"): Promise<Answer> {
  const headers = signV4({ method, url, body, region, service, creds, headers: { "content-type": type } });
  const res = await fetch(url, { method, headers, body: body || undefined, signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  const code = res.headers.get("x-amzn-errortype")?.split(":")[0] ?? /<Code>([^<]+)/.exec(text)?.[1] ?? "";
  return { status: res.status, text, code };
}
/** What Amazon said, in one line. */
const why = (a: Answer) => {
  const said = /<Message>([^<]+)/.exec(a.text)?.[1] ?? /"message"\s*:\s*"([^"]+)/i.exec(a.text)?.[1] ?? a.text.slice(0, 200);
  return `Amazon answered ${a.status}${a.code ? ` ${a.code}` : ""}: ${said}`;
};
/** A call that made something, or found it already made. */
async function ses(method: string, path: string, body?: object): Promise<Answer> {
  const a = await aws("ses", method, `https://email.${region}.amazonaws.com${path}`, body ? JSON.stringify(body) : "");
  if (a.status >= 300 && a.code !== "AlreadyExistsException") throw new Error(why(a));
  return a;
}
const FORM = "application/x-www-form-urlencoded; charset=utf-8";
async function sns(params: Record<string, string>): Promise<string> {
  const a = await aws("sns", "POST", `https://sns.${region}.amazonaws.com/`, new URLSearchParams({ Version: "2010-03-31", ...params }).toString(), FORM);
  if (a.status >= 300) throw new Error(why(a));
  return a.text;
}
/** The older SES API, which has the rules for email coming in. */
async function rules(params: Record<string, string>): Promise<string> {
  // Amazon takes one of these a second.
  await new Promise((r) => setTimeout(r, 1100));
  const a = await aws("ses", "POST", `https://email.${region}.amazonaws.com/`, new URLSearchParams({ Version: "2010-12-01", ...params }).toString(), FORM);
  if (a.status >= 300 && a.code !== "AlreadyExists") throw new Error(why(a));
  return a.text;
}
async function topicFor(name: string): Promise<string> {
  const topic = /<TopicArn>([^<]+)/.exec(await sns({ Action: "CreateTopic", Name: name }))?.[1];
  if (!topic) throw new Error("Amazon made no topic");
  await sns({ Action: "SetTopicAttributes", TopicArn: topic, AttributeName: "Policy", AttributeValue: topicPolicy(topic) });
  return topic;
}
/** Two weeks: long enough to try again after any trouble, and nobody's mail stays there. */
const RAW_DAYS = 14;
/** Who may put emails in the bucket: SES, for this account. Nobody else gets in, and nothing in it is public. */
export function bucketPolicy(bucket: string, account: string): string {
  return JSON.stringify({
    Version: "2012-10-17",
    Statement: [{ Sid: "ses", Effect: "Allow", Principal: { Service: "ses.amazonaws.com" }, Action: "s3:PutObject", Resource: `arn:aws:s3:::${bucket}/*`, Condition: { StringEquals: { "AWS:SourceAccount": account } } }],
  });
}
async function s3(bucket: string, query: string, body: string, type = "application/xml"): Promise<void> {
  const url = `https://${bucket}.s3.${region}.amazonaws.com/${query}`;
  const headers = s3Headers({ method: "PUT", url, body, region, creds, headers: { "content-type": type, "content-md5": createHash("md5").update(body).digest("base64") } });
  const res = await fetch(url, { method: "PUT", headers, body, signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  const code = /<Code>([^<]+)/.exec(text)?.[1] ?? "";
  if (!res.ok && code !== "BucketAlreadyOwnedByYou") throw new Error(why({ status: res.status, text, code }));
}
/** The bucket emails wait in. SNS alone carries up to 150 KB, so without it an email with a photo is sent back. */
async function bucketFor(account: string): Promise<string> {
  const bucket = `${NAME}-inbound-${account}-${region}`;
  const xmlns = 'xmlns="http://s3.amazonaws.com/doc/2006-03-01/"';
  await s3(bucket, "", region === "us-east-1" ? "" : `<CreateBucketConfiguration ${xmlns}><LocationConstraint>${region}</LocationConstraint></CreateBucketConfiguration>`);
  await s3(bucket, "?publicAccessBlock", `<PublicAccessBlockConfiguration ${xmlns}><BlockPublicAcls>true</BlockPublicAcls><IgnorePublicAcls>true</IgnorePublicAcls><BlockPublicPolicy>true</BlockPublicPolicy><RestrictPublicBuckets>true</RestrictPublicBuckets></PublicAccessBlockConfiguration>`);
  await s3(bucket, "?policy", bucketPolicy(bucket, account), "application/json");
  await s3(bucket, "?lifecycle", `<LifecycleConfiguration ${xmlns}><Rule><ID>raw</ID><Filter><Prefix></Prefix></Filter><Status>Enabled</Status><Expiration><Days>${RAW_DAYS}</Days></Expiration></Rule></LifecycleConfiguration>`);
  return bucket;
}

/** What the rule does with an email: into the bucket and tell the topic, or the whole of it to the topic. */
export const ruleAction = (topic: string, bucket: string | null): Record<string, string> =>
  bucket
    ? { "Rule.Actions.member.1.S3Action.BucketName": bucket, "Rule.Actions.member.1.S3Action.ObjectKeyPrefix": "mail/", "Rule.Actions.member.1.S3Action.TopicArn": topic }
    : { "Rule.Actions.member.1.SNSAction.TopicArn": topic, "Rule.Actions.member.1.SNSAction.Encoding": "Base64" };

/** Email to reply.<domain> goes to a topic of its own. Null where this region or account can't take email in. */
async function replies(domain: string): Promise<{ topic: string; files: boolean } | null> {
  try {
    const active = /<Metadata>[\s\S]*?<Name>([^<]+)/.exec(await rules({ Action: "DescribeActiveReceiptRuleSet" }))?.[1];
    // Someone else's rules are in use on this account: left alone.
    if (active && active !== NAME) return null;
    const topic = await topicFor(`${NAME}-replies`);
    await rules({ Action: "CreateReceiptRuleSet", RuleSetName: NAME });
    const rule = (bucket: string | null) => ({ RuleSetName: NAME, "Rule.Name": "replies", "Rule.Enabled": "true", "Rule.ScanEnabled": "true", "Rule.Recipients.member.1": `reply.${domain}`, ...ruleAction(topic, bucket) });
    // Without the bucket first, so a key that can't use S3 still gets replies.
    await rules({ Action: "CreateReceiptRule", ...rule(null) });
    if (!active) await rules({ Action: "SetActiveReceiptRuleSet", RuleSetName: NAME });
    let files = false;
    try {
      const bucket = await bucketFor(topic.split(":")[4] ?? "");
      await rules({ Action: "UpdateReceiptRule", ...rule(bucket) });
      files = true;
    } catch (e) {
      console.error(`Files in replies are off: ${(e as Error).message}`);
    }
    return { topic, files };
  } catch (e) {
    console.error(`Replies are off: ${(e as Error).message}`);
    return null;
  }
}

/** Who may post to the topic: the account itself, and SES for this account only. */
export function topicPolicy(topic: string): string {
  const account = topic.split(":")[4] ?? "";
  return JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      { Sid: "owner", Effect: "Allow", Principal: { AWS: `arn:aws:iam::${account}:root` }, Action: ["sns:Publish", "sns:Subscribe", "sns:GetTopicAttributes", "sns:SetTopicAttributes", "sns:ListSubscriptionsByTopic"], Resource: topic },
      { Sid: "ses", Effect: "Allow", Principal: { Service: "ses.amazonaws.com" }, Action: "sns:Publish", Resource: topic, Condition: { StringEquals: { "AWS:SourceAccount": account } } },
    ],
  });
}

async function connect(domain: string) {
  const account = JSON.parse((await ses("GET", "/v2/email/account")).text) as { ProductionAccessEnabled?: boolean };
  await ses("POST", "/v2/email/configuration-sets", { ConfigurationSetName: NAME });
  const topic = await topicFor(`${NAME}-events`);
  await ses("POST", `/v2/email/configuration-sets/${NAME}/event-destinations`, { EventDestinationName: "app", EventDestination: { Enabled: true, MatchingEventTypes: EVENTS, SnsDestination: { TopicArn: topic } } });
  const client = sesClient({ region, creds, configSet: NAME });
  const mailFrom = `bounce.${domain}`;
  let id: SesIdentity | null = await client.getIdentity(domain);
  // Added by hand in Amazon's console, for example: it's this server's own domain, so it joins our configuration set.
  if (id?.foreign) await ses("PUT", `/v2/email/identities/${encodeURIComponent(domain)}/configuration-set`, { ConfigurationSetName: NAME });
  id ??= await client.createIdentity(domain);
  if (id.mailFrom !== mailFrom) {
    await client.putMailFrom(domain, mailFrom);
    id = (await client.getIdentity(domain)) ?? id;
  }
  const checked = await checkSesRecords(domain, mailFrom, id, region, systemResolver);
  const line = (...x: string[]) => console.log(x.join("\t"));
  line("topic", topic);
  line("sandbox", account.ProductionAccessEnabled ? "no" : "yes");
  const inbound = await replies(domain);
  if (inbound) {
    const host = `inbound-smtp.${region}.amazonaws.com`;
    const mx = await systemResolver.mx(`reply.${domain}`).catch(() => []);
    line("replies", inbound.topic);
    line("files", inbound.files ? "yes" : "no");
    line("record", !mx.length ? "missing" : mx.some((x) => x.exchange.toLowerCase().replace(/\.$/, "") === host) ? "verified" : "wrong", "MX", `reply.${domain}`, `10 ${host}`);
  }
  // Replies can wait; sending can't start without the rest.
  line("ready", checked.status === "verified" ? "yes" : "no");
  for (const r of checked.records) line("record", r.status, r.type, r.name, r.value);
}

/** Events the app can't take for an hour wait in a queue, and the worker hands them over later (deadLetters.ts). */
async function keepMissed(topic: string, subscription: string) {
  const q = deadQueue(topic);
  try {
    if (!q) throw new Error("the topic isn't Amazon's");
    await sqsClient({ region: q.region, creds }).make(q);
    await sns({ Action: "SetSubscriptionAttributes", SubscriptionArn: subscription, AttributeName: "RedrivePolicy", AttributeValue: JSON.stringify({ deadLetterTargetArn: q.arn }) });
    console.log("missed\tyes");
  } catch (e) {
    // Everything else works without it.
    console.error(`Missed events aren't kept: ${(e as Error).message}`);
    console.log("missed\tno");
  }
}

async function subscribe(topic: string, address: string) {
  await sns({ Action: "Subscribe", TopicArn: topic, Protocol: "https", Endpoint: address, ReturnSubscriptionArn: "true" });
  // The app confirms it as soon as Amazon calls; that takes a few seconds.
  for (let i = 0; i < 20; i++) {
    const list = await sns({ Action: "ListSubscriptionsByTopic", TopicArn: topic });
    const mine = list.split("<member>").find((m) => m.includes(`<Endpoint>${address}</Endpoint>`));
    const sub = /<SubscriptionArn>(arn:[^<]+)/.exec(mine ?? "")?.[1];
    if (sub) {
      console.log("subscribed\tyes");
      return keepMissed(topic, sub);
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`${address} didn't confirm the subscription`);
}

async function test(from: string, to: string) {
  const id = await sesClient({ region, creds, configSet: NAME }).send({ from: `AgentSendly <${from}>`, to, subject: "AgentSendly emails are on", html: "<p>This is a test. AgentSendly can send emails.</p>", text: "This is a test. AgentSendly can send emails.", headers: [], tags: { kind: "system" } });
  console.log(`sent\t${id}`);
}

if (process.argv[1]?.endsWith("setupSes.ts")) {
  const [what, a, b] = process.argv.slice(2);
  const run = what === "connect" && a ? connect(a) : what === "subscribe" && a && b ? subscribe(a, b) : what === "test" && a && b ? test(a, b) : null;
  if (!run) {
    console.error("Use: setupSes.ts connect <domain> | subscribe <topic> <address> | test <from> <to>");
    process.exit(2);
  }
  run.catch((e: Error) => {
    console.error(e.message);
    process.exit(1);
  });
}
