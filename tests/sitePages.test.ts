// The sitemap's pages. They prove: every address is on the public address, every page exists, and each one opens signed out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { POSTS } from "../src/content/blog";
import { SITE_PAGES, siteUrls } from "../src/lib/sitePages";

const SRC = join(import.meta.dirname, "../src");

test("every address is on the public address", () => {
  const urls = siteUrls("https://agentsendly.com");
  assert.deepEqual(urls.slice(0, SITE_PAGES.length), ["https://agentsendly.com/", "https://agentsendly.com/docs", "https://agentsendly.com/blog", "https://agentsendly.com/privacy", "https://agentsendly.com/terms"]);
  for (const p of POSTS) assert.ok(urls.includes(`https://agentsendly.com/blog/${p.slug}`), p.slug);
});

test("every page exists and opens signed out", () => {
  const proxy = readFileSync(join(SRC, "proxy.ts"), "utf8");
  for (const path of SITE_PAGES) {
    assert.ok(existsSync(join(SRC, "app", path, "page.tsx")), path);
    assert.ok(proxy.includes(`path === "${path}"`) || proxy.includes(`"${path}",`), path);
  }
});
