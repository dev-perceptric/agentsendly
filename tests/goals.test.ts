// Goals and A/B tests in words, and what each still misses: the checklist stops what the database would refuse.
import assert from "node:assert/strict";
import { test } from "node:test";
import { abLine, abWords, hoursWords, inTest, isTesting, NEW_TEST } from "../src/mail/lib/campaigns/ab.ts";
import { goalGap, goalWords, NEW_GOAL } from "../src/mail/lib/campaigns/goal.ts";
import { campaignParts, campaignState } from "../src/mail/lib/campaigns/ready.ts";
import { changedSince, gapsOf } from "../src/mail/lib/automations/ready.ts";
import type { Body } from "../src/mail/lib/automations/steps.ts";
import { readEmailDoc } from "../src/mail/lib/design/email/doc.ts";

const doc = (html: string) => readEmailDoc({ sections: [{ id: "s1", columns: [{ id: "c1", blocks: [{ id: "b1", type: "text", html }] }] }], settings: {} });
const good = {
  subject: "News", preheader: "", doc: doc("<p>All of this is new this month</p>"), from: { name: "Ana", email: "hi@acme.com" }, domainReady: true, audience: "Everyone", preview: { people: 900, skipped: 0 }, fields: [],
  setup: { paid: true, cap: 10_000, used: 0, day_cap: 1_000, from_name: null, from_email: null, reply_to: null, address: "14 Elm St", paused: false, paused_reason: null },
};
const part = (o: object, key: string) => campaignParts({ ...good, ...o }).find((p) => p.key === key)!;

test("a goal says what it waits for, and what's missing", () => {
  assert.equal(goalWords({ event: "order_paid", prop: "plan", is: "pro", days: 7 }), "order_paid with plan pro, within 7 days");
  assert.equal(goalWords({ event: "order_paid", days: 1 }), "order_paid, within 1 day");
  assert.equal(goalGap(null), "");
  assert.match(goalGap(NEW_GOAL), /Name/);
  for (const g of [{ event: "a b", days: 7 }, { event: "paid", days: 0 }, { event: "paid", days: 91 }, { event: "paid", days: 7, value: "1x" }]) assert.ok(goalGap(g));
  assert.equal(goalGap({ event: "order.paid", days: 90, prop: "plan", value: "total" }), "");
});
test("a goal and a test are optional, but one that's half done stops the send", () => {
  assert.deepEqual([part({}, "goal").ok, part({}, "test").ok], [true, true]);
  const b = { subject: "Other news", preheader: "", doc: good.doc };
  assert.equal(part({ ab: NEW_TEST, b }, "test").ok, true);
  assert.match(part({ ab: NEW_TEST, b: { ...b, subject: "News" } }, "test").note, /Change version B/);
  assert.match(part({ ab: NEW_TEST, b: { ...b, doc: null } }, "test").note, /Version B: design the email/);
  assert.match(part({ ab: NEW_TEST, b: { ...b, subject: "Hi {{nope}}" } }, "test").note, /nope/);
  assert.match(part({ ab: { ...NEW_TEST, by: "goal" }, b }, "test").note, /Add a goal first/);
  assert.equal(part({ ab: { ...NEW_TEST, by: "goal" }, b, goal: { event: "paid", days: 7 } }, "test").ok, true);
});
test("a test in words, with the numbers the database uses", () => {
  assert.equal(abWords({ split: "half" }), "Half get A, half get B");
  assert.deepEqual([inTest(NEW_TEST, 1_001), inTest(NEW_TEST, 3), inTest({ split: "half" }, 9)], [201, 2, 9]);
  assert.equal(abLine(NEW_TEST, 40), "8 people get it first, half with each version. 4 hours after the last of those, the one with more clicks goes to the other 32.");
  assert.deepEqual([hoursWords(1), hoursWords(24), hoursWords(168)], ["1 hour", "24 hours", "7 days"]);
  const c = { status: "sending", paused: false, stopped_at: null, ab: NEW_TEST, b: {}, winner: null };
  assert.deepEqual([isTesting(c), campaignState(c).label, campaignState({ ...c, winner: "a" }).label], [true, "Testing", "Sending"]);
});
test("an automation's goal is checked, and taking one off again is no change", () => {
  const body: Body = { trigger: { kind: "event", name: "trial" }, again: null, stop_event: "", steps: [{ id: "wait11", kind: "wait", amount: 1, unit: "days" }] };
  const names = { lists: [], webhooks: [], fields: [] };
  assert.equal(gapsOf(body, names, []).trigger, undefined);
  assert.match(gapsOf({ ...body, goal: NEW_GOAL }, names, []).trigger!, /Name the goal/);
  const a = { draft: { ...body, goal: undefined }, live_body: body, live_revs: {}, emails: [] };
  assert.equal(changedSince(a), false);
  assert.equal(changedSince({ ...a, draft: { ...body, goal: { event: "paid", days: 7 } } }), true);
});
