// The sitemap's pages. They prove: every address is on the public address, a post
// that's still waiting for its time isn't listed, every page exists, and each one opens signed out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { livePosts, POSTS } from "../src/content/blog";
import { FEATURES } from "../src/content/features";
import { SITE_PAGES, siteUrls } from "../src/lib/sitePages";

const SRC = join(import.meta.dirname, "../src");

test("every address is on the public address", () => {
  const urls = siteUrls("https://agentsendly.com");
  assert.deepEqual(urls.slice(0, SITE_PAGES.length), ["https://agentsendly.com/", "https://agentsendly.com/docs", "https://agentsendly.com/features", "https://agentsendly.com/pricing", "https://agentsendly.com/blog", "https://agentsendly.com/privacy", "https://agentsendly.com/terms"]);
  assert.equal(urls.length, SITE_PAGES.length + FEATURES.length + livePosts().length);
  assert.deepEqual(
    POSTS.filter((p) => urls.includes(`https://agentsendly.com/blog/${p.slug}`)).map((p) => p.slug),
    livePosts().map((p) => p.slug),
  );
});

test("every page exists and opens signed out", () => {
  const proxy = readFileSync(join(SRC, "proxy.ts"), "utf8");
  for (const path of SITE_PAGES) {
    assert.ok(existsSync(join(SRC, "app", path, "page.tsx")), path);
    assert.ok(proxy.includes(`path === "${path}"`) || proxy.includes(`"${path}",`), path);
  }
});
