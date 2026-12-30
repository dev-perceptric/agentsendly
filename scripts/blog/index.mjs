// Writes src/content/blog/posts/index.ts from the files in that folder. Run it after adding or removing a post.
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../../src/content/blog/posts/", import.meta.url));
const slugs = readdirSync(DIR).filter((f) => f.endsWith(".ts") && f !== "index.ts").map((f) => f.slice(0, -".ts".length)).sort();
const nameOf = (slug) => `p${slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("")}`;
writeFileSync(`${DIR}index.ts`, [
  "// Every post file. Made by `node scripts/blog/index.mjs`, so don't edit it by hand.",
  'import type { PostFile } from "../types.ts";',
  ...slugs.map((s) => `import { post as ${nameOf(s)} } from "./${s}.ts";`),
  "",
  "export const FILES: PostFile[] = [",
  ...slugs.map((s) => `  ${nameOf(s)},`),
  "];",
  "",
].join("\n"));
console.log(slugs.length, "posts");
