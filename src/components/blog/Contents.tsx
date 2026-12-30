"use client";

import { useEffect, useState } from "react";

// "On this page", beside a post: it marks the section you're reading. A closed menu on a phone.

export type Entry = { id: string; title: string; sub?: boolean };

export function Contents({ entries }: { entries: Entry[] }) {
  const [at, setAt] = useState(entries[0]?.id);
  useEffect(() => {
    const heads = entries.map((e) => document.getElementById(e.id)).filter((e) => e !== null);
    const LINE = 140;
    const read = () => setAt(heads.findLast((h) => h.getBoundingClientRect().top <= LINE)?.id ?? entries[0]?.id);
    const see = new IntersectionObserver(read, { rootMargin: `-${LINE}px 0px -60% 0px` });
    heads.forEach((h) => see.observe(h));
    return () => see.disconnect();
  }, [entries]);
  const links = entries.map((e) => (
    <li key={e.id}>
      <a href={`#${e.id}`} aria-current={at === e.id ? "true" : undefined} className={`block border-l-2 py-1.5 leading-snug max-lg:py-2.5 ${e.sub ? "pl-7" : "pl-4"} ${at === e.id ? "dash-l border-transparent bg-signal-pale text-ink" : "border-line text-muted hover:text-ink"}`}>
        {e.title}
      </a>
    </li>
  ));
  return (
    <>
      <details className="rounded-md bg-panel shadow-[0_0_0_1px_var(--border-medium)] lg:hidden">
        <summary className="cursor-pointer px-4 py-3 text-[15px] font-medium text-ink">On this page</summary>
        <ol className="px-4 pb-4 text-[14px]">{links}</ol>
      </details>
      <nav aria-label="On this page" className="sticky top-[92px] hidden max-h-[calc(100dvh-116px)] overflow-y-auto text-[13px] lg:block">
        <p className="mb-3 font-medium text-ink">On this page</p>
        <ol>{links}</ol>
      </nav>
    </>
  );
}
