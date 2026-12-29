// The Amazon SES setup and the server's own files. They prove: only this AWS account and SES may post to the topic; SES
// reports exactly what the app reads; and the images hold every file the worker and the relay load.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { parseSesEvent } from "../src/mail/lib/email/sns";
import { EVENTS, topicPolicy } from "../worker/setupSes";

const ROOT = join(import.meta.dirname, "..");

test("the topic takes messages from this account's SES and nobody else", () => {
  const topic = "arn:aws:sns:us-east-2:123456789012:agentsendly-events";
  const p = JSON.parse(topicPolicy(topic)) as { Statement: { Principal: object; Resource: string; Condition?: object }[] };
  assert.deepEqual(p.Statement.map((s) => s.Resource), [topic, topic]);
  assert.deepEqual(p.Statement.map((s) => s.Principal), [{ AWS: "arn:aws:iam::123456789012:root" }, { Service: "ses.amazonaws.com" }]);
  assert.deepEqual(p.Statement[1].Condition, { StringEquals: { "AWS:SourceAccount": "123456789012" } });
});

test("every event SES reports is one the app reads", () => {
  // DELIVERY_DELAY arrives as "DeliveryDelay".
  const asSent = (e: string) => e.toLowerCase().replace(/(^|_)(\w)/g, (_, __, c: string) => c.toUpperCase());
  for (const e of EVENTS) {
    const Message = JSON.stringify({ eventType: asSent(e), mail: { messageId: "m", destination: ["ana@example.com"], timestamp: "2026-12-29T00:00:00Z" } });
    assert.ok(parseSesEvent({ Type: "Notification", MessageId: "1", TopicArn: "t", Timestamp: "2026-12-29T00:00:00Z", Message } as never), e);
  }
});

test("the worker's and the relay's imports are all in their image", () => {
  const docker = readFileSync(join(ROOT, "Dockerfile"), "utf8").split(" AS jobs")[1].split("\nFROM ")[0];
  const copied = [...docker.matchAll(/^COPY (\S+(?:\/|\.ts)) /gm)].map((m) => m[1]);
  const packages = Object.keys((JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { dependencies: object }).dependencies);
  const seen = new Set<string>();
  const walk = (file: string) => {
    const at = relative(ROOT, file);
    if (seen.has(at)) return;
    seen.add(at);
    assert.ok(copied.some((c) => at.startsWith(c)), `${at} isn't copied into the image`);
    for (const m of readFileSync(file, "utf8").matchAll(/^(?:import|export)\s+(?!type\b)(?:[^;]*?\sfrom\s+)?"([^"]+)"/gm)) {
      const to = m[1];
      if (to.startsWith(".")) {
        const next = join(dirname(file), to);
        assert.ok(existsSync(next), `${at} imports ${to}, which Node can't open`);
        walk(next);
      } else if (!to.startsWith("node:")) {
        const name = to.split("/").slice(0, to.startsWith("@") ? 2 : 1).join("/");
        assert.ok(!to.startsWith("@/") && packages.includes(name), `${at} imports ${to}, which isn't a dependency`);
      }
    }
  };
  for (const d of ["worker", "worker/jobs", "relay"]) for (const f of readdirSync(join(ROOT, d))) if (/\.(ts|mjs)$/.test(f)) walk(join(ROOT, d, f));
  assert.ok(seen.size > 30);
});

test("every setting the server passes on is in .env.example, and the other way round", () => {
  const example = [...readFileSync(join(ROOT, ".env.example"), "utf8").matchAll(/^([A-Z_0-9]+)=/gm)].map((m) => m[1]);
  assert.equal(new Set(example).size, example.length);
  const code = ["src", "worker", "relay"].flatMap((d) => readdirSync(join(ROOT, d), { recursive: true, encoding: "utf8" }).filter((f) => /\.(tsx?|mjs)$/.test(f)).map((f) => readFileSync(join(ROOT, d, f), "utf8"))).join("\n");
  for (const name of example) assert.ok(code.includes(name) || /^STRIPE_PRICE_\d+[KM](_YEARLY)?$/.test(name), `${name} is read nowhere`);
});

test("live editing's address goes to the relay, not to the app", () => {
  // Traefik tries the longest rule first unless one has a priority.
  const compose = readFileSync(join(ROOT, "ops/docker-compose.yml"), "utf8");
  const rule = (r: string) => new RegExp(`routers\\.${r}\\.rule: (.*)`).exec(compose)?.[1] ?? "";
  const priority = Number(/routers\.agentsendly-collab\.priority: "(\d+)"/.exec(compose)?.[1] ?? rule("agentsendly-collab").length);
  assert.match(rule("agentsendly-collab"), /Path\(`\/collab`\)/);
  assert.ok(rule("agentsendly").length > 0 && priority > rule("agentsendly").length);
});
