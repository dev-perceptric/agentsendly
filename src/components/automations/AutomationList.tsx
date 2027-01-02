"use client";

import { useState } from "react";
import { Copy, Pause, Pencil, Plus, Trash2 } from "lucide-react";
import { askConfirm, askText } from "@/mail/components/app/Dialogs";
import { errorText, must, type ViewProps } from "@/mail/components/app/ui";
import { autoState, triggerWords } from "@/mail/lib/automations/ready";
import { fromRecipe, RECIPES, type Recipe } from "@/mail/lib/automations/recipes";
import { pct } from "@/mail/lib/emails/txWords";
import { fmtNum } from "@/lib/format";
import { NUM, TD, TH, useAudience } from "../audience/shared";
import { PausedNote } from "../campaigns/PausedNote";
import { campaignsChanged, sampleOf, useSetup } from "../campaigns/shared";
import { MenuButton, MenuItem } from "../Menu";
import { Modal } from "../Overlay";
import { ToolIntro } from "../ToolIntro";
import { Badge, Button, Empty, ErrorNote, Loading, Page, TabNav } from "../ui";
import { useAutomations, type AutomationRow } from "./shared";

// Automations: emails that go out by themselves, to one person at a time.

type Tab = "all" | "live" | "draft" | "paused";

export function AutomationList({ sb, ws, role, navigate }: ViewProps) {
  const automations = useAutomations(sb, ws.id);
  const setup = useSetup(sb, ws.id);
  const audience = useAudience(sb, ws.id);
  const [tab, setTab] = useState<Tab>("all");
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = automations.data;
  const lists = audience.data?.lists ?? [];

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    setBusy(true);
    try {
      await fn();
      campaignsChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const open = (id: unknown) => navigate("automations", id as string);
  const blank = () =>
    run(async () => {
      const name = await askText("Name this automation", { placeholder: "Welcome", ok: "Create" });
      if (name?.trim()) open(must(await sb.rpc("automation_new", { p_ws: ws.id, p_name: name.trim() })));
    });
  const use = (r: Recipe) =>
    run(async () => {
      const { draft, emails } = fromRecipe(r);
      const sample = sampleOf(audience.data?.fields ?? []);
      open(must(await sb.rpc("automation_new", { p_ws: ws.id, p_name: r.name, p_draft: draft, p_emails: emails.map((e) => ({ ...e, sample })) })));
    });
  const rename = (a: AutomationRow) =>
    run(async () => {
      const name = await askText("Rename automation", { initial: a.name, ok: "Rename" });
      if (name?.trim() && name.trim() !== a.name) must(await sb.rpc("automation_save", { p_ws: ws.id, p_id: a.id, p_name: name.trim() }));
    });
  const copy = (a: AutomationRow) => run(async () => open(must(await sb.rpc("automation_new", { p_ws: ws.id, p_name: `${a.name} copy`.slice(0, 120), p_copy: a.id }))));
  const pause = (a: AutomationRow) => run(async () => must(await sb.rpc("automation_pause", { p_ws: ws.id, p_id: a.id })));
  const remove = (a: AutomationRow) =>
    run(async () => {
      if (await askDelete(a)) must(await sb.rpc("automation_delete", { p_ws: ws.id, p_id: a.id }));
    });

  const shown = list?.filter((a) => tab === "all" || a.status === tab) ?? [];
  const count = (t: Tab) => list?.filter((a) => t === "all" || a.status === t).length || undefined;
  return (
    <Page
      title="Automations"
      flush
      tabs={
        list?.length ? (
          <TabNav
            value={tab}
            onChange={setTab}
            label="Automations"
            tabs={[
              { value: "all", label: "All", count: count("all") },
              { value: "live", label: "Live", count: count("live") },
              { value: "draft", label: "Drafts", count: count("draft") },
              { value: "paused", label: "Paused", count: count("paused") },
            ]}
          />
        ) : undefined
      }
      actions={
        <>
          <Button variant="ghost" onClick={() => navigate("automations", "events")}>
            Events
          </Button>
          {list?.length ? (
            <Button disabled={busy} onClick={() => setPicking(true)}>
              <Plus />
              New automation
            </Button>
          ) : null}
        </>
      }
    >
      {setup.data ? <PausedNote sb={sb} ws={ws} role={role} setup={setup.data} /> : null}
      {error || automations.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || automations.error} />
        </div>
      ) : null}
      {!list ? (
        automations.error ? null : (
          <Loading />
        )
      ) : !list.length ? (
        <ToolIntro
          figure="rail"
          title={"Set it up once.\nIt sends at the right moment."}
          lead="Someone joins a list, or your app says a trial has started. The right emails follow, one person at a time."
          action={
            <>
              <Button disabled={busy} onClick={() => setPicking(true)}>
                Choose a ready-made one
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => void blank()}>
                Start blank
              </Button>
            </>
          }
        />
      ) : shown.length ? (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Automation</th>
                <th className={TH}>State</th>
                <th className={`${TH} text-right`}>Started</th>
                <th className={`${TH} text-right`}>Inside now</th>
                <th className={`${TH} text-right`}>Sent</th>
                <th className={`${TH} text-right`}>Opened</th>
                <th className={`${TH} text-right`}>Clicked</th>
                <th className={TH}>
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => {
                const st = autoState(a);
                return (
                  <tr key={a.id} onClick={() => open(a.id)} className="cursor-pointer border-b border-line transition-colors hover:bg-hover">
                    <td className={`${TD} py-2 md:pl-6`}>
                      <button type="button" className="block text-left font-medium wrap-anywhere text-ink">
                        {a.name}
                      </button>
                      <span className="block max-w-[52ch] truncate text-[13px] text-muted">{triggerWords(a.trigger, { lists })}</span>
                    </td>
                    <td className={TD}>
                      <Badge tone={st.tone} dot>
                        {st.label}
                      </Badge>
                    </td>
                    <td className={`${TD} ${NUM} text-right`}>{a.entered ? fmtNum(a.entered) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{a.entered ? fmtNum(a.inside) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{a.sent ? fmtNum(a.sent) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{a.delivered ? pct(a.opened, a.delivered) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{a.delivered ? pct(a.clicked, a.delivered) : ""}</td>
                    <td className={`${TD} w-12 pr-4`} onClick={(ev) => ev.stopPropagation()}>
                      <MenuButton label={`More for ${a.name}`} disabled={busy}>
                        {a.status === "live" ? (
                          <MenuItem icon={<Pause />} onClick={() => void pause(a)}>
                            Pause
                          </MenuItem>
                        ) : null}
                        <MenuItem icon={<Pencil />} onClick={() => void rename(a)}>
                          Rename
                        </MenuItem>
                        <MenuItem icon={<Copy />} onClick={() => void copy(a)}>
                          Duplicate
                        </MenuItem>
                        {a.status === "live" ? null : (
                          <MenuItem icon={<Trash2 />} danger onClick={() => void remove(a)}>
                            Delete
                          </MenuItem>
                        )}
                      </MenuButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title={tab === "live" ? "Nothing live" : tab === "paused" ? "Nothing paused" : "No drafts"} compact />
      )}
      {picking ? (
        <Modal title="New automation" wide onClose={() => setPicking(false)} footer={<Button variant="ghost" disabled={busy} onClick={() => (setPicking(false), void blank())}>Start blank</Button>}>
          <ErrorNote message={error} />
          <ul className="-mx-5 -my-5 max-h-[60vh] divide-y divide-line overflow-y-auto">
            {RECIPES.map((r) => (
              <li key={r.slug}>
                <button type="button" disabled={busy} onClick={() => void use(r)} className="grid w-full gap-x-6 gap-y-1 px-5 py-3.5 text-left text-[14px] transition-colors hover:bg-hover disabled:opacity-50 sm:grid-cols-[1fr_auto]">
                  <span className="font-medium">{r.name}</span>
                  <span className="font-mono text-[12.5px] text-muted">
                    {r.emails.length} {r.emails.length === 1 ? "email" : "emails"}
                  </span>
                  <span className="text-muted sm:col-span-2">{r.line}</span>
                  <span className="text-[13px] text-muted sm:col-span-2">Starts when: {r.when}</span>
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      ) : null}
    </Page>
  );
}

/** Asks before an automation is deleted, and says who it affects. */
export const askDelete = (a: { name: string }, inside = 0) =>
  askConfirm(`Delete ${a.name}?`, { body: inside ? `${fmtNum(inside)} ${inside === 1 ? "person" : "people"} inside won't get the rest. What it already sent stays in your logs.` : "What it already sent stays in your logs.", ok: "Delete", danger: true });
