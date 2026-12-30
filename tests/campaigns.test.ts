// A campaign's checklist: each part says what's missing, and nothing passes that the send would refuse.
import assert from "node:assert/strict";
import { test } from "node:test";
import { audienceWords, campaignParts, campaignState, sendLines, unknownFields, type Setup } from "../src/mail/lib/campaigns/ready.ts";
import { readEmailDoc } from "../src/mail/lib/design/email/doc.ts";
import { renderMessage, type Claimed } from "../src/mail/lib/email/render.ts";

const setup: Setup = { paid: true, cap: 10_000, used: 9_000, day_cap: 1_000, from_name: null, from_email: null, reply_to: null, address: "14 Elm St", paused: false, paused_reason: null };
const doc = (html: string) => readEmailDoc({ sections: [{ id: "s1", columns: [{ id: "c1", blocks: [{ id: "b1", type: "text", html }] }] }], settings: {} });
const good = { subject: "News", preheader: "", doc: doc("<p>Hi {{first_name|there}}, all of this is new this month</p>"), from: { name: "Ana", email: "hi@acme.com" }, domainReady: true, audience: "Everyone", preview: { people: 900, skipped: 2 }, fields: ["plan"], setup };
const part = (o: Partial<typeof good> & { previewError?: string }, key: string) => campaignParts({ ...good, ...o }).find((p) => p.key === key)!;

test("a finished campaign passes, and says who is left out", () => {
  assert.deepEqual(campaignParts(good).filter((p) => !p.ok), []);
  assert.deepEqual([part({}, "to").value, part({}, "to").note], ["Everyone, 900 people", "2 people blocked, so left out"]);
});
test("each missing part says what to do", () => {
  assert.deepEqual([part({ audience: "" }, "to").ok, part({ audience: "" }, "to").note], [false, "Pick who gets it"]);
  assert.match(part({ preview: { people: 1_001, skipped: 0 } }, "to").note, /plan has 1,000 emails left/);
  assert.equal(part({ preview: { people: 0, skipped: 0 } }, "to").ok, false);
  assert.equal(part({ previewError: "A list picked here was deleted. Pick again." }, "to").note, "A list picked here was deleted. Pick again.");
  assert.equal(part({ subject: " " }, "subject").ok, false);
  assert.match(part({ subject: "Order {{order}}" }, "subject").note, /don't have \{\{order\}\}/);
  assert.equal(part({ domainReady: false }, "from").note, "acme.com isn't verified in Domains");
  assert.equal(part({ setup: { ...setup, address: " " } }, "address").ok, false);
  assert.equal(part({ doc: null }, "design").note, "Design the email");
  assert.match(part({ doc: doc("<p>Hello [Your name]</p>") }, "design").note, /Fill in \[Your name\]/);
  assert.match(part({ doc: doc("<p>Order {{order}} for {{plan}}</p>") }, "design").note, /don't have \{\{order\}\}$/);
});
test("a field nobody has is fine with a fallback", () => {
  assert.deepEqual(unknownFields("{{first_name}} {{plan}} {{city|here}} {{unsubscribe_url}} {{city}} {{city}}", ["plan"]), ["{{city}}"]);
});
test("the audience, the state and the last look in words", () => {
  const all = { lists: [{ id: "a", name: "VIP" }, { id: "b", name: "June" }], segments: [{ id: "c", name: "Pro" }] };
  assert.equal(audienceWords({ lists: ["a", "gone"], segments: ["c"], not_lists: ["b"] }, all), "VIP and Pro except June");
  assert.equal(audienceWords({}, all), "");
  assert.equal(campaignState({ status: "sending", paused: true, stopped_at: null }).label, "Paused");
  assert.equal(sendLines({ people: 900, skipped: 0 }, setup).length, 1);
  assert.match(sendLines({ people: 2_500, skipped: 0 }, setup)[1]!, /about 3 days/);
});
test("a design without a footer still goes out with the address and a way out", () => {
  const m = { id: "11111111-1111-4111-8111-111111111111", to: "a@x.com", email_id: "e", kind: "broadcast", marketing: true, subject: "Hi {{plan|friend}}", preheader: null, html: "<html><body><p>Hi {{plan|friend}}</p></body></html>", text: "Hi", links: [], from_name: "Juniper", from_email: "hi@acme.com", reply_to: null, address: "14 Elm St", topic: null, mail_from: null, per_second: 14, vars: { plan: "Pro" } } as Claimed;
  const out = renderMessage(m, { base: "https://app.test", secret: "s".repeat(40) });
  assert.match(out.html, /Hi Pro[\s\S]*Juniper · 14 Elm St[\s\S]*Unsubscribe/);
  assert.match(out.text, /14 Elm St[\s\S]*Unsubscribe: https:\/\/app\.test\/u\//);
  assert.equal(out.subject, "Hi Pro");
});
