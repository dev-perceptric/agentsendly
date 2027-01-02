// The parts that keep AgentSendly up: health answers, size limits on what comes in, one subscription each, events from
// Amazon that missed the app, and a deploy that goes back when it should.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { alreadyPaying, whichCounts } from "../src/lib/billingGuard";
import { sendingOf, type WorkerHealth } from "../src/lib/ops";
import { anyJson, jsonBody, TOO_BIG } from "../src/mail/lib/body";
import { refuseSns, type SnsMessage } from "../src/mail/lib/email/sns";
import { deadQueue, deadQueuePolicy, SqsError, sqsClient } from "../src/mail/lib/email/sqs";
import { jobLoop, type Job } from "../src/mail/lib/jobs";
import { readLimited, readUpTo } from "../src/mail/lib/readLimited";
import { Beat, GIVE_UP_MS } from "../worker/beat";
import { deadLetters, type DeadDeps } from "../worker/jobs/deadLetters";
import { sesState, sesWatch } from "../worker/jobs/sesWatch";

const ROOT = join(import.meta.dirname, "..");

test("email counts as going out only with a live worker, no long wait and Amazon's yes", () => {
  const w = (o: Partial<WorkerHealth> = {}): WorkerHealth => ({ beat_s: 10, info: { ses: "ok" }, waiting: { send: 2, webhook_deliver: 900 }, ...o });
  assert.equal(sendingOf(w()).ok, true);
  assert.equal(sendingOf(w({ info: { ses: "nearly_full" } })).ok, true);
  for (const bad of [null, w({ beat_s: null }), w({ beat_s: 121 }), w({ waiting: { send: 301 } }), w({ info: { ses: "paused" } }), w({ info: { ses: "full" } }), w({ info: { ses: "key" } })]) assert.equal(sendingOf(bad).ok, false, JSON.stringify(bad));
});

test("the worker is healthy once a beat got through, not after 90 quiet seconds, and gives up after 5 minutes", () => {
  let t = 0;
  const b = new Beat(() => t);
  assert.deepEqual(b.state(), { ok: false, giveUp: false, lastBeatSecondsAgo: null });
  b.ok();
  t = 90_000;
  assert.equal(b.state().ok, true);
  t = 91_000;
  assert.deepEqual([b.state().ok, b.state().giveUp], [false, false]);
  t = GIVE_UP_MS + 1;
  assert.equal(b.state().giveUp, true);
});

/** A body that never ends, and how much of it was read. */
function endless(size = 1000) {
  const o = { read: 0, closed: false };
  const body = new ReadableStream<Uint8Array>({ pull: (c) => (c.enqueue(new Uint8Array(size).fill(97)), void (o.read += size)), cancel: () => void (o.closed = true) });
  return { o, res: new Response(body) };
}

test("what comes in is read up to its limit and no further, whatever its length says", async () => {
  const a = endless();
  assert.equal(await readLimited(a.res, 5000), null);
  assert.ok(a.o.read <= 8000 && a.o.closed, String(a.o.read));
  const b = endless();
  const head = await readUpTo(b.res, 2048);
  assert.deepEqual([head.bytes.length, head.more, b.o.closed], [2048, true, true]);
  assert.equal((await readLimited(new Response("abc"), 3))?.length, 3);
  assert.equal(await readLimited(new Response("abcd"), 3), null);
  assert.equal((await readLimited(new Response(null), 3))?.length, 0);
  const post = (body: string) => new Request("https://x.test", { method: "POST", body });
  assert.equal(await anyJson(post(`"${"a".repeat(50)}"`), 20), TOO_BIG);
  assert.equal(await anyJson(post("{"), 20), undefined);
  assert.deepEqual(await anyJson(post("[1]"), 20), [1]);
  assert.equal(await jsonBody(post(`{"a":"${"a".repeat(50)}"}`), 20), null);
});

test("an event whose certificate can't be had is asked for again; a wrong one isn't", async () => {
  const topic = "arn:aws:sns:us-east-1:123456789012:agentsendly-events";
  const m = { Type: "Notification", MessageId: "1", TopicArn: topic, Message: "{}", Timestamp: "t", Signature: "x", SignatureVersion: "2", SigningCertURL: "https://sns.us-east-1.amazonaws.com/never-cached.pem" } as SnsMessage;
  const log = console.error;
  console.error = () => {};
  try {
    const down = await refuseSns(m, topic, async () => {
      throw new Error("timeout");
    });
    assert.equal(down?.status, 503);
  } finally {
    console.error = log;
  }
  assert.equal((await refuseSns({ ...m, TopicArn: "other" }, topic))?.status, 403);
  assert.equal((await refuseSns(m, topic, async () => "not a certificate"))?.status, 403);
});

test("Amazon pausing, reviewing or filling up is told once, and again after 6 hours", async () => {
  const fine = { sending: true, enforcement: "HEALTHY", quota: { max: 100, used: 10 } };
  assert.equal(sesState(fine), "ok");
  assert.equal(sesState({ ...fine, quota: null }), "ok");
  assert.equal(sesState({ ...fine, sending: false }), "paused");
  assert.equal(sesState({ ...fine, enforcement: "SHUTDOWN" }), "paused");
  assert.equal(sesState({ ...fine, enforcement: "PROBATION" }), "review");
  assert.equal(sesState({ ...fine, quota: { max: 100, used: 90 } }), "nearly_full");
  assert.equal(sesState({ ...fine, quota: { max: 100, used: 100 } }), "full");
  let t = 0;
  let now = { ...fine, sending: false };
  const told: unknown[] = [];
  const w = sesWatch(async (fn, a) => (told.push([fn, a.p_kind]), { data: null, error: null }), { account: async () => now }, () => t);
  await w.look();
  await w.look();
  assert.deepEqual([told.length, w.state()], [1, "paused"]);
  t = 6 * 3_600_000;
  await w.look();
  assert.equal(told.length, 2);
  now = fine;
  await w.look();
  assert.deepEqual([told.length, w.state()], [2, "ok"]);
  const gone = sesWatch(async () => ({ data: null, error: null }), { account: async () => Promise.reject(Object.assign(new Error("no"), { code: "UnrecognizedClientException" })) });
  await gone.look();
  assert.equal(gone.state(), "key");
});

test("events that missed the app go back through its own door, and only leave the queue when it took them", async () => {
  const events = "arn:aws:sns:us-east-1:123456789012:agentsendly-events";
  const q = deadQueue(events)!;
  assert.deepEqual(q, { region: "us-east-1", url: "https://sqs.us-east-1.amazonaws.com/123456789012/agentsendly-dead", arn: "arn:aws:sqs:us-east-1:123456789012:agentsendly-dead" });
  assert.equal(deadQueue("x"), null);
  assert.match(deadQueuePolicy(q.arn, "123456789012"), /arn:aws:sns:\*:123456789012:agentsendly-\*/);
  const body = (topic: string, id: string) => ({ MessageId: id, ReceiptHandle: `r-${id}`, Body: JSON.stringify({ TopicArn: topic, MessageId: id }) });
  let waiting = [body(events, "a"), body(events, "b"), body("arn:other", "c")];
  const removed: string[] = [];
  const posted: string[] = [];
  const failures: unknown[] = [];
  const d: DeadDeps = {
    queue: { make: async () => {}, take: async () => waiting, remove: async (_q, r) => void removed.push(r) },
    url: q.url,
    doors: new Map([[events, "https://app.test/api/email/ses"]]),
    fetchFn: (async (u: string, i: RequestInit) => (posted.push(u), new Response(null, { status: String(i.body).includes('"b"') ? 500 : 200 }))) as unknown as typeof fetch,
    log: () => {},
  };
  await deadLetters(async (_fn, a) => (failures.push(a.p_code), { data: null, error: null }), d)();
  assert.deepEqual(removed, ["r-a"]);
  assert.deepEqual(posted, ["https://app.test/api/email/ses", "https://app.test/api/email/ses"]);
  assert.equal(failures.length, 1);
  // A server without the queue: quiet, and it doesn't ask again for an hour.
  let asked = 0;
  waiting = [];
  const off = deadLetters(async () => assert.fail("no failure"), { ...d, queue: { ...d.queue, take: async () => (asked++, Promise.reject(new SqsError("no", "com.amazonaws.sqs#QueueDoesNotExist"))) } });
  await off();
  await off();
  assert.equal(asked, 1);
  const calls: [string, string][] = [];
  const c = sqsClient({ region: "us-east-1", creds: { accessKeyId: "a", secretAccessKey: "b" }, fetchFn: (async (_u: string, i: { headers: Record<string, string>; body: string }) => (calls.push([i.headers["x-amz-target"]!, i.body]), new Response("{}"))) as unknown as typeof fetch });
  await c.make(q);
  assert.deepEqual(calls.map((x) => x[0]), ["AmazonSQS.CreateQueue", "AmazonSQS.SetQueueAttributes"]);
});

test("nobody starts a second subscription, and an open checkout is closed before a new one", async () => {
  const closed: string[] = [];
  const s = (subs: object[]) => ({ subscriptions: { list: async () => ({ data: subs }) }, checkout: { sessions: { list: async () => ({ data: [{ id: "cs_1" }] }), expire: async (id: string) => void closed.push(id) } } }) as unknown as Parameters<typeof alreadyPaying>[0];
  assert.equal((await alreadyPaying(s([{ id: "old", status: "canceled" }, { id: "sub_1", status: "past_due" }]), "cus"))?.id, "sub_1");
  assert.deepEqual(closed, []);
  assert.equal(await alreadyPaying(s([{ id: "old", status: "canceled" }]), "cus"), null);
  assert.deepEqual(closed, ["cs_1"]);
  const sub = (id: string, status: string) => ({ id, status });
  assert.deepEqual(whichCounts(null, sub("b", "active")), { use: "next", twice: false });
  assert.deepEqual(whichCounts(sub("a", "canceled"), sub("b", "active")), { use: "next", twice: false });
  assert.deepEqual(whichCounts(sub("a", "active"), sub("b", "active")), { use: "has", twice: true });
  assert.deepEqual(whichCounts(sub("a", "active"), sub("a", "active")), { use: "next", twice: false });
});

test("a queue of its own is claimed its own way", async () => {
  const stop = new AbortController();
  const ran: string[] = [];
  const line = [{ id: "1", kind: "webhook_deliver", workspace_id: null, key: "", payload: {}, attempts: 1, max_attempts: 9 }] as Job[];
  await jobLoop({
    rpc: async (fn) => (assert.notEqual(fn, "claim_job_lane"), { data: true, error: null }),
    worker: "w",
    handlers: { webhook_deliver: async (j) => void ran.push(j.id) },
    claim: async () => {
      const j = line.shift();
      if (!j) stop.abort();
      return j;
    },
    signal: stop.signal,
  });
  assert.deepEqual(ran, ["1"]);
});

// A deploy, with Docker played by a folder: a file for each name, holding the image it stands for.
const FAKE = `
docker() {
  case "$1 $2" in
    "image inspect")
      case "$4" in
        *Id*) cat "$T/tags/$5" 2>/dev/null ;;
        *RepoTags*) ls "$T/images/$5" >/dev/null 2>&1 || return 1; grep -lx "$5" "$T"/tags/* 2>/dev/null | wc -l ;;
      esac ;;
    "tag "*) cp "$T/tags/$2" "$T/tags/$3" ;;
    "rmi "*) shift; for x in "$@"; do if [ -e "$T/tags/$x" ]; then rm "$T/tags/$x"; else rm "$T/images/$x"; fi; done ;;
    "inspect -f") case "$3" in *Health*) cat "$T/health/$4" ;; *) echo "\${RESTARTS:-0}" ;; esac ;;
  esac
}
dc() {
  echo "dc \${IMAGE_TAG:-latest} $*" >> "$T/calls"
  case "$1" in
    build) [ -z "\${BUILD_FAILS:-}" ] || return 1; for i in web jobs; do echo "$i-$NEW" > "$T/tags/agentsendly-$i:next"; touch "$T/images/$i-$NEW"; done ;;
    up) for s in agentsendly-web worker agentsendly-relay; do
          i=jobs; [ $s = agentsendly-web ] && i=web
          case " \${BROKEN:-} " in *" $(cat "$T/tags/agentsendly-$i:latest")/$s "*) echo unhealthy ;; *) echo healthy ;; esac > "$T/health/$s"
        done ;;
    ps) echo "$3" ;;
  esac
}
migrate() { [ -z "\${MIGRATE_FAILS:-}" ]; }
git() { echo abcdef0123456; }
`;
function server() {
  const T = mkdtempSync(join(tmpdir(), "deploy-"));
  for (const d of ["tags", "images", "health"]) mkdirSync(join(T, d));
  const run = (id: string, env: Record<string, string> = {}) =>
    spawnSync("bash", ["-c", `export DIR='${T}'; . '${ROOT}/ops/lib.sh'; ${FAKE} release`], { encoding: "utf8", env: { ...process.env, T, NEW: id, TRIES: "2", EVERY: "0", ...env } as NodeJS.ProcessEnv }).status === 0;
  const state = () => {
    const read = (d: string) => Object.fromEntries(execFileSync("bash", ["-c", `cd '${T}/${d}' && for f in *; do [ -e "$f" ] && echo "$f=$(cat "$f")"; done; true`], { encoding: "utf8" }).trim().split("\n").filter(Boolean).map((l) => l.split("=") as [string, string]));
    return { tags: read("tags"), images: Object.keys(read("images")).sort() };
  };
  return { T, run, state };
}
const tags = (latest: string, previous?: string) => ({ "agentsendly-jobs:latest": `jobs-${latest}`, "agentsendly-web:latest": `web-${latest}`, ...(previous ? { "agentsendly-jobs:previous": `jobs-${previous}`, "agentsendly-web:previous": `web-${previous}` } : {}) });

test("a build or a database change that fails leaves the running version and the one before alone", () => {
  const s = server();
  try {
    assert.ok(s.run("1"));
    assert.ok(s.run("2"));
    assert.deepEqual(s.state(), { tags: tags("2", "1"), images: ["jobs-1", "jobs-2", "web-1", "web-2"] });
    for (const env of [{ MIGRATE_FAILS: "1" }, { BUILD_FAILS: "1" }]) for (const id of ["3", "4"]) assert.ok(!s.run(id, env));
    assert.deepEqual(s.state(), { tags: tags("2", "1"), images: ["jobs-1", "jobs-2", "web-1", "web-2"] });
    // The same code again doesn't push out the version to go back to.
    assert.ok(s.run("2"));
    assert.deepEqual(s.state().tags, tags("2", "1"));
    assert.ok(s.run("5"));
    assert.deepEqual(s.state(), { tags: tags("5", "2"), images: ["jobs-2", "jobs-5", "web-2", "web-5"] });
  } finally {
    rmSync(s.T, { recursive: true });
  }
});

test("a new version whose site, worker or relay isn't healthy goes back to the one before", () => {
  for (const [broken, env] of [["web-2/agentsendly-web", {}], ["jobs-2/worker", {}], ["jobs-2/agentsendly-relay", { RESTARTS: "4" }]] as const) {
    const s = server();
    try {
      assert.ok(s.run("1"));
      assert.ok(!s.run("2", { BROKEN: broken, ...env }), broken);
      assert.deepEqual(s.state(), { tags: tags("1", "1"), images: ["jobs-1", "web-1"] });
      assert.ok(s.run("3"));
      assert.deepEqual(s.state().tags, tags("3", "1"));
    } finally {
      rmSync(s.T, { recursive: true });
    }
  }
});

test("Docker asks only about the site, so a worker that's down never takes it off the air", () => {
  const compose = readFileSync(join(ROOT, "ops/docker-compose.yml"), "utf8");
  assert.match(compose, /api\/health\?for=web/);
  assert.equal(compose.match(/image: agentsendly-(web|jobs):\$\{IMAGE_TAG:-latest\}/g)?.length, 3);
});

test("the nightly copy elsewhere is off until it's set up, and counts its days over every copy", () => {
  const T = mkdtempSync(join(tmpdir(), "offsite-"));
  try {
    const env = join(T, ".env");
    const on = () => spawnSync("bash", ["-c", `export DIR='${T}'; . '${ROOT}/ops/lib.sh'; offsite_on`]).status === 0;
    assert.equal(on(), false);
    writeFileSync(env, "OFFSITE_REPO=s3:https://s3.test/b\nOFFSITE_PASSWORD=pw\nOFFSITE_KEY_ID=id\nOFFSITE_SECRET=sec\n");
    assert.equal(on(), true);
    const said = execFileSync("bash", ["-c", `export DIR='${T}'; . '${ROOT}/ops/lib.sh'; docker() { echo "$RESTIC_PASSWORD $AWS_SECRET_ACCESS_KEY"; echo "$*"; }; offsite -v a:/b -- backup /data`], { encoding: "utf8" }).split("\n");
    assert.equal(said[0], "pw sec");
    assert.match(said[1]!, /-v a:\/b restic\/restic:[\d.]+ backup \/data$/);
    assert.ok(!said[1]!.includes("pw"));
    assert.match(readFileSync(join(ROOT, "ops/backup.sh"), "utf8"), /--group-by host --keep-within 6d/);
  } finally {
    rmSync(T, { recursive: true });
  }
});
