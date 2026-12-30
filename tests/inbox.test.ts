// The Inbox's pure half. They prove: a reply is read the same from SNS and from S3, files and thread included; only our
// bucket is ever read; what someone wrote is told apart from the email under it, and nothing they wrote is hidden; an
// answer stays in its thread, quotes what it answers and can't smuggle html or a header; a campaign's Reply-To is the
// Inbox's only when it's on; and SES alone may write to the bucket.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { renderMessage, type Claimed } from "../src/mail/lib/email/render";
import { parseReply } from "../src/mail/lib/email/replies";
import { rawMail, type Raw } from "../src/mail/lib/email/s3";
import { answerSubject, textHtml, writeAnswer } from "../src/mail/lib/inbox/answer";
import { originalHtml } from "../src/mail/lib/inbox/original";
import { splitQuote } from "../src/mail/lib/inbox/quote";
import { takeReply } from "../src/mail/lib/inbox/take";
import { bucketPolicy, ruleAction } from "../worker/setupSes";

const id = randomUUID();
const EMAIL = [
  "From: Ana Ruiz <Ana@X.com>",
  `To: r-${id}@reply.test`,
  "Subject: Re: June news",
  "Message-ID: <b@x.com>",
  "In-Reply-To: <a@amazonses.com>",
  "References: <0@amazonses.com>",
  " <a@amazonses.com>",
  "MIME-Version: 1.0",
  'Content-Type: multipart/mixed; boundary="B"',
  "",
  "--B",
  "Content-Type: text/plain; charset=utf-8",
  "",
  "Here's the photo.",
  "--B",
  "Content-Type: image/png",
  'Content-Disposition: attachment; filename="roof.png"',
  "Content-Transfer-Encoding: base64",
  "",
  Buffer.from("not really a png").toString("base64"),
  "--B--",
  "",
].join("\r\n");
const pass = { status: "PASS" };
const receipt = { recipients: [`r-${id}@Reply.Test`], spamVerdict: pass, virusVerdict: pass, dmarcVerdict: pass };
const note = (more: object) => ({ Message: JSON.stringify({ notificationType: "Received", receipt, ...more }) });
const s3Note = (r: object = {}) => note({ receipt: { ...receipt, action: { type: "S3", bucketName: "agentsendly-inbound-1", objectKey: "mail/k1" }, ...r } });
const bucket = (bytes: Uint8Array | null): Raw => ({ get: async () => bytes, remove: async () => {} });

test("a reply reads the same whether it came whole or waits in the bucket", async () => {
  const whole = await parseReply(note({ content: Buffer.from(EMAIL).toString("base64") }), "reply.test");
  const kept = await parseReply(s3Note(), "reply.test", bucket(Buffer.from(EMAIL)));
  assert.deepEqual({ ...kept, at: null }, whole);
  assert.deepEqual(kept!.at, { bucket: "agentsendly-inbound-1", key: "mail/k1" });
  const r = whole!;
  assert.deepEqual([r.sends, r.reply.from, r.reply.from_name, r.reply.text.trim(), r.reply.verified], [[id], "ana@x.com", "Ana Ruiz", "Here's the photo.", true]);
  assert.equal(r.refs, "<0@amazonses.com> <a@amazonses.com>");
  assert.deepEqual(r.files.map((f) => [f.name, f.type, Buffer.from(f.content).toString()]), [["roof.png", "image/png", "not really a png"]]);
  // The webhook still gets names and sizes alone.
  assert.deepEqual(r.reply.attachments, [{ filename: "roof.png", type: "image/png", size: 16 }]);
});

test("a virus, someone else's address and an email that's gone are left out; a bucket that can't be read is tried again", async () => {
  assert.equal(await parseReply(s3Note({ virusVerdict: { status: "FAIL" } }), "reply.test", bucket(Buffer.from(EMAIL))), null);
  assert.equal(await parseReply(s3Note({ recipients: ["r-1@reply.test", `r-${id}@else.test`] }), "reply.test", bucket(Buffer.from(EMAIL))), null);
  assert.equal(await parseReply(s3Note(), "reply.test", bucket(null)), null);
  await assert.rejects(parseReply(s3Note(), "reply.test", null));
  const only = Buffer.from("From: a@x.com\r\nSubject: Hi\r\nContent-Type: text/html\r\n\r\n<p>Only <b>html</b></p>");
  assert.match((await parseReply(s3Note(), "reply.test", bucket(only)))!.reply.text, /Only html/);
});

test("only our own bucket is read, signed, and a missing email is no error", async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const answer = (status: number) => (async (url: string, init: RequestInit) => (calls.push({ url, init }), new Response(status === 200 ? "hi" : "", { status }))) as unknown as typeof fetch;
  const env = { AWS_ACCESS_KEY_ID: "AK", AWS_SECRET_ACCESS_KEY: "s", SES_REGION: "us-east-1" } as unknown as NodeJS.ProcessEnv;
  assert.equal(rawMail({} as NodeJS.ProcessEnv), null);
  const p = { bucket: "agentsendly-inbound-1", key: "mail/k1" };
  assert.equal(Buffer.from((await rawMail(env, answer(200))!.get(p))!).toString(), "hi");
  assert.equal(calls[0]!.url, "https://agentsendly-inbound-1.s3.us-east-1.amazonaws.com/mail/k1");
  const h = calls[0]!.init.headers as Record<string, string>;
  assert.match(h.Authorization!, /\/us-east-1\/s3\/aws4_request, SignedHeaders=host;x-amz-content-sha256;x-amz-date/);
  assert.equal(await rawMail(env, answer(404))!.get(p), null);
  await assert.rejects(rawMail(env, answer(500))!.get(p));
  for (const bad of [{ ...p, bucket: "someone-else" }, { ...p, bucket: "agentsendly-x.evil.com/" }, { ...p, key: "../x" }, { ...p, key: "a?b=1" }]) await assert.rejects(rawMail(env, answer(200))!.get(bad), /our bucket/);
  assert.equal(calls.length, 3);
});

test("files go to the workspace's folder, in the same place each time, and away again when nothing was kept", async () => {
  const r = (await parseReply(s3Note(), "reply.test", bucket(Buffer.from(EMAIL))))!;
  const db = (ws: string | null, kept: boolean) => {
    const up: string[] = [];
    const gone: string[] = [];
    const took: { p_kept: { files: { path: string }[] } }[] = [];
    const files = { upload: async (path: string, _: unknown, o: { contentType: string }) => (assert.equal(o.contentType, "application/octet-stream"), up.push(path), { error: null }), remove: async (p: string[]) => (gone.push(...p), { error: null }) };
    const rpc = async (name: string, args: never) => (name === "inbox_wants" ? { data: ws, error: null } : (took.push(args), { data: { told: 1, kept }, error: null }));
    return { up, gone, took, client: { rpc, storage: { from: () => files } } as never };
  };
  const [a, b, off] = [db("ws", true), db("ws", false), db(null, false)];
  assert.equal(await takeReply(a.client, id, "sns-1", r), 1);
  await takeReply(b.client, id, "sns-2", r);
  await takeReply(off.client, id, "sns-1", r);
  assert.match(a.up[0]!, /^ws\/[0-9a-f]{32}\/0$/);
  assert.deepEqual([a.up, a.gone, a.took[0]!.p_kept.files[0]!.path], [b.up, [], a.up[0]]);
  assert.deepEqual([b.gone, off.up, off.took[0]!.p_kept.files], [b.up, [], []]);
});

test("their words come apart from the email under them, and nothing they wrote is hidden", () => {
  const cases: [string, string, boolean][] = [
    ["Yes please!\n\nOn Tue, Dec 30, 2026 at 10:01 AM Juniper <hi@juniper.co> wrote:\n> June news\n> more", "Yes please!", true],
    ["Ja, gern.\r\n\r\nAm 30.12.2026 um 10:01 schrieb Juniper <hi@juniper.co>:\r\n> Neues", "Ja, gern.", true],
    ["Oui\n\nLe mar. 30 déc. 2026 à 10:01, Juniper <hi@juniper.co>\na écrit :\n\n> Bonjour", "Oui", true],
    ["Thanks\n\n-----Original Message-----\nFrom: Juniper", "Thanks", true],
    ["Fine by me.\n\nFrom: Juniper <hi@juniper.co>\nSent: Tuesday\nTo: Ana\nSubject: June", "Fine by me.", true],
    ["Fine.\n\n> old\n> older\n", "Fine.", true],
    ["> what about Friday?\nFriday works.", "> what about Friday?\nFriday works.", false],
    ["On Monday I wrote: nothing.\nSo call me.", "On Monday I wrote: nothing.\nSo call me.", false],
    ["> only a quote", "> only a quote", false],
    ["Plain words.", "Plain words.", false],
  ];
  for (const [text, body, quoted] of cases) {
    const r = splitQuote(text);
    assert.equal(r.body, body);
    assert.equal(!!r.quoted, quoted, text);
  }
  const t = Date.now();
  splitQuote(`On ${"a ".repeat(50_000)}`);
  splitQuote("On x\n".repeat(20_000));
  assert.ok(Date.now() - t < 2000, "a long text takes no time");
});

test("an email shown as it came can't fetch anything or loosen the rule", () => {
  const h = originalHtml('<meta http-equiv="Content-Security-Policy" content="img-src *"><meta http-equiv=refresh content="0;url=https://x.co"><img src="https://x.co/a.gif">');
  assert.equal(h.match(/http-equiv/g)!.length, 1);
  assert.match(h, /^<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:;/);
});

test("an answer stays in its thread and quotes what it answers", () => {
  const last = { from: "ana@x.com", from_name: "Ana <b>", subject: "RE: Re: June news", text: "When?\n\nOn Tue, Juniper wrote:\n> June", at: "2026-12-30T10:00:00Z", header_id: "<b@x.com>\r\nBcc: evil@x.com", refs: "<0@a> <a@a>" };
  const a = writeAnswer(" On Friday. See https://x.co/a?b=1&c=2.\n<script>hi</script> ", last, "");
  assert.equal(a.subject, "Re: June news");
  assert.deepEqual(a.headers, { "In-Reply-To": "<b@x.com>", References: "<0@a> <a@a> <b@x.com>" });
  assert.equal(a.text, "On Friday. See https://x.co/a?b=1&c=2.\n<script>hi</script>\n\nOn December 30, 2026, Ana <b> wrote:\n> When?");
  assert.match(a.html, /<a href="https:\/\/x\.co\/a\?b=1&amp;c=2">[^<]+<\/a>\.<br>&lt;script&gt;/);
  assert.ok(!/<script|<b>/.test(a.html));
  const many = writeAnswer("Hi", { ...last, refs: Array.from({ length: 200 }, (_, i) => `<${i}@example.com>`).join(" ") }, "");
  assert.ok(many.headers.References!.length < 998 && many.headers.References!.endsWith("<199@example.com> <b@x.com>"));
  assert.deepEqual(writeAnswer("Hi", { ...last, header_id: "nonsense" }, "").headers, {});
  assert.deepEqual([writeAnswer("Hi", null, "June news").subject, writeAnswer("Hi", null, "June").text, answerSubject("")], ["Re: June news", "Hi", "Re: your message"]);
  assert.equal(textHtml("a\nb"), "a<br>b");
});

test("a campaign's answers come to the Inbox only when it's on and this server takes email in", () => {
  const m = { id, to: "ana@x.com", email_id: "e", kind: "broadcast", marketing: true, subject: "S", preheader: null, html: "<p>x</p>", text: "x", links: [], from_name: "J", from_email: "hi@j.co", reply_to: "team@j.co", address: "x", topic: null, mail_from: null, per_second: 1 } as Claimed;
  const o = { base: "https://app.test", secret: "s".repeat(40) };
  const to = (inbox: boolean | undefined, replyDomain?: string) => renderMessage({ ...m, inbox }, { ...o, replyDomain }).replyTo;
  assert.deepEqual([to(true, "reply.test"), to(true), to(false, "reply.test"), to(undefined, "reply.test")], [`r-${id}@reply.test`, "team@j.co", "team@j.co", "team@j.co"]);
});

test("SES alone writes to the bucket, and without one the topic gets the whole email", () => {
  const s = (JSON.parse(bucketPolicy("agentsendly-inbound-1", "123")) as { Statement: object[] }).Statement;
  assert.deepEqual(s, [{ Sid: "ses", Effect: "Allow", Principal: { Service: "ses.amazonaws.com" }, Action: "s3:PutObject", Resource: "arn:aws:s3:::agentsendly-inbound-1/*", Condition: { StringEquals: { "AWS:SourceAccount": "123" } } }]);
  assert.equal(ruleAction("t", null)["Rule.Actions.member.1.SNSAction.TopicArn"], "t");
  assert.equal(ruleAction("t", "b")["Rule.Actions.member.1.S3Action.TopicArn"], "t");
});
