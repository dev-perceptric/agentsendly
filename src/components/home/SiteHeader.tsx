"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { featurePath, GROUPS, inGroup } from "@/content/features";
import type { Group } from "@/content/features/types";
import { Logo } from "../Logo";
import { Icon } from "./parts";

// The bar on top of the homepage and the feature pages. "Features" opens a panel with every feature page; on a phone one
// button opens the same list with the rest of the site under it. The links are in the page before it opens, so search
// engines and people without JavaScript have them too (/features lists them all).

type Open = "features" | "menu" | null;
const LINKS: [href: string, name: string][] = [["#how", "How it works"], ["#agents", "Agents"], ["#developers", "Developers"], ["/docs", "Docs"], ["#pricing", "Pricing"], ["#faq", "FAQ"]];
/** The panel's columns: Audience and AI are short, so they share one. */
const COLUMNS: Group[][] = [["Email"], ["Audience", "AI"], ["Platform"]];
const lineOf = (g: Group) => GROUPS.find((x) => x.name === g)!.line;

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [open, setOpen] = useState<Open>(null);
  const bar = useRef<HTMLElement>(null);
  const to = (href: string) => (href.startsWith("#") && !home ? `/${href}` : href);
  const close = () => setOpen(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(null);
      bar.current?.querySelector<HTMLElement>(`[data-opens="${open}"]`)?.focus();
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("focusin", out);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("focusin", out);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const opener = (what: Exclude<Open, null>) => ({ type: "button" as const, "data-opens": what, "aria-expanded": open === what, "aria-controls": "site-menu", onClick: () => setOpen(open === what ? null : what) });
  return (
    <header className="top" ref={bar}>
      <div className="in px">
        <a className="logo" href={home ? "#home" : "/"} aria-label="AgentSendly">
          <Logo title="" />
        </a>
        <nav aria-label="Site">
          <button {...opener("features")}>
            Features
            <Icon name="down" />
          </button>
          {LINKS.map(([href, name]) => (
            <a key={href} href={to(href)}>
              {name}
            </a>
          ))}
        </nav>
        <div className="r">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn k" href="/signup">
            Start free
          </Link>
          <button {...opener("menu")} className="btn mb">
            {open === "menu" ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <div id="site-menu" className="mega" hidden={!open} data-kind={open ?? "features"}>
        <div className="mg">
          {COLUMNS.map((groups) => (
            <div key={groups[0]}>
              {groups.map((g) => (
                <div key={g} className="mgg">
                  <p className="mgt">
                    <b>{g}</b>
                    <span>{lineOf(g)}</span>
                  </p>
                  <ul>
                    {inGroup(g).map((f) => (
                      <li key={f.slug}>
                        <Link href={featurePath(f.slug)} onClick={close}>
                          <i>
                            <Icon name={f.icon} />
                          </i>
                          <span>
                            <b>{f.name}</b>
                            <span>{f.menu}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
        <ul className="mgs">
          {[...LINKS, ["/login", "Sign in"] as const].map(([href, name]) => (
            <li key={href}>
              <a href={to(href)} onClick={close}>
                {name}
              </a>
            </li>
          ))}
        </ul>
        <div className="mgf">
          <Link href="/features" onClick={close}>
            See all features
          </Link>
        </div>
      </div>
    </header>
  );
}
