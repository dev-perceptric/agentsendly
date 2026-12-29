"use client";

import { Hairline, type FigureName } from "@/components/Hairline";

// The drawing on a first screen or a search that finds nothing: one of the app's Hairline figures. The words beside it
// say everything, so screen readers skip it.

export const FIGURE = { domains: "dish", nomatch: "loupe", keys: "padlock", webhooks: "relay", emails: "riffle", templates: "stack", blocked: "sieve" } as const satisfies Record<string, FigureName>;
export type DrawingKind = keyof typeof FIGURE;

const DEFAULT_SIZE = 260;

/** `size` is its width in px; it is four fifths as tall. */
export function Drawing({ kind, size = DEFAULT_SIZE }: { kind: DrawingKind; size?: number }) {
  return (
    <div className="max-w-full shrink-0" style={{ width: size }}>
      <Hairline name={FIGURE[kind]} walk="once" />
    </div>
  );
}
