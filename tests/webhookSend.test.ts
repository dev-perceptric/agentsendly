// One webhook try against a real local server: the exact bytes, the three headers and a signature the shown code
// accepts; what an answer means (done, try later, stop); and that a private address is never called.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders } from "node:http";
import type { AddressInfo } from "node:net";
import { sampleBody, sendWebhook, signature } from "../src/mail/lib/webhooks/endpoints";

test("a webhook arrives signed, and its answer decides what's next", async () => {
  const got: { headers: IncomingHttpHeaders; body: string }[] = [];
  let status = 200;
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      got.push({ headers: req.headers, body });
      res.writeHead(status).end("ok");
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const local = `http://127.0.0.1:${(server.address() as AddressInfo).port}/hook`;
  const body = sampleBody("email.delivered", "ws");
  const send = () => sendWebhook({ url: "https://hooks.example.com/hook", secret: "whsec_abc", delivery: "d-1", body }, { fetcher: (_, init) => fetch(local, init), resolve: async () => [{ address: "93.184.216.34", family: 4 }] as never });
  try {
    assert.equal((await send()).status, "done");
    const [{ headers, body: raw }] = got;
    assert.deepEqual(JSON.parse(raw), JSON.parse(JSON.stringify(body)));
    assert.equal(headers["agentsendly-event"], "email.delivered");
    assert.equal(headers["agentsendly-delivery-id"], "d-1");
    const sig = String(headers["agentsendly-signature"]);
    assert.equal(sig, signature("whsec_abc", raw, Number(/^t=(\d+)/.exec(sig)?.[1])));
    status = 500;
    assert.equal((await send()).status, "retry");
    status = 404;
    assert.equal((await send()).status, "failed");
    assert.equal(got.length, 3);
  } finally {
    server.close();
  }
});

test("a webhook never calls a private address", async () => {
  let called = false;
  const r = await sendWebhook({ url: "https://inside.example.com/", secret: "s", delivery: "d", body: sampleBody("email.sent", "ws") }, { fetcher: async () => ((called = true), new Response("ok")), resolve: async () => [{ address: "10.0.0.5", family: 4 }] as never });
  assert.equal(r.status, "failed");
  assert.equal(called, false);
});
