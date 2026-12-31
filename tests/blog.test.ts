// The blog. They prove: every post has its pictures and its time, a post shows up at its time and never before, every
// link in a post works, prices come from one place, every tool gets honest weak spots, no two posts share a sentence,
// and the writing keeps to the house rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { livePosts, postBy, POSTS, relatedTo, wordsOf } from "../src/content/blog";
import { SCHEDULE } from "../src/content/blog/schedule";
import { NO_SHOT, TOOLS } from "../src/content/blog/tools";
import { FEATURES } from "../src/content/features";
import { PLANS } from "../src/lib/plans";
import { jsonForHtml } from "../src/lib/jsonForHtml";

const PUBLIC = join(import.meta.dirname, "../public/blog");
const PAGES = ["/", "/signup", "/docs", "/blog", "/#pricing", ...FEATURES.map((f) => `/features/${f.slug}`)];
const TITLE_MAX = 65;
const DESCRIPTION_MIN = 100;
const DESCRIPTION_MAX = 160;
const WEAK_SPOTS_MIN = 3;
const A_DAY_MAX = 6;
const SENTENCE_WORDS_MIN = 9;
const DAY_LETTERS = 10;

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
  assert.deepEqual(missing([...tools.map((t) => `logos/${t}.png`), ...tools.filter((t) => !NO_SHOT.includes(t)).map((t) => `shots/${t}.webp`)]), []);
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

test("every post has a time, and no day has more than six", () => {
  const days = Object.values(SCHEDULE).map((at) => at.slice(0, DAY_LETTERS));
  assert.deepEqual(slugs.filter((slug) => Number.isNaN(Date.parse(SCHEDULE[slug] ?? ""))), []);
  assert.deepEqual(Object.keys(SCHEDULE).filter((slug) => !slugs.includes(slug)), []);
  assert.deepEqual(days.filter((day) => days.filter((d) => d === day).length > A_DAY_MAX), []);
});

test("a post opens at its time and never before", () => {
  const last = POSTS[0];
  const at = Date.parse(last.published);
  assert.equal(postBy(last.slug, at - 1), undefined);
  assert.equal(postBy(last.slug, at)?.slug, last.slug);
  assert.ok(!livePosts(at - 1).some((p) => p.slug === last.slug));
  assert.ok(relatedTo(last, POSTS.length, at - 1).every((p) => Date.parse(p.published) < at));
});

test("our own prices are the ones in plans.ts, and every tool has weak spots", () => {
  const items = POSTS.flatMap((p) => p.items);
  assert.equal(TOOLS.agentsendly.at50k, `$${PLANS["50k"].price}`);
  assert.deepEqual(items.filter((i) => i.improve.length < WEAK_SPOTS_MIN).map((i) => i.tool), []);
});

test("no two posts share a sentence", () => {
  const all = POSTS.flatMap((p) => [...new Set(wordsOf(p).split(". ").map((s) => s.trim().toLowerCase()).filter((s) => s.split(" ").length >= SENTENCE_WORDS_MIN))]);
  const seen = new Set<string>();
  assert.deepEqual(all.filter((s) => seen.size === seen.add(s).size), []);
});

test("the writing keeps to the house rules", () => {
  // Hype words, stiff links and long dashes. Accepts "a robust API", rejects "a solid API".
  // https://regex101.com/?regex=%5Cb%28robust%7Cseamless%29%5Cb&testString=a%20robust%20API
  const BANNED = /\b(delve|unlock|leverage|seamless(ly)?|robust|game-changer|supercharge|quietly|obviously|simply|furthermore|moreover)\b|—|!!|let’s dive in|great question/i;
  // A straight apostrophe inside a word. Accepts "it's", rejects "it’s".
  // https://regex101.com/?regex=%5Ba-z%5D%27%5Ba-z%5D&testString=it%27s
  const STRAIGHT = /[a-z]'[a-z]/i;
  // Words that claim a tool is the writer's own or was tried by them. Accepts "our product", rejects "your product".
  // https://regex101.com/?regex=%5Cb%28our%20product%7Cwe%20tested%29%5Cb&testString=our%20product
  const CLAIMS = /\b(our (own )?(product|tool|service|platform)|we (built|build|tested|tried|used)|is ours|unbiased|independent review)\b/i;
  const found = POSTS.flatMap((p) => [BANNED, STRAIGHT, CLAIMS].map((rule) => `${p.title} ${p.description} ${wordsOf(p)}`.match(rule)?.[0]).filter(Boolean).map((hit) => `${p.slug}: ${hit}`));
  assert.deepEqual(found, []);
});

test("text can't close the data script", () => {
  assert.ok(!jsonForHtml({ a: "</script>" }).includes("</"));
});
