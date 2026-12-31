// The shape of a blog post. Text may hold [links](/docs), **bold** and `code`; components/blog/Rich.tsx draws them.
import type { ToolId } from "./tools.ts";

export type Table = { head: string[]; rows: string[][] };
/** An email to copy: its subject line and its paragraphs. */
export type Sample = { name: string; subject: string; text: string[] };
export type Block = { p: string } | { list: string[] } | { steps: string[] } | { table: Table } | { code: string; name: string } | { email: Sample };
export type Section = { id: string; title: string; blocks: Block[] };
export type Category = "Alternatives" | "Best tools" | "Comparisons" | "Pricing" | "How-to";

/** One tool in a list. What it costs comes from tools.ts, so a price is written down once. */
export type Item = {
  tool: ToolId;
  best: string;
  like: string;
  body: string[];
  /** A feature and the plan it starts on. */
  features: [what: string, plan: string][];
  good: string[];
  improve: string[];
  /** Who should choose it, and who will be happier elsewhere. */
  pick: string;
  skip: string;
  wrap: string;
};

/** A post as its file in posts/ holds it. When it goes live is in schedule.ts. */
export type PostFile = {
  slug: string;
  keyword: string;
  title: string;
  description: string;
  category: Category;
  /** The day its facts were last checked again, when that's after it went live. */
  updated?: string;
  intro: string[];
  before: Section[];
  listTitle: string;
  listIntro: string;
  items: Item[];
  afterList: Section[];
  faq: [question: string, answer: string][];
  close: string[];
  related?: string[];
};

/** A how-to guide as its file holds it: sections in place of a list of tools. */
export type GuideFile = {
  slug: string;
  keyword: string;
  title: string;
  description: string;
  updated?: string;
  intro: string[];
  sections: Section[];
  faq: [question: string, answer: string][];
  close: string[];
  /** Three posts to read next. */
  related: [string, string, string];
};
/** A guide in a post's shape, so the list, the page and the tests treat both alike. */
export const guide = ({ sections, related, ...g }: GuideFile): PostFile => ({ ...g, category: "How-to", before: sections, listTitle: "", listIntro: "", items: [], afterList: [], related });

export type Post = PostFile & { published: string; updated: string };

/** What a card in the blog's list shows. */
export type Card = Pick<Post, "slug" | "title" | "description" | "category" | "published"> & { minutes: number; tools: number };
