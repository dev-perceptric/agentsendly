// The blog's posts, newest first. A post is one file in posts/, listed here. docs/blog/README.md says how to add one.
import { sendgridAlternatives } from "./posts/sendgrid-alternatives.ts";
import { transactionalEmailServices } from "./posts/transactional-email-services.ts";
import type { Post } from "./types.ts";

export const POSTS: Post[] = [transactionalEmailServices, sendgridAlternatives].sort((a, b) => b.published.localeCompare(a.published));
export const postBy = (slug: string) => POSTS.find((p) => p.slug === slug);

const WORDS_A_MINUTE = 220;
const textOf = (v: unknown): string => (typeof v === "string" ? v : Array.isArray(v) ? v.map(textOf).join(" ") : v && typeof v === "object" ? Object.values(v).map(textOf).join(" ") : "");
/** All the words of a post, for the reading time and the tests. */
export const wordsOf = (p: Post) => textOf([p.intro, p.before, p.listIntro, p.items, p.afterList, p.faq, p.close]);
export const minutesOf = (p: Post) => Math.max(1, Math.round(wordsOf(p).split(/\s+/).length / WORDS_A_MINUTE));
