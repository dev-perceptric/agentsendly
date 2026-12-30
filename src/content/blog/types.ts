// The shape of a blog post. Text may hold [links](/docs), **bold** and `code`; components/blog/Rich.tsx draws them.
import type { ToolId } from "./tools.ts";

export type Block = { p: string } | { list: string[] } | { steps: string[] };
export type Section = { id: string; title: string; blocks: Block[] };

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
  wrap: string;
};

export type Post = {
  slug: string;
  keyword: string;
  title: string;
  description: string;
  category: "Alternatives" | "Best tools";
  published: string;
  updated: string;
  intro: string[];
  before: Section[];
  listTitle: string;
  listIntro: string;
  items: Item[];
  afterList: Section[];
  faq: [question: string, answer: string][];
  close: string[];
};
