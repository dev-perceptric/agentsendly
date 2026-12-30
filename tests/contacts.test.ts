// Reading a contacts file. It proves: cells with commas, quotes and line breaks survive wherever the file is cut; files
// from Excel and other tools open right; columns are guessed, and an unknown one is kept as a field; people who left in
// the other tool are marked, whatever way it says so; pasted addresses are read; a segment reads as a sentence.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CsvReader, csvRows, fileBytes, parseCsv } from "../src/mail/lib/contacts/csv";
import { contactOf, fieldKey, guessTargets, headless, pasted } from "../src/mail/lib/contacts/columns";
import { ruleGap, ruleWords, type Rule } from "../src/mail/lib/contacts/rules";

const FILE = 'Email,Name,Note\r\nana@x.com,"Ruiz, Ana","Said ""hi""\nthen left"\r\n\r\nben@x.com,Ben Ode,\r\n';
const ROWS = [["Email", "Name", "Note"], ["ana@x.com", "Ruiz, Ana", 'Said "hi"\nthen left'], ["ben@x.com", "Ben Ode", ""]];

test("a file reads the same however it's cut", () => {
  assert.deepEqual(parseCsv(FILE), ROWS);
  for (let i = 1; i < FILE.length; i++) {
    const r = new CsvReader();
    assert.deepEqual([...r.push(FILE.slice(0, i)), ...r.push(FILE.slice(i)), ...r.end()], ROWS, `cut at ${i}`);
  }
  assert.deepEqual(parseCsv("\ufeffEmail;Name\nana@x.com;Ana, R"), [["Email", "Name"], ["ana@x.com", "Ana, R"]]);
});

test("a file from Excel or an old Windows tool keeps its letters", async () => {
  const read = async (b: Uint8Array) => {
    const out: string[][] = [];
    for await (const r of csvRows(fileBytes(new Blob([b as BlobPart])))) out.push(r);
    return out;
  };
  assert.deepEqual(await read(Uint8Array.from([0x45, 0x2c, 0x4e, 0x0a, 0x61, 0x2c, 0x5a, 0x6f, 0xeb])), [["E", "N"], ["a", "Zoë"]]);
  assert.deepEqual(await read(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from("E\tN\na\tZoë", "utf16le")])), [["E", "N"], ["a", "Zoë"]]);
  assert.deepEqual(await read(Buffer.from("E,N\na,Zoë")), [["E", "N"], ["a", "Zoë"]]);
});

test("columns are guessed, and an unknown one is kept", () => {
  assert.deepEqual(guessTargets(["Email Address", "First Name", "LNAME", "Plan name", "Plan name", "", "2nd email", "Email"], [["a@x.com", "A", "B", "pro", "x", "", "b@x.com", "c@x.com"]]), [
    "email", "first_name", "last_name", "f.plan_name", "f.plan_name_2", "skip", "f._2nd_email", "f.email_2",
  ]);
  assert.deepEqual(guessTargets(["Who", "Customer"], [["Ana", "ana@x.com"]]), ["f.who", "email"], "found by what's in it");
  assert.equal(guessTargets(["Email", "Status"], [["a@x.com", "Subscribed"], ["b@x.com", "Unsubscribed"]])[1], "status");
  assert.equal(guessTargets(["Email", "Status"], [["a@x.com", "Trial"]])[1], "f.status", "another kind of status is a field");
  assert.equal(fieldKey("Title"), "title_2", "never one of the built-in names");
  assert.equal(headless(["ana@x.com", "Ana"]), true);
  assert.equal(headless(["Email", "Name"]), false);
});

test("people who left the other tool are marked, whatever way it says so", () => {
  const left = (t: "status" | "left", v: string) => contactOf(["a@x.com", v], ["email", t]).unsubscribed === true;
  for (const v of ["Unsubscribed", "opted out", "OPTED_OUT", "Bounced", "cleaned", "no", "FALSE", "0", "Non-subscribed", "Complained"]) assert.equal(left("status", v), true, v);
  for (const v of ["Subscribed", "yes", "true", "1", "active", ""]) assert.equal(left("status", v), false, v);
  for (const v of ["yes", "true", "1", "2026-01-04 10:00"]) assert.equal(left("left", v), true, v);
  for (const v of ["no", "false", "0", ""]) assert.equal(left("left", v), false, v);
  assert.deepEqual(contactOf(["a@x.com", "Ruiz, Ana", "pro", "x"], ["email", "name", "f.plan", "skip"]), { email: "a@x.com", first_name: "Ana", last_name: "Ruiz", fields: { plan: "pro" } });
});

test("pasted people are read, one a line or a whole To box", () => {
  assert.deepEqual(pasted('ana@x.com\n"Ben Ode" <ben@x.com>,\ncat@x.com, Cat, Li\n\n'), [
    { email: "ana@x.com" }, { email: "ben@x.com", first_name: "Ben", last_name: "Ode" }, { email: "cat@x.com", first_name: "Cat", last_name: "Li" },
  ]);
  assert.deepEqual(pasted("a@x.com, b@x.com; c@x.com").map((c) => c.email), ["a@x.com", "b@x.com", "c@x.com"]);
});

test("a segment reads as a sentence, and says what's missing", () => {
  const r: Rule = { match: "all", conds: [{ kind: "opened", op: "did", days: 30 }, { kind: "list", op: "not_in", value: "l1" }, { kind: "field", key: "company", op: "is", value: "Acme" }] };
  assert.equal(ruleWords(r, [{ id: "l1", name: "Staff" }]), "Opened an email in the last 30 days, and not on Staff, and Company is Acme");
  assert.equal(ruleGap(r), null);
  assert.equal(ruleGap({ match: "all", conds: [{ kind: "field", key: "plan", op: "is", value: " " }] }), "Fill in every condition");
  assert.equal(ruleGap({ match: "any", conds: [] }), "Add a condition");
});
