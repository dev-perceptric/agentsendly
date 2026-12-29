"use client";

import { useState } from "react";
import { Check, Copy } from "../Icons";
import { copyText } from "./CopyButton";
import { toast } from "./Toaster";
import { Button } from "./ui";

/** Copy with a check for a moment after; a copy the browser refused says so. */
export function useCopied() {
  const [done, setDone] = useState("");
  const copy = async (what: string, text: string) => {
    if (!(await copyText(text))) {
      toast({ text: "Copy failed. Select the text and copy it manually.", tone: "error" });
      return false;
    }
    setDone(what);
    setTimeout(() => setDone((d) => (d === what ? "" : d)), 1600);
    return true;
  };
  return { done, copy };
}

/**
 * Code to paste, with its own bar: a label, anything else for the bar, and Copy. `tall`: a long file scrolls inside the
 * box, under its Copy button. `wrap`: long lines wrap instead of scrolling sideways. `prose`: words, not code, so lines
 * break between words. `what`: what Copy copies. `primary`: Copy is the view's one black button.
 */
export function CodeBox({ code, label = "Code", bar, tall = false, wrap = false, prose = false, what = "code", primary = false, disabled = false }: { code: string; label?: string; bar?: React.ReactNode; tall?: boolean; wrap?: boolean; prose?: boolean; what?: string; primary?: boolean; disabled?: boolean }) {
  const { done, copy } = useCopied();
  return (
    <div className="overflow-hidden rounded-[10px] bg-card shadow-rest">
      <div className="flex items-start gap-2 border-b border-line px-3 py-2">
        <div className="flex min-h-[28px] min-w-0 flex-1 items-center">{bar ?? <span className="font-mono text-[11px] tracking-[0.04em] text-muted uppercase">{label}</span>}</div>
        <Button size="sm" variant={primary ? "primary" : "ghost"} disabled={disabled} onClick={() => void copy("code", code)}>
          {done === "code" ? <Check size={13} /> : <Copy size={13} />}
          {done === "code" ? "Copied" : `Copy ${what}`}
        </Button>
      </div>
      <pre className={`m-0 overflow-x-auto bg-paper px-4 py-3.5 font-mono text-[12px] leading-[1.6] text-body ${prose ? "[overflow-wrap:anywhere] whitespace-pre-wrap" : wrap ? "break-all whitespace-pre-wrap" : "whitespace-pre"} ${tall ? "max-h-[440px] overflow-y-auto" : ""}`}>
        {code}
      </pre>
    </div>
  );
}
