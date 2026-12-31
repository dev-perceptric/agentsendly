"use client";

import { useState } from "react";
import type { Card, Category } from "@/content/blog/types";
import { PostCard } from "./PostCard";

// The blog's posts, with a search box and one filter for each kind. The newest one leads until you search or filter.

const KINDS: Category[] = ["How-to", "Best tools", "Alternatives", "Comparisons", "Pricing"];
const PAGE = 24;

export function PostList({ posts }: { posts: Card[] }) {
  const [words, setWords] = useState("");
  const [kind, setKind] = useState<Category | "">("");
  const [shown, setShown] = useState(PAGE);
  const asked = words.toLowerCase().split(" ").filter(Boolean);
  const found = posts.filter((p) => (!kind || p.category === kind) && asked.every((w) => `${p.title} ${p.description}`.toLowerCase().includes(w)));
  const all = !kind && !asked.length;
  const [first, ...rest] = found;
  const grid = all ? rest : found;
  const kinds = KINDS.filter((k) => posts.some((p) => p.category === k));
  return (
    <>
      <div className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-3">
        <div role="group" aria-label="Kind of post" className="flex flex-wrap gap-2">
          {["" as const, ...kinds].map((k) => (
            <button key={k || "all"} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setShown(PAGE); }} className={`h-9 rounded-full px-4 text-[14px] max-sm:h-11 ${kind === k ? "bg-ink text-paper" : "bg-panel text-ink shadow-[0_0_0_1px_var(--border-medium)] hover:shadow-[0_0_0_1px_var(--text-primary)]"}`}>
              {k || "All"}
            </button>
          ))}
        </div>
        <input type="search" value={words} onChange={(e) => { setWords(e.target.value); setShown(PAGE); }} aria-label="Search the blog" placeholder="Search by tool or topic" className="h-9 w-full rounded-full bg-panel px-4 text-[14px] text-ink shadow-[0_0_0_1px_var(--border-medium)] outline-none focus:shadow-[0_0_0_2px_var(--color-signal)] max-sm:h-11 max-sm:text-[16px] sm:ml-auto sm:w-[260px]" />
      </div>
      <p role="status" className="mt-5 font-mono text-[13px] text-muted">{found.length === 1 ? "1 guide" : `${found.length} guides`}</p>
      <div className="mt-4 space-y-5">
        {all && first ? <PostCard post={first} wide /> : null}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {grid.slice(0, shown).map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
        {found.length ? null : <p className="py-10 text-[16px] text-muted">Nothing matches that yet. Try the name of one tool, or a shorter word.</p>}
        {grid.length > shown ? (
          <button type="button" onClick={() => setShown(shown + PAGE)} className="mx-auto flex h-11 items-center rounded-full bg-panel px-6 text-[14px] text-ink shadow-[0_0_0_1px_var(--border-medium)] hover:shadow-[0_0_0_1px_var(--text-primary)]">Show more</button>
        ) : null}
      </div>
    </>
  );
}
