// The blog's posts. A post is one file in posts/. Its time in schedule.ts decides when the site shows it, so posts go
// live by themselves, with no deploy. docs/blog/README.md says how to add one.
import { FILES } from "./posts/index.ts";
import { SCHEDULE } from "./schedule.ts";
import type { Card, Post } from "./types.ts";

/** Every post, the ones still waiting too, newest first. */
export const POSTS: Post[] = FILES.map((f) => ({ ...f, published: SCHEDULE[f.slug], updated: f.updated ?? SCHEDULE[f.slug] })).sort((a, b) => b.published.localeCompare(a.published));

export const isLive = (p: Post, now = Date.now()) => Date.parse(p.published) <= now;
export const livePosts = (now = Date.now()) => POSTS.filter((p) => isLive(p, now));
export const postBy = (slug: string, now = Date.now()) => livePosts(now).find((p) => p.slug === slug);

/** The live posts nearest to this one: the ones it names, then the same kind, then the most tools in common. */
export function relatedTo(post: Post, count: number, now = Date.now()): Post[] {
  const tools = new Set(post.items.map((i) => i.tool));
  const near = (p: Post) => (post.related?.includes(p.slug) ? 2 : 0) + p.items.filter((i) => tools.has(i.tool)).length / Math.max(1, p.items.length) + (p.category === post.category ? 0.5 : 0);
  return livePosts(now).filter((p) => p.slug !== post.slug).sort((a, b) => near(b) - near(a)).slice(0, count);
}

const WORDS_A_MINUTE = 220;
const textOf = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(textOf).join(" ") : v && typeof v === "object" && !("code" in v) ? Object.values(v).map(textOf).join(" ") : "");
/** All the words of a post, without its code, for the reading time and the tests. */
export const wordsOf = (p: Post) => textOf([p.intro, p.before, p.listIntro, p.items, p.afterList, p.faq, p.close]);
export const minutesOf = (p: Post) => Math.max(1, Math.round(wordsOf(p).split(/\s+/).length / WORDS_A_MINUTE));
export const cardOf = (p: Post): Card => ({ slug: p.slug, title: p.title, description: p.description, category: p.category, published: p.published, minutes: minutesOf(p), tools: p.items.length });
