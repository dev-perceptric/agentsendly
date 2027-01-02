import { livePosts } from "../content/blog/index.ts";
import { featurePath, FEATURES } from "../content/features/index.ts";

// The pages search engines may list: open signed out, with something to read. Pure, so tests/sitePages.test.ts runs it.
export const SITE_PAGES = ["/", "/docs", "/features", "/pricing", "/blog", "/privacy", "/terms"] as const;

export const siteUrls = (origin: string) => [...SITE_PAGES, ...FEATURES.map((f) => featurePath(f.slug)), ...livePosts().map((p) => `/blog/${p.slug}`)].map((path) => new URL(path, origin).href);
