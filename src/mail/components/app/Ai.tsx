// How AI shows up in the app: one small mark made of pixels, beside AI controls and where the AI speaks, and three dots
// while anything loads.

/** The mark's pixels on a 9 by 9 grid: x, y, width, height. */
const PIXELS: [number, number, number, number][] = [[3, 0, 1, 1], [3, 1, 1, 1], [2, 2, 3, 1], [0, 3, 7, 1], [2, 4, 3, 1], [3, 5, 1, 1], [3, 6, 1, 1], [7, 6, 1, 1], [6, 7, 3, 1], [7, 8, 1, 1]];

export function AiMark({ size = 16, working = false, className = "" }: { size?: number; working?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 9 9" width={size} height={size} aria-hidden="true" shapeRendering="crispEdges" className={`shrink-0 fill-current ${working ? "animate-pulse" : ""} ${className}`}>
      {PIXELS.map(([x, y, w, h]) => (
        <rect key={`${x},${y}`} x={x} y={y} width={w} height={h} />
      ))}
    </svg>
  );
}

/** The mark on a tile, where the AI speaks. */
export function AiAvatar({ size = 28, working = false }: { size?: number; working?: boolean }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-md bg-ink text-card" style={{ width: size, height: size }}>
      <AiMark size={Math.round(size / 2)} working={working} />
    </span>
  );
}

/** On anything the AI made, with the words for screen readers and on hover. */
export function AiTag() {
  return (
    <span role="img" aria-label="Written by AI" title="Written by AI" className="inline-flex size-[18px] shrink-0 items-center justify-center align-middle text-muted">
      <AiMark size={12} />
    </span>
  );
}

/** Loading: three dots bouncing. */
export function Dots({ className = "" }: { className?: string }) {
  return (
    <span role="status" aria-label="Loading" className={`inline-flex items-center gap-1 ${className}`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="dot-bounce size-1.5 rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
