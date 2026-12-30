import type { IconName } from "../../components/home/parts";
import type { DEMOS } from "./index.ts";

export type Group = "Email" | "Audience" | "AI" | "Platform";
export type DemoId = (typeof DEMOS)[number];
export type Words = { title: string; text: string };

/** One feature's page at /features/<slug>, its line in the Features menu and its card on /features. */
export type Feature = {
  slug: string;
  name: string;
  /** Under its name in the menu: a few words. */
  menu: string;
  group: Group;
  icon: IconName;
  title: string;
  lead: string;
  /** For search engines: a title up to 60 characters and a description up to 160. */
  seo: { title: string; description: string };
  demo: Words & { id: DemoId };
  points: { title: string; items: Words[] };
  /** A second look at the product, where one drawing isn't enough. */
  more?: Words & { id: DemoId };
  steps: { title: string; items: Words[] };
  /** What it does and doesn't do, in numbers: every limit someone would want to know before signing up. */
  facts: { title: string; text: string; rows: [what: string, value: string][] };
  faq: [question: string, answer: string][];
  /** A section of /docs. */
  docs?: string;
  related: string[];
};
