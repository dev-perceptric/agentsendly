"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Ban, Check, ChevronsUpDown, Globe, Inbox, KeyRound, ListChecks, LogOut, Mail, Megaphone, PanelLeftClose, PanelLeftOpen, ScrollText, Settings, UsersRound, Webhook, Workflow } from "lucide-react";
import { Avatar, IconButton, Input } from "./ui";
import { Floating, HoverTip } from "./Floating";
import { tell } from "./Dialogs";
import { Logo } from "./Logo";
import { signOut } from "@/app/login/actions";
import { switchWorkspace } from "@/app/(app)/actions";

const ITEMS: { href: string; label: string; icon: React.ReactNode }[] = [
  { href: "/emails", label: "Emails", icon: <Mail /> },
  { href: "/campaigns", label: "Campaigns", icon: <Megaphone /> },
  { href: "/automations", label: "Automations", icon: <Workflow /> },
  { href: "/inbox", label: "Inbox", icon: <Inbox /> },
  { href: "/audience", label: "Audience", icon: <UsersRound /> },
  { href: "/logs", label: "Logs", icon: <ScrollText /> },
  { href: "/domains", label: "Domains", icon: <Globe /> },
  { href: "/blocked", label: "Blocked", icon: <Ban /> },
  { href: "/keys", label: "API keys", icon: <KeyRound /> },
  { href: "/webhooks", label: "Webhooks", icon: <Webhook /> },
];

// The sidebar is ruled off from the page by one hairline, with a plus where the lines cross. Each link has its icon in a
// small square: white when closed, dithered blue when open, like the routes on the homepage. Settings is at
// the bottom, above the account.
// On a computer the sidebar collapses to icons (`rail:` classes, set by data-rail on <html>): RailScript in the app
// layout sets it from localStorage before the first paint, so a collapsed sidebar never opens wide first.
const item = "group relative flex h-[38px] shrink-0 items-center max-md:h-11 gap-3 rounded-md px-2 text-[14px] whitespace-nowrap transition-[background-color,color] duration-[var(--duration-instant)] rail:w-10 rail:justify-center rail:self-center rail:px-0 [&_svg]:size-4";
/** The square an icon sits in. */
const tile = "flex size-[26px] shrink-0 items-center justify-center rounded-[3px] transition-colors duration-[var(--duration-instant)] [&_svg]:size-[15px]";
const tileOn = "px-fill text-white";
const tileOff = "bg-panel text-muted shadow-chip group-hover:text-ink";
const itemOn = "text-ink";
const itemOff = "text-muted hover:text-ink";

const RAIL_KEY = "agentsendly:sidebar";
const railOn = () => document.documentElement.dataset.rail === "collapsed";
function watchRail(change: () => void) {
  const seen = new MutationObserver(change);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-rail"] });
  return () => seen.disconnect();
}
/** Whether the sidebar is collapsed to icons (always false on the server and before hydration). */
const useRail = () => useSyncExternalStore(watchRail, railOn, () => false);

/** Sets the collapsed sidebar from localStorage before the page paints. Rendered once, in the app layout. */
export function RailScript() {
  const js = `try{if(localStorage.getItem(${JSON.stringify(RAIL_KEY)})==="collapsed")document.documentElement.dataset.rail="collapsed"}catch(e){}`;
  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}

function toggleRail() {
  const el = document.documentElement;
  const collapse = !railOn();
  if (collapse) el.dataset.rail = "collapsed";
  else delete el.dataset.rail;
  try {
    if (collapse) localStorage.setItem(RAIL_KEY, "collapsed");
    else localStorage.removeItem(RAIL_KEY);
  } catch {
    /* private window or blocked storage: it still collapses, just isn't remembered */
  }
}

function NavLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  const rail = useRail();
  const path = usePathname();
  const on = path === href || path.startsWith(`${href}/`);
  const ref = useRef<HTMLAnchorElement>(null);
  // Every link prefetches down to the loading screen, so a click shows it at once. The whole page is rendered ahead
  // only for the link someone points at or tabs to; fully prefetching every page on every load (and again after
  // every refresh) kept the server busy rendering pages nobody opened.
  const [warm, setWarm] = useState(false);
  // On a phone the links are one row that scrolls sideways: keep the open page's link in view.
  useEffect(() => {
    if (on && window.matchMedia("(max-width: 767px)").matches) ref.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [on]);
  return (
    <Link ref={ref} href={href} prefetch={warm ? true : null} onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)} aria-current={on ? "page" : undefined} className={`${item} ${on ? itemOn : itemOff}`}>
      <span className={`${tile} ${on ? tileOn : tileOff}`}>{icon}</span>
      <span className="rail:sr-only">{label}</span>
      {rail ? <HoverTip text={label} placement="right-start" /> : null}
    </Link>
  );
}

export type SidebarProps = {
  name: string;
  email: string;
  workspace: string;
  workspaceId: string;
  workspaces: { id: string; name: string }[];
  /** Shows "Get started" on top, until the workspace is live or its owner skips it. */
  setup?: boolean;
};

export function Sidebar({ name, email, workspace, workspaceId, workspaces, setup = false }: SidebarProps) {
  const rail = useRail();
  return (
    <aside className="relative z-10 flex shrink-0 flex-col gap-2 border-b border-line bg-paper px-3 pt-2.5 pb-2 md:w-[244px] md:gap-3 md:border-r md:border-b-0 md:pt-0 md:pb-3 rail:w-[64px] rail:px-2">
      {/* The logo, then the workspace. On a phone they share one row with the mark; on a computer the wordmark
          sits above it, and the collapsed sidebar shows the mark alone. */}
      <div className="flex items-center gap-2 md:flex-col md:items-stretch md:gap-3">
        <div className="flex shrink-0 items-center justify-between md:plus-r md:-mx-3 md:h-[68px] md:border-b md:border-line md:pr-3 md:pl-4 rail:-mx-2 rail:justify-center rail:px-0">
          <Link href="/emails" aria-label="AgentSendly" className="flex h-9 shrink-0 items-center rounded-md rail:justify-center">
            <Logo variant="stacked" title="" className="size-7 md:hidden rail:block" />
            <Logo variant="wordmark" title="" className="hidden h-[23px] w-auto md:block rail:hidden" />
          </Link>
          <span className="hidden md:flex rail:hidden">
            <IconButton label="Collapse sidebar" align="end" onClick={toggleRail}>
              <PanelLeftClose />
            </IconButton>
          </span>
        </div>
        <WorkspaceSwitcher current={workspaceId} name={workspace} all={workspaces} />
      </div>
      <nav aria-label="Main" className="-mx-3 flex gap-1 overflow-x-auto px-3 pb-0.5 [scrollbar-width:none] md:mx-0 md:min-h-0 md:flex-1 md:flex-col md:gap-0.5 md:overflow-y-auto md:px-0 md:pt-1 md:pb-0">
        {setup ? <NavLink href="/welcome" label="Get started" icon={<ListChecks />} /> : null}
        {ITEMS.map((n) => (
          <NavLink key={n.href} {...n} />
        ))}
        {/* Everyone has Settings: people who don't run the workspace get their own account there (two-step sign-in,
            devices, their data, sign out). */}
        <span className="contents md:hidden">
          <NavLink href="/settings" label="Settings" icon={<Settings />} />
        </span>
      </nav>
      <div className="hidden flex-col gap-2 md:flex">
        <div className="flex flex-col gap-0.5">
          <NavLink href="/settings" label="Settings" icon={<Settings />} />
        </div>
        <div className="flex items-center gap-2 -mx-3 border-t border-line px-4 pt-3 rail:mx-0 rail:flex-col rail:px-0">
          <span title={rail ? `${name}, ${email}` : undefined} className="flex">
            <Avatar label={name} size={28} />
          </span>
          <div className="min-w-0 flex-1 rail:hidden">
            <p className="truncate text-[14px] font-medium">{name}</p>
            <p className="truncate text-[13px] text-muted">{email}</p>
          </div>
          <form action={signOut}>
            <IconButton type="submit" label="Sign out" tip="top" align="end">
              <LogOut size={15} />
            </IconButton>
          </form>
        </div>
        {/* Open, the sidebar collapses from beside the logo; collapsed, it opens from here. */}
        <span className="hidden justify-center rail:flex">
          <IconButton label="Expand sidebar" tip="top" align="start" onClick={toggleRail}>
            <PanelLeftOpen />
          </IconButton>
        </span>
      </div>
    </aside>
  );
}

const MENU = "min-w-56 rounded-lg bg-panel p-1.5 text-[14px] shadow-menu";
const ROW = "flex h-8 w-full items-center gap-2 rounded-sm px-2.5 text-left hover:bg-hover";
/** More workspaces than this, and the menu gets a search box. */
const SEARCH_FROM = 8;

/** The open workspace, and the way to another one. With only one, its name. */
function WorkspaceSwitcher({ current, name, all }: { current: string; name: string; all: { id: string; name: string }[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [busy, start] = useTransition();
  const button = useRef<HTMLButtonElement>(null);
  if (all.length < 2)
    return (
      <p className="flex h-9 min-w-0 flex-1 items-center text-[14px] font-medium md:flex-none rail:hidden" title={name}>
        <span className="truncate">{name}</span>
      </p>
    );
  const searchable = all.length > SEARCH_FROM;
  const term = searchable ? q.trim().toLowerCase() : "";
  const shown = term ? all.filter((w) => w.name.toLowerCase().includes(term)) : all;
  const pick = (id: string) => {
    setOpen(false);
    if (id === current) return;
    start(async () => {
      // The switch action revalidates the whole layout, and its answer already carries the new pages: no refresh here.
      const r = await switchWorkspace(id);
      if (r.error) await tell("Couldn't switch", r.error);
    });
  };
  return (
    <div className="min-w-0 flex-1 md:w-full md:flex-none rail:flex rail:justify-center">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={() => {
          setQ("");
          setOpen(!open);
        }}
        title={name}
        className="flex h-10 w-full items-center gap-2 rounded-md bg-panel px-3 text-left text-[14px] shadow-outline transition-shadow hover:shadow-input-hover aria-expanded:shadow-focus disabled:opacity-60 rail:size-10 rail:justify-center rail:px-0"
      >
        {/* The collapsed sidebar has room for one letter. */}
        <span aria-hidden="true" className="hidden rail:block">
          {[...name][0]?.toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate rail:sr-only">{name}</span>
        <ChevronsUpDown size={14} className="shrink-0 text-muted rail:hidden" />
      </button>
      {open ? (
        <Floating anchor={button} placement="bottom-start" matchWidth onClose={() => setOpen(false)} role="menu" className={MENU}>
          {searchable ? <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search workspaces" aria-label="Search workspaces" className="mb-1 h-8" /> : null}
          <div className="max-h-72 overflow-y-auto">
            {shown.map((w) => (
              <button key={w.id} type="button" role="menuitem" className={ROW} onClick={() => pick(w.id)}>
                <span className="min-w-0 flex-1 truncate">{w.name}</span>
                {w.id === current ? <Check size={14} /> : null}
              </button>
            ))}
            {term && !shown.length ? <p className="flex h-8 items-center px-2.5 text-muted">No matches</p> : null}
          </div>
        </Floating>
      ) : null}
    </div>
  );
}
