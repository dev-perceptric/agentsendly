// Automations without a database: changing the steps keeps every one of them and stays inside the limits, what's left to
// do is found wherever it is, and each ready-made automation needs only what its owner knows.
import assert from "node:assert/strict";
import { test } from "node:test";
import { unknownFields } from "../src/mail/lib/campaigns/ready";
import { emailText } from "../src/mail/lib/design/email/compile";
import { autoState, changedSince, emailGap, gapsOf, stepWords, triggerWords, type AutoEmail, type Names } from "../src/mail/lib/automations/ready";
import { fromRecipe, RECIPES } from "../src/mail/lib/automations/recipes";
import { canMove, copyOf, emailsIn, find, fits, insert, MAX_STEPS, move, newStep, nudge, remove, replace, walk, type Body, type Step } from "../src/mail/lib/automations/steps";

const ids = (s: Step[]) => walk(s).map((w) => w.step.id).join(" ");
const w = (id: string): Step => ({ id, kind: "wait", amount: 1, unit: "days" });
const fork = (id: string, yes: Step[] = [], no: Step[] = []): Step => ({ id, kind: "split", percent: 30, yes, no });
const tree = () => [w("a"), fork("f", [w("y1"), w("y2")], [w("n1")]), w("z")];
const names: Names = { lists: [{ id: "l1", name: "News" }], webhooks: [{ id: "w1", name: "My app", active: true }], fields: ["plan"] };

test("steps go in, move and come out anywhere, and nothing else changes", () => {
  const t = tree();
  assert.equal(ids(t), "a f y1 y2 n1 z");
  assert.equal(ids(insert(t, { parent: "f", path: "no", index: 1 }, w("new"))), "a f y1 y2 n1 new z");
  assert.equal(ids(remove(t, "y1")), "a f y2 n1 z");
  assert.equal(ids(remove(t, "f")), "a z");
  assert.equal(ids(move(t, "a", { parent: "f", path: "yes", index: 2 })), "f y1 y2 a n1 z");
  assert.equal(ids(move(t, "a", { parent: null, index: 3 })), "f y1 y2 n1 z a");
  assert.equal(ids(move(t, "y1", { parent: "f", path: "yes", index: 2 })), "a f y2 y1 n1 z");
  assert.equal(ids(nudge(t, "z", -1)), "a z f y1 y2 n1");
  assert.equal(ids(nudge(t, "a", 1)), "f y1 y2 n1 a z");
  assert.equal(nudge(t, "a", -1), t);
  assert.equal((find(replace(t, { ...w("n1"), amount: 9 } as Step), "n1")!.step as { amount: number }).amount, 9);
  assert.equal(ids(t), "a f y1 y2 n1 z");
});

test("a fork never goes inside itself, deeper than three or past the limit", () => {
  const t = tree();
  assert.equal(canMove(t, "f", { parent: "f", path: "yes", index: 0 }), false);
  assert.equal(move(t, "f", { parent: "f", path: "yes", index: 0 }), t);
  const deep = [fork("1", [fork("2", [fork("3")])])];
  assert.equal(fits(deep, { parent: "3", path: "yes", index: 0 }, w("x")), true);
  assert.equal(fits(deep, { parent: "3", path: "yes", index: 0 }, fork("x")), false);
  assert.equal(fits(Array.from({ length: MAX_STEPS }, (_, i) => w(`s${i}`)), { parent: null, index: 0 }, w("x")), false);
  assert.match(newStep("wait").id, /^[a-z0-9]{4,20}$/);
});

test("a copied step gets IDs and emails of its own, inside too", () => {
  const c = copyOf(fork("f", [{ id: "e", kind: "email", email_id: "old" }]), { old: "new" });
  assert.notEqual(c.id, "f");
  assert.deepEqual(emailsIn([c]), ["new"]);
  assert.ok(walk([c]).every((x) => !["f", "e"].includes(x.step.id)));
});

test("what's left to do is found on every step", () => {
  const b = (steps: Step[], more: Partial<Body> = {}): Body => ({ trigger: { kind: "event", name: "x" }, again: null, stop_event: "", steps, ...more });
  assert.deepEqual(gapsOf(b([w("a")]), names, []), {});
  assert.equal(gapsOf(b([]), names, []).trigger, "Add a step");
  assert.match(gapsOf(b([w("a")], { trigger: { kind: "event", name: "no spaces" } }), names, []).trigger!, /letters, digits/);
  assert.equal(gapsOf(b([w("a")], { trigger: { kind: "list", list_id: "gone" } }), names, []).trigger, "This list was deleted");
  const g = gapsOf(b([fork("f", [newStep("click", "c")], [newStep("list", "l"), { id: "h", kind: "webhook", endpoint_id: "w9" }]), { id: "e", kind: "email", email_id: "none" }]), names, []);
  assert.deepEqual(g, { c: "Put an email before this", l: "Pick a list", h: "This webhook was deleted", e: "This email was deleted" });
});

test("it says what it does", () => {
  assert.equal(triggerWords({ kind: "list", list_id: "l1" }, names), "Joins News");
  assert.equal(triggerWords({ kind: "click", url: "" }, names), "Clicks any link in an email");
  assert.equal(stepWords(w("a"), names, []), "1 day");
  assert.equal(stepWords({ id: "l", kind: "list", action: "remove", list_id: "l1" }, names, []), "Take off News");
  assert.equal(autoState({ status: "paused" }).label, "Paused");
  const same = { draft: { a: 1, b: { c: 2, d: 3 } }, live_body: { b: { d: 3, c: 2 }, a: 1 }, live_revs: { e: 2 }, emails: [{ id: "e", draft_rev: 2 }] };
  assert.equal(changedSince(same), false);
  assert.equal(changedSince({ ...same, emails: [{ id: "e", draft_rev: 3 }] }), true);
  assert.equal(changedSince({ ...same, draft: { a: 2 } }), true);
});

test("each ready-made automation is whole, and only its owner's own words and links are missing", () => {
  assert.equal(new Set(RECIPES.map((r) => r.slug)).size, RECIPES.length);
  for (const r of RECIPES) {
    const { draft, emails } = fromRecipe(r);
    assert.deepEqual(emailsIn(draft.steps).sort(), emails.map((e) => e.id).sort(), r.slug);
    const full: AutoEmail[] = emails.map((e) => ({ ...e, from_name: null, from_email: null, reply_to: null, draft_rev: 0, sample_data: null, domain_ready: true }));
    const t = draft.trigger;
    const gaps = gapsOf(t.kind === "list" ? { ...draft, trigger: { kind: "list", list_id: "l1" } } : draft, names, full);
    for (const [id, gap] of Object.entries(gaps)) assert.match(gap, /^(Fill in \[|The button )/, `${r.slug} ${id}`);
    // Every field a contact may not have says something else in its place.
    for (const e of emails) assert.deepEqual(unknownFields(`${e.subject}\n${e.preheader}\n${emailText(e.doc)}`, []), [], `${r.slug}: ${e.name}`);
    for (const e of emails) assert.match(JSON.stringify(e.doc), /"type":"footer"/, e.name);
  }
  assert.equal(emailGap(undefined, []), "This email was deleted");
});
