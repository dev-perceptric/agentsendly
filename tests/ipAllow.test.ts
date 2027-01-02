import assert from "node:assert/strict";
import { test } from "node:test";
import { ipAllowed } from "../src/mail/lib/ipAllow.ts";
import { allowed, spent } from "../src/mail/lib/limit.ts";

test("one address, a range, and both kinds of address", () => {
  const r = ["203.0.113.7/32", "198.51.100.0/24", "2001:db8::/48"];
  for (const ok of ["203.0.113.7", "198.51.100.250", "2001:db8:0:1::5", "::ffff:203.0.113.7", " 203.0.113.7 "]) assert.ok(ipAllowed(ok, r), ok);
  for (const no of ["203.0.113.8", "198.51.101.1", "2001:db9::1", "", "unknown", "203.0.113.7, 1.2.3.4"]) assert.ok(!ipAllowed(no, r), no);
  assert.ok(!ipAllowed("203.0.113.7", []));
});

test("a used-up minute shows without counting", () => {
  const at = Date.now();
  assert.ok(!spent("t", 2, at));
  allowed("t", 2, at);
  assert.ok(!spent("t", 2, at));
  allowed("t", 2, at);
  assert.ok(spent("t", 2, at) && spent("t", 2, at));
  assert.ok(!spent("t", 2, at + 61_000));
});
