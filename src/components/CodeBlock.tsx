"use client";

import { useState } from "react";
import { CopyButton, Segmented } from "./ui";

// Code on a page people read: one piece, or the same thing in several languages with a switch, and a copy button.

export function CodeBlock({ name, code }: { name: string; code: string | { id: string; label: string; code: string }[] }) {
  const list = typeof code === "string" ? [{ id: "one", label: name, code }] : code;
  const [at, setAt] = useState(list[0].id);
  const now = list.find((c) => c.id === at) ?? list[0];
  return (
    <figure className="overflow-hidden rounded-[4px] border border-line bg-card">
      <figcaption className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-1.5 pr-2 pl-4 text-[13px] text-muted">
        {list.length > 1 ? <Segmented size="sm" label={name} value={now.id} onChange={setAt} options={list.map((c) => ({ value: c.id, label: c.label }))} /> : <span>{name}</span>}
        <CopyButton text={now.code} label="Copy the code" />
      </figcaption>
      <pre tabIndex={0} aria-label={name} className="overflow-x-auto px-4 py-3.5 font-mono text-[12.5px] leading-[1.65] text-ink">
        {now.code}
      </pre>
    </figure>
  );
}
