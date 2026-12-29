"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AppWindow, CreditCard, Globe, LogOut, ScrollText, Settings2, Trash2, Type, UserRound, Users } from "lucide-react";
import { Button, CopyButton, Field, IconButton, Input, Loading, PaneHead, Panel, Row, RowIcon, Rows, timeAgo } from "./ui";
import { askConfirm, askText, tell } from "./Dialogs";
import { Select } from "./Select";
import { Loader } from "./Loader";
import { BillingSection, type BillingInfo } from "./BillingSection";
import { MembersSection, type MembersInfo } from "./TeamSettings";
import { AuditLog } from "./AuditLog";
import { DataExport } from "./DataExport";
import { TwoFactor } from "./TwoFactor";
import { Devices } from "./Devices";
import { RequireTwoFactor } from "./RequireTwoFactor";
import type { ExportView } from "@/lib/exportRules";
import { knownTab, settingsGroups, type SettingsTab } from "@/app/(app)/settings/tabs";
import { deleteMyAccount, deleteWorkspace, removeConnectedApp, saveWorkspace } from "@/app/(app)/settings/actions";
import type { ConnectedApp } from "@/lib/oauth/store";
import { accessLabel } from "@/lib/api/accessLevels";
import { fmtDate } from "@/lib/format";
import { signOut } from "@/app/login/actions";

const TAB_ICON: Record<SettingsTab, React.ReactNode> = {
  general: <Settings2 />,
  members: <Users />,
  audit: <ScrollText />,
  billing: <CreditCard />,
  apps: <AppWindow />,
  account: <UserRound />,
};

const zones = () => (typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"]);

type Exports = { account: ExportView | null; workspace: ExportView | null };

/** What the page read for the open tab, and nothing for the others. */
export type SettingsData =
  | { tab: "general"; exports: Exports }
  | { tab: "members"; team: MembersInfo }
  | { tab: "audit"; people: { userId: string; name: string; email: string }[] }
  | { tab: "apps"; apps: ConnectedApp[]; url: string }
  | { tab: "billing"; billing: BillingInfo }
  | { tab: "account"; exports: Exports };

/** A short "Saved" or the error, after a save. */
export function SaveNote({ msg }: { msg: string }) {
  return msg ? (
    <span role="status" className={`text-[13px] ${msg === "Saved" ? "text-success" : "text-danger"}`}>
      {msg}
    </span>
  ) : null;
}

/**
 * Settings: a nav on the left (a row of tabs on a phone) and one pane at a time. The open pane is in
 * the address (`?tab=members`) and the page reads only that pane's data (`data`); picking another pane changes the
 * address, so the server reads that one's. Older links with a hash (`#members`, `#billing`) open the same pane. `owner`
 * adds Delete workspace to General; `accountOnly` (members who don't run the workspace) shows only Your account.
 */
export function SettingsView({ name, timezone, data, owner = false, email, accountOnly = false }: { name: string; timezone: string; data: SettingsData; owner?: boolean; email: string; accountOnly?: boolean }) {
  const [tz, setTz] = useState(timezone);
  const groups = settingsGroups(!accountOnly);
  const router = useRouter();
  const [pending, start] = useTransition();
  // The picked tab shows in the nav at once; its pane waits for the server's data.
  const [tab, setTab] = useOptimistic<SettingsTab>(data.tab);
  const go = (t: SettingsTab) =>
    start(() => {
      setTab(t);
      router.replace(`/settings?tab=${t}`, { scroll: false });
    });
  // An older link with a hash (#members) opens that pane. Read in the browser only.
  useEffect(() => {
    const fromHash = knownTab(window.location.hash.slice(1), !accountOnly);
    if (!fromHash || fromHash === data.tab || new URLSearchParams(window.location.search).has("tab")) return;
    start(() => {
      setTab(fromHash);
      router.replace(`/settings?tab=${fromHash}`, { scroll: false });
    });
  }, [accountOnly, data.tab, router, setTab]);
  // On a phone the panes are one row of tabs that scrolls sideways: keep the open one in view.
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  return (
    <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-5 md:flex-row md:gap-10">
      <nav ref={nav} aria-label="Settings" className="-mx-4 flex shrink-0 gap-1 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] md:sticky md:top-0 md:mx-0 md:w-48 md:flex-col md:gap-0.5 md:self-start md:overflow-visible md:px-0">
        {groups.map((g) => (
          <div key={g.label} role="group" aria-label={g.label} className="contents md:flex md:flex-col md:gap-0.5">
            {g.tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={tab === t.id ? "page" : undefined}
                onClick={() => {
                  if (t.id !== tab) go(t.id);
                }}
                className={`flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-left [&_svg]:size-4 [&_svg]:text-muted text-[14px] whitespace-nowrap transition-[background-color,box-shadow,color] duration-[var(--duration-fast)] ${tab === t.id ? "dash-l text-ink [&_svg]:text-signal" : "text-body hover:bg-hover hover:text-ink"}`}
              >
                {TAB_ICON[t.id]}
                {t.label}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex max-w-[760px] min-w-0 flex-1 flex-col gap-5">{pending || tab !== data.tab ? <Loading /> : <Pane data={data} name={name} tz={tz} setTz={setTz} owner={owner} email={email} />}</div>
    </div>
  );
}

/** The open tab's pane, from the data the page read for it. */
function Pane({ data, name, tz, setTz, owner, email }: { data: SettingsData; name: string; tz: string; setTz: (v: string) => void; owner: boolean; email: string }) {
  switch (data.tab) {
    case "general":
      return <General name={name} tz={tz} setTz={setTz} owner={owner} exports={data.exports} />;
    case "members":
      return <MembersSection team={data.team} />;
    case "audit":
      return <AuditLog timezone={tz} people={data.people} />;
    case "apps":
      return <Apps apps={data.apps} url={data.url} />;
    case "billing":
      return <BillingSection info={data.billing} />;
    case "account":
      return <Account email={email} exports={data.exports} />;
  }
}

function General({ name, tz, setTz, owner, exports }: { name: string; tz: string; setTz: (v: string) => void; owner: boolean; exports: Exports }) {
  const [n, setN] = useState(name);
  const [msg, setMsg] = useState("");
  const [busy, start] = useTransition();
  const save = () =>
    start(async () => {
      const r = await saveWorkspace(n, tz);
      setMsg(r.error ?? "Saved");
    });
  return (
    <>
      <PaneHead title="General" />
      <Panel className="flex flex-col gap-4 p-5">
        <Field label="Name" icon={<Type />}>
          <Input value={n} onChange={(e) => setN(e.target.value)} />
        </Field>
        <Field label="Time zone" icon={<Globe />}>
          <Select ariaLabel="Time zone" value={tz} onChange={setTz} options={[...new Set([tz, ...zones()])].map((z) => ({ value: z, label: z.replace(/_/g, " ") }))} />
        </Field>
        <div className="flex items-center gap-3 pt-1">
          <Button onClick={save} disabled={busy}>
            {busy ? <Loader /> : null}
            Save
          </Button>
          <SaveNote msg={msg} />
        </div>
      </Panel>
      <Rows>
        <RequireTwoFactor />
        {owner ? <DataExport account={null} workspace={exports.workspace} owner only="workspace" /> : null}
        {owner ? (
          <Danger
            title="Delete workspace"
            ask={`Delete ${name}?`}
            body="Its emails, domains, API keys and subscription end for everyone. This can't be undone."
            typeWhat={name}
            run={deleteWorkspace}
          />
        ) : null}
      </Rows>
    </>
  );
}

function Account({ email, exports }: { email: string; exports: Exports }) {
  return (
    <>
      <PaneHead title="Your account" line={email}>
        {/* The sidebar's sign out is hidden on a phone, so it's here too. */}
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="sm">
            <LogOut />
            Sign out
          </Button>
        </form>
      </PaneHead>
      <TwoFactor />
      <Devices />
      <Rows>
        <DataExport account={exports.account} workspace={null} owner={false} only="account" />
        <Danger
          title="Delete my account"
          ask="Delete your account?"
          body="You leave every workspace, and workspaces where you're the only member are deleted. This can't be undone."
          typeWhat={email}
          run={deleteMyAccount}
        />
      </Rows>
    </>
  );
}

/** A delete that can't be undone: a confirm, then the name typed, then the server signs the person out. */
function Danger({ title, ask, body, typeWhat, run }: { title: string; ask: string; body: string; typeWhat: string; run: (typed: string) => Promise<{ error?: string }> }) {
  const [msg, setMsg] = useState("");
  const [busy, start] = useTransition();
  const go = async () => {
    if (!(await askConfirm(ask, { body, ok: "Continue", danger: true }))) return;
    const typed = await askText(`Type ${typeWhat} to confirm`, { placeholder: typeWhat, ok: title });
    if (typed == null) return;
    if (typed.trim().toLowerCase() !== typeWhat.trim().toLowerCase()) return setMsg("That doesn't match");
    start(async () => {
      const r = await run(typed);
      setMsg(r?.error ?? "");
    });
  };
  return (
    <Row
      lead={
        <RowIcon danger>
          <Trash2 />
        </RowIcon>
      }
      title={title}
      sub={msg ? <SaveNote msg={msg} /> : undefined}
    >
      <Button variant="danger" size="sm" aria-label={title} disabled={busy} onClick={() => void go()}>
        {busy ? <Loader /> : null}
        Delete
      </Button>
    </Row>
  );
}

/** Apps connected with a sign-in (Claude and other MCP apps). Removing one signs it out at once. */
function Apps({ apps, url }: { apps: ConnectedApp[]; url: string }) {
  const [busy, start] = useTransition();
  const remove = async (a: ConnectedApp) => {
    if (!(await askConfirm(`Remove ${a.name}?`, { body: "It stops working right away. You can connect it again later.", ok: "Remove", danger: true }))) return;
    start(async () => {
      const r = await removeConnectedApp(a.id);
      if (r.error) await tell("Couldn't remove the app", r.error);
    });
  };
  return (
    <>
      <PaneHead title="Connected apps" />
      <Panel className="flex flex-col gap-1.5 p-5">
        <Field label="MCP address">
          <span className="flex items-center gap-1.5">
            <Input readOnly value={url} onFocus={(e) => e.target.select()} aria-label="MCP address" className="font-mono text-[13px]" />
            <CopyButton text={url} label="Copy MCP address" />
          </span>
        </Field>
      </Panel>
      {apps.length ? (
        <Rows label="Connected apps">
          {apps.map((a) => (
            <Row
              key={a.id}
              lead={
                <RowIcon>
                  <AppWindow />
                </RowIcon>
              }
              title={a.name}
              sub={`${accessLabel(a.access)} · ${a.last_used_at ? `used ${timeAgo(a.last_used_at)}` : `connected ${fmtDate(a.created_at)}`}`}
            >
              <IconButton label={`Remove ${a.name}`} align="end" onClick={() => void remove(a)} disabled={busy}>
                <Trash2 />
              </IconButton>
            </Row>
          ))}
        </Rows>
      ) : (
        <p className="px-1 text-[14px] text-muted">No apps connected</p>
      )}
    </>
  );
}
