// The blog. They prove: every post has its pictures, every link in a post works, prices come from one place, our own
// product always gets honest weak spots, and the writing keeps to the house rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { POSTS, wordsOf } from "../src/content/blog";
import { TOOLS } from "../src/content/blog/tools";
import { PLANS } from "../src/lib/plans";
import { jsonForHtml } from "../src/lib/jsonForHtml";

const PUBLIC = join(import.meta.dirname, "../public/blog");
const PAGES = ["/", "/signup", "/docs", "/blog", "/#pricing"];
const TITLE_MAX = 65;
const DESCRIPTION_MIN = 100;
const DESCRIPTION_MAX = 160;
const WEAK_SPOTS_MIN = 3;

const slugs = POSTS.map((p) => p.slug);
const missing = (paths: string[]) => paths.filter((path) => !existsSync(join(PUBLIC, path)));
const repeated = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

test("every post has its own address and keyword", () => {
  assert.deepEqual(repeated(slugs), []);
  assert.deepEqual(repeated(POSTS.map((p) => p.keyword)), []);
  assert.deepEqual(slugs.filter((s) => encodeURIComponent(s) !== s || s !== s.toLowerCase()), []);
});

test("every post has a cover, and every tool a logo and a screenshot", () => {
  const tools = POSTS.flatMap((p) => p.items.map((i) => i.tool));
  assert.deepEqual(missing(slugs.flatMap((s) => [`covers/${s}.webp`, `covers/${s}.jpg`])), []);
  assert.deepEqual(missing(tools.flatMap((t) => [`logos/${t}.png`, `shots/${t}.webp`])), []);
});

test("titles and descriptions fit a search result", () => {
  const bad = POSTS.filter((p) => p.title.length > TITLE_MAX || p.description.length < DESCRIPTION_MIN || p.description.length > DESCRIPTION_MAX || p.updated < p.published);
  assert.deepEqual(bad.map((p) => `${p.slug}: ${p.title.length}, ${p.description.length}`), []);
});

test("a title's number is the number of tools", () => {
  const wrong = POSTS.filter((p) => !Number.isNaN(Number.parseInt(p.title, 10)) && Number.parseInt(p.title, 10) !== p.items.length);
  assert.deepEqual(wrong.map((p) => p.slug), []);
});

test("section addresses in a post are never used twice", () => {
  const twice = POSTS.flatMap((p) => repeated([...[...p.before, ...p.afterList].map((s) => s.id), ...p.items.map((i) => i.tool), "tools", "compare", "faq"]));
  assert.deepEqual(twice, []);
});

test("links inside the site go somewhere", () => {
  const known = [...PAGES, ...slugs.map((s) => `/blog/${s}`)];
  // The address of a link that starts with a slash. Accepts "[Try it](/signup)", rejects "[Resend](https://resend.com)".
  // https://regex101.com/?regex=%5C%5D%5C%28%28%5C%2F%5B%5E%29%5D*%29%5C%29&testString=%5BTry%20it%5D%28%2Fsignup%29
  const LOCAL = /\]\((\/[^)]*)\)/g;
  const links = POSTS.flatMap((p) => [...wordsOf(p).matchAll(LOCAL)].map((m) => m[1]));
  assert.ok(links.length > 0);
  assert.deepEqual(links.filter((href) => !known.includes(href)), []);
});

test("our own prices are the ones in plans.ts, and we list our weak spots", () => {
  const plans = ["Free", `10k plan, $${PLANS["10k"].price} a month`];
  const ours = POSTS.flatMap((p) => p.items.filter((i) => i.tool === "agentsendly").map((item) => ({ item, intro: p.intro.join(" ") })));
  assert.equal(TOOLS.agentsendly.at50k, `$${PLANS["50k"].price}`);
  assert.deepEqual(ours.flatMap(({ item }) => item.features.map(([, plan]) => plan)).filter((plan) => !plans.includes(plan)), []);
  assert.ok(ours.every(({ item }) => item.improve.length >= WEAK_SPOTS_MIN));
  assert.ok(ours.every(({ intro }) => intro.includes("AgentSendly is our product") || intro.includes("AgentSendly is ours")), "a post doesn't say AgentSendly is ours");
});

test("the writing keeps to the house rules", () => {
  // Hype words, stiff links and long dashes. Accepts "a robust API", rejects "a solid API".
  // https://regex101.com/?regex=%5Cb%28robust%7Cseamless%29%5Cb&testString=a%20robust%20API
  const BANNED = /\b(delve|unlock|leverage|seamless(ly)?|robust|game-changer|supercharge|quietly|obviously|simply|furthermore|moreover)\b|—|!!|let’s dive in|great question/i;
  // A straight apostrophe inside a word. Accepts "it's", rejects "it’s".
  // https://regex101.com/?regex=%5Ba-z%5D%27%5Ba-z%5D&testString=it%27s
  const STRAIGHT = /[a-z]'[a-z]/i;
  const found = POSTS.flatMap((p) => [BANNED, STRAIGHT].map((rule) => `${p.title} ${p.description} ${wordsOf(p)}`.match(rule)?.[0]).filter(Boolean).map((hit) => `${p.slug}: ${hit}`));
  assert.deepEqual(found, []);
});

test("text can't close the data script", () => {
  assert.ok(!jsonForHtml({ a: "</script>" }).includes("</"));
});
