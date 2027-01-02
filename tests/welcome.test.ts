// The first steps of a new workspace, and where the signed-out go. They prove: a step is done only when it really
// happened (an unverified domain isn't, a send before the domain isn't live), every page is either open or private so an
// unknown address is a 404, and a link someone opened is where they land after signing in.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isPrivate, nextOf, safeNext } from "../src/proxy";
import { sendingEmail } from "../src/mail/lib/email/sendingNote";
import { welcomeDone } from "../src/lib/welcomeRules";

const APP = join(import.meta.dirname, "../src/app");
const none = { firstSent: null, hasKey: false, domainSince: null, lastReal: null };

test("a step is done only when it really happened", () => {
  assert.deepEqual(welcomeDone(none), [false, false, false, false]);
  assert.deepEqual(welcomeDone({ ...none, firstSent: "2027-01-01T10:00:00Z", hasKey: true }), [true, true, false, false]);
  const tried = { firstSent: "2027-01-01T10:00:00Z", hasKey: true, lastReal: "2027-01-01T10:00:00+00:00", domainSince: "2027-01-02T10:00:00Z" };
  assert.deepEqual(welcomeDone(tried), [true, true, true, false]);
  assert.deepEqual(welcomeDone({ ...tried, lastReal: "2027-01-03T10:00:00Z" }), [true, true, true, true]);
});

test("every page is open or private, so only an address that doesn't exist is a 404", () => {
  const open = ["login", "signup", "reset", "auth", "secure", "invite", "docs", "blog", "features", "pricing", "privacy", "terms", "u", "o", "c", "l", "api"];
  const dirs = [...readdirSync(APP, { withFileTypes: true }), ...readdirSync(join(APP, "(app)"), { withFileTypes: true })].filter((d) => d.isDirectory() && !d.name.startsWith("(") && !d.name.includes(".")).map((d) => d.name);
  for (const d of dirs) assert.notEqual(isPrivate(`/${d}`), open.includes(d), d);
  assert.ok(isPrivate("/campaigns/123"));
  for (const p of ["/nope", "/status", "/emailsx", "/pricing"]) assert.ok(!isPrivate(p), p);
});

test("signing in leads back to the page someone opened", () => {
  assert.equal(nextOf("/campaigns/1", ""), "?next=%2Fcampaigns%2F1");
  assert.equal(nextOf("/settings", "?tab=billing"), "?next=%2Fsettings%3Ftab%3Dbilling");
  assert.equal(nextOf("/logs", "?_rsc=abc"), "?next=%2Flogs");
  assert.equal(nextOf("/emails", ""), "");
  const oauth = "?client_id=x&redirect_uri=https%3A%2F%2Fa.example%2Fcb&state=a%20b";
  const back = new URLSearchParams(nextOf("/oauth/authorize", oauth)).get("next")!;
  assert.equal(safeNext(back), back);
  assert.equal(new URL(back, "https://x.example").searchParams.get("redirect_uri"), "https://a.example/cb");
  assert.equal(new URL(back, "https://x.example").searchParams.get("state"), "a b");
});

test("the button in each note about sending opens a page that exists", () => {
  const info = { domain: "a.example", records: [], workspace: "W", sends: 1, cap: 2, reason: null } as unknown as Parameters<typeof sendingEmail>[1];
  const pages = readdirSync(join(APP, "(app)"));
  for (const about of ["domain_failing", "domain_off", "tx_paused", "campaigns_paused", "campaign_held", "automation_held", "tx_limit"] as const) {
    const url = new URL(sendingEmail(about, info, { base: "https://app.example" }).html.match(/https:\/\/app\.example(\/[^"]*)"/)![1], "https://app.example");
    assert.match(url.pathname, /^\/[a-z]+$/, about);
    assert.ok(pages.includes(url.pathname.slice(1)), `${about}: ${url.pathname}`);
    if (url.pathname === "/settings") assert.ok(readFileSync(join(APP, "(app)/settings/tabs.ts"), "utf8").includes(`"${url.searchParams.get("tab")}"`));
  }
});
