"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** A small layer under an anchor, above the page, closed by a click away or Escape. */
export function Popover({ anchor, onClose, children, width = 300 }: { anchor: HTMLElement | null; onClose: () => void; children: React.ReactNode; width?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; max: number } | null>(null);
  useLayoutEffect(() => {
    if (!anchor) return;
    // Below the anchor when it fits; above when there's more room there. Either way it scrolls inside the screen.
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const h = box.current?.scrollHeight ?? 0;
      const below = window.innerHeight - r.bottom - 12;
      const above = r.top - 12;
      const up = h > below && above > below;
      const max = Math.max(120, up ? above : below);
      setPos({ left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), top: up ? Math.max(8, r.top - 4 - Math.min(h, max)) : r.bottom + 4, max });
    };
    place();
    // Once it has drawn, its height is known: place it again.
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor, width]);
  useEffect(() => {
    const away = (e: MouseEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t) || anchor?.contains(t)) return;
      // Menus opened from inside (the app's Select) live in their own layer.
      if ((t as HTMLElement).closest?.('[role="listbox"]')) return;
      onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [anchor, onClose]);
  if (!pos) return null;
  return createPortal(
    <div ref={box} style={{ position: "fixed", left: pos.left, top: pos.top, width, maxHeight: pos.max }} className="anim-rise-sm z-[95] overflow-y-auto rounded-lg bg-card shadow-rest text-[13px] shadow-float">
      {children}
    </div>,
    document.body,
  );
}
