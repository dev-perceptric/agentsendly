"use client";

import { useState } from "react";
import { Copy, LayoutTemplate, Pencil, Trash2 } from "lucide-react";
import { askConfirm, askText } from "@/mail/components/app/Dialogs";
import { useTemplateBrand } from "@/mail/components/app/emails/templates/brand";
import { TemplateGallery } from "@/mail/components/app/emails/templates/lazy";
import { errorText, must, usePoll, type ViewProps } from "@/mail/components/app/ui";
import { campaignState } from "@/mail/lib/campaigns/ready";
import { pct } from "@/mail/lib/emails/txWords";
import { fmtDate, fmtDateTime, fmtNum } from "@/lib/format";
import { NUM, TD, TH, useAudience } from "../audience/shared";
import { MenuButton, MenuItem, SplitButton } from "../Menu";
import { ToolIntro } from "../ToolIntro";
import { Badge, Button, Empty, ErrorNote, Loading, Page, TabNav } from "../ui";
import { PausedNote } from "./PausedNote";
import { campaignsChanged, sampleOf, useCampaigns, useSetup, type CampaignRow } from "./shared";

// Campaigns: every email sent to many people at once, with how each one did.

type Tab = "all" | "draft" | "scheduled" | "sent";
const inTab = (c: CampaignRow, t: Tab) => t === "all" || (t === "sent" ? c.status === "sent" || c.status === "sending" : c.status === t);

export function CampaignList({ sb, session, ws, role, navigate }: ViewProps) {
  const campaigns = useCampaigns(sb, ws.id);
  const setup = useSetup(sb, ws.id);
  const audience = useAudience(sb, ws.id);
  const brand = useTemplateBrand(sb, ws.id, ws.name);
  const [tab, setTab] = useState<Tab>("all");
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = campaigns.data;
  usePoll(campaigns.reload, !!list?.some((c) => c.status === "sending" && !c.paused), { every: 5000, backoff: 1.2, max: 30_000 });

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const make = async (e: { name: string; subject?: string; preheader?: string; doc?: unknown; copy?: string }) => {
    const id = must(await sb.rpc("campaign_new", { p_ws: ws.id, p_name: e.name, p_subject: e.subject ?? "", p_preheader: e.preheader ?? "", p_doc: e.doc ?? null, p_copy: e.copy ?? null })) as string;
    if (!e.copy) must(await sb.rpc("transactional_sample_save", { p_ws: ws.id, p_id: id, p_sample: sampleOf(audience.data?.fields ?? []) }));
    campaignsChanged();
    navigate("campaigns", id);
  };
  const blank = () =>
    run(async () => {
      const name = await askText("Name this campaign", { placeholder: "June news", ok: "Create" });
      if (name?.trim()) await make({ name: name.trim() });
    });
  const rename = (c: CampaignRow) =>
    run(async () => {
      const name = await askText("Rename campaign", { initial: c.name, ok: "Rename" });
      if (!name?.trim() || name.trim() === c.name) return;
      must(await sb.rpc("campaign_save", { p_ws: ws.id, p_id: c.id, p_values: { name: name.trim() } }));
      campaignsChanged();
    });
  const remove = (c: CampaignRow) =>
    run(async () => {
      if (!(await askConfirm(`Delete ${c.name}?`, { ok: "Delete", danger: true }))) return;
      must(await sb.rpc("campaign_delete", { p_ws: ws.id, p_id: c.id }));
      campaignsChanged();
    });

  const shown = list?.filter((c) => inTab(c, tab)) ?? [];
  const count = (t: Tab) => list?.filter((c) => inTab(c, t)).length || undefined;
  const when = (c: CampaignRow) => (c.status === "scheduled" ? fmtDateTime(c.send_at) : c.started_at ? fmtDate(c.started_at) : `Edited ${fmtDate(c.updated_at)}`);
  return (
    <Page
      title="Campaigns"
      flush
      tabs={
        list?.length ? (
          <TabNav
            value={tab}
            onChange={setTab}
            label="Campaigns"
            tabs={[
              { value: "all", label: "All", count: count("all") },
              { value: "draft", label: "Drafts", count: count("draft") },
              { value: "scheduled", label: "Scheduled", count: count("scheduled") },
              { value: "sent", label: "Sent", count: count("sent") },
            ]}
          />
        ) : undefined
      }
      actions={
        list?.length ? (
          <SplitButton
            disabled={busy}
            onClick={() => void blank()}
            menuLabel="More ways to start"
            menu={
              <MenuItem icon={<LayoutTemplate />} onClick={() => setPicking(true)}>
                From a template
              </MenuItem>
            }
          >
            New campaign
          </SplitButton>
        ) : undefined
      }
    >
      {setup.data ? <PausedNote sb={sb} ws={ws} role={role} setup={setup.data} /> : null}
      {error || campaigns.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || campaigns.error} />
        </div>
      ) : null}
      {!list ? (
        campaigns.error ? null : (
          <Loading />
        )
      ) : !list.length ? (
        <ToolIntro
          figure="branches"
          title={"Write it once.\nSend it to your whole list."}
          lead="Pick who gets it, send it now or later, and see who opened it. Anyone who unsubscribes is left out from then on."
          action={
            <>
              <Button disabled={busy} onClick={() => setPicking(true)}>
                Choose a template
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
                <th className={`${TH} md:pl-6`}>Campaign</th>
                <th className={TH}>State</th>
                <th className={`${TH} text-right`}>People</th>
                <th className={`${TH} text-right`}>Delivered</th>
                <th className={`${TH} text-right`}>Opened</th>
                <th className={`${TH} text-right`}>Clicked</th>
                <th className={TH}>When</th>
                <th className={TH}>
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => {
                const st = campaignState(c);
                return (
                  <tr key={c.id} onClick={() => navigate("campaigns", c.id)} className="cursor-pointer border-b border-line transition-colors hover:bg-hover">
                    <td className={`${TD} py-2 md:pl-6`}>
                      <button type="button" className="block text-left font-medium wrap-anywhere text-ink">
                        {c.name}
                      </button>
                      {c.subject ? <span className="block max-w-[52ch] truncate text-[13px] text-muted">{c.subject}</span> : null}
                    </td>
                    <td className={TD}>
                      <Badge tone={st.tone} dot>
                        {st.label}
                      </Badge>
                    </td>
                    <td className={`${TD} ${NUM} text-right`}>{c.recipients ? fmtNum(c.recipients) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{c.sent ? pct(c.delivered, c.sent) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{c.delivered ? pct(c.opened, c.delivered) : ""}</td>
                    <td className={`${TD} ${NUM} text-right`}>{c.delivered ? pct(c.clicked, c.delivered) : ""}</td>
                    <td className={`${TD} whitespace-nowrap text-muted`}>{when(c)}</td>
                    <td className={`${TD} w-12 pr-4`} onClick={(ev) => ev.stopPropagation()}>
                      <MenuButton label={`More for ${c.name}`} disabled={busy}>
                        <MenuItem icon={<Pencil />} onClick={() => void rename(c)}>
                          Rename
                        </MenuItem>
                        <MenuItem icon={<Copy />} onClick={() => void run(() => make({ name: `${c.name} copy`.slice(0, 200), copy: c.id }))}>
                          Duplicate
                        </MenuItem>
                        {c.status === "draft" ? (
                          <MenuItem icon={<Trash2 />} danger onClick={() => void remove(c)}>
                            Delete
                          </MenuItem>
                        ) : null}
                      </MenuButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title={tab === "draft" ? "No drafts" : tab === "scheduled" ? "Nothing scheduled" : "Nothing sent yet"} compact />
      )}
      {picking ? <TemplateGallery campaigns session={session} ws={ws.id} brand={brand} onMade={(m) => make(m)} onClose={() => setPicking(false)} /> : null}
    </Page>
  );
}
