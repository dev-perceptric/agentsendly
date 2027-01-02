// What the page behind an unsubscribe link says and does, and the email when someone answers. They prove: the page only
// offers buttons in a form that posts, coming back after the first hour takes two presses, a form with nothing in it
// unsubscribes, names and words from outside are shown as text, and a stranger's links don't go out in an email from us.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readChoice, signedOff, type Info } from "../src/mail/lib/email/choices";
import { noteEmail } from "../src/mail/lib/inbox/note";
import { campaignParts } from "../src/mail/lib/campaigns/ready";
import { changedSince, triggerGap } from "../src/mail/lib/automations/ready";

const ID = "aaaaaaaa-0000-4000-8000-000000000001";
const info = (more: Partial<Info> = {}): Info => ({ from: "Juniper", to: "a***@x.com", done: false, topic: null, topics: [], ...more });
const NEWS = { id: ID, name: "News <b>", description: "", on: true };

test("what was pressed: nothing known is an unsubscribe", () => {
  const read = (s: string) => readChoice(new URLSearchParams(s));
  assert.deepEqual(read(""), { kind: "unsubscribe" });
  assert.deepEqual(read("List-Unsubscribe=One-Click"), { kind: "unsubscribe" });
  assert.deepEqual(read("do=what"), { kind: "unsubscribe" });
  assert.deepEqual(read("do=back"), { kind: "back", sure: false });
  assert.deepEqual(read("do=back&sure=yes"), { kind: "back", sure: true });
  assert.deepEqual(read(`do=topics&shown=${ID}&shown=x&on=y`), { kind: "topics", shown: [ID], on: [] });
});

test("the page: every change is a button that posts", () => {
  const plain = signedOff(info(), "tok").body;
  assert.match(plain, /Unsubscribe from Juniper/);
  assert.match(plain, /<form method="post" action="\/u\/tok"><button class="primary">Unsubscribe<\/button>/);
  const left = signedOff(info({ done: true }), "tok", "left").body;
  assert.match(left, /name="do" value="back"><button>Undo</);
  assert.doesNotMatch(left, /sure/);
  assert.match(signedOff(info({ done: true }), "tok").body, /Subscribe again/);
  const sure = signedOff(info({ done: true }), "tok", "confirm").body;
  assert.match(sure, /a\*\*\*@x\.com/);
  assert.match(sure, /name="sure" value="yes"/);
  assert.doesNotMatch(signedOff(info({ done: false }), "tok", "blocked").body, /<form/);
  for (const b of [plain, left, sure]) assert.doesNotMatch(b, /href=/);
});

test("the page with topics: each can go alone, and everything at once", () => {
  const b = signedOff(info({ topic: ID, topics: [NEWS, { ...NEWS, id: ID.replace(/1$/, "2"), name: "Offers", on: false }] }), "tok").body;
  assert.match(b, /News &lt;b&gt;/);
  assert.equal(b.match(/ checked/g)?.length, 1);
  assert.match(b, /Unsubscribe from everything/);
  // Out of everything: topics don't bring anyone back.
  assert.doesNotMatch(signedOff(info({ done: true, topics: [NEWS] }), "tok").body, /checkbox/);
});

test("the email about an answer: theirs as text, short, without links", () => {
  const talk = { id: ID, who: "Ana <i>Ruiz", subject: "Re: June\r\nBcc: x@y.z", text: `See https://bad.example/x ${"word ".repeat(200)}`, count: 2 };
  const one = noteEmail({ email: "o@x.com", total: 1, conversations: [talk] }, "Juniper", "https://app.test/");
  assert.match(one.subject, /^Ana <i>Ruiz wrote back: Re: June Bcc/);
  assert.doesNotMatch(one.subject, /[\r\n]/);
  assert.ok(!one.html.includes("bad.example") && !one.text.includes("bad.example") && !one.html.includes("<i>Ruiz"));
  assert.ok(one.html.includes(`https://app.test/inbox/${ID}`));
  const many = noteEmail({ email: "o@x.com", total: 14, conversations: Array.from({ length: 10 }, () => talk) }, "Juniper", "https://app.test");
  assert.equal(many.subject, "14 people wrote back");
  assert.match(many.text, /And 4 more/);
});

test("a topic shows in the checklist, and a deleted one holds an automation", () => {
  const setup = { paid: true, cap: 10, used: 0, day_cap: 10, from_name: null, from_email: null, reply_to: null, address: null, paused: false, paused_reason: null };
  const [to] = campaignParts({ subject: "", preheader: "", doc: null, from: { name: "", email: "" }, domainReady: false, audience: "Everyone", topic: "Offers", preview: { people: 2, skipped: 0 }, fields: [], setup });
  assert.equal(to!.value, "Everyone, 2 people, topic: Offers");
  const body = { trigger: { kind: "event" as const, name: "joined" }, again: null, stop_event: "", steps: [] };
  assert.equal(triggerGap({ ...body, topic: ID }, { lists: [], topics: [] }), "This topic was deleted");
  assert.equal(triggerGap({ ...body, topic: ID }, { lists: [] }), "", "not read yet");
  assert.equal(triggerGap({ ...body, topic: ID }, { lists: [], topics: [NEWS] }), "");
  const same = { live_body: body, live_revs: {}, emails: [] };
  assert.equal(changedSince({ draft: { ...body, topic: undefined }, ...same }), false, "none picked is the same as none");
  assert.equal(changedSince({ draft: { ...body, topic: ID }, ...same }), true);
});
