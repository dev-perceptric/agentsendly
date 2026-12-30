"use client";

import { useState } from "react";
import { Archive, Copy, LayoutTemplate, Pencil } from "lucide-react";
import { askConfirm, askText } from "@/mail/components/app/Dialogs";
import { toast } from "@/mail/components/app/Toaster";
import { useTemplateBrand } from "@/mail/components/app/emails/templates/brand";
import { TemplateGallery } from "@/mail/components/app/emails/templates/lazy";
import type { MadeEmail } from "@/mail/components/app/emails/templates/TemplateGallery";
import { LimitsSheet } from "@/mail/components/app/emails/tx/LimitsSheet";
import { UsageTag, useTxEmails, useTxUsage, type TxEmail } from "@/mail/components/app/emails/tx/shared";
import { errorText, must, timeAgo, type ViewProps } from "@/mail/components/app/ui";
import { pct } from "@/mail/lib/emails/txWords";
import { withoutFooter } from "@/mail/lib/emails/withoutFooter";
import { fmtNum } from "@/lib/format";
import { MenuButton, MenuItem, SplitButton } from "./Menu";
import { ToolIntro } from "./ToolIntro";
import { Badge, Button, ErrorNote, Loading, Page } from "./ui";

// Emails: every email your app sends, with its ID, its last 30 days, and the button that makes a new one.

const TH = "h-10 px-4 text-left text-[13px] font-medium whitespace-nowrap text-muted";
const TD = "h-12 px-4 text-[14px]";
const NUM = "font-mono text-[13px] tabular-nums";

export function EmailList({ sb, session, ws, role, navigate }: ViewProps) {
  const emails = useTxEmails(sb, ws.id);
  const usage = useTxUsage(sb, ws.id);
  const brand = useTemplateBrand(sb, ws.id, ws.name);
  const [picking, setPicking] = useState(false);
  const [limits, setLimits] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const make = async (e: { name: string; subject?: string; preheader?: string; doc?: unknown; data?: Record<string, string> }) => {
    const made = must(await sb.rpc("transactional_new", { p_ws: ws.id, p_name: e.name, p_subject: e.subject ?? "", p_preheader: e.preheader ?? "", p_doc: e.doc ?? null })) as { id: string };
    if (e.data) must(await sb.rpc("transactional_sample_save", { p_ws: ws.id, p_id: made.id, p_sample: e.data }));
    emails.reload();
    navigate("emails", made.id);
  };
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
  const blank = () =>
    run(async () => {
      const name = await askText("Name this email", { placeholder: "Reset password", ok: "Create" });
      if (name?.trim()) await make({ name: name.trim() });
    });
  const fromTemplate = (m: MadeEmail) => make({ ...m, doc: withoutFooter(m.doc) });
  const rename = (e: TxEmail) =>
    run(async () => {
      const name = await askText("Rename email", { initial: e.name, ok: "Rename" });
      if (!name?.trim() || name.trim() === e.name) return;
      must(await sb.rpc("transactional_update", { p_ws: ws.id, p_id: e.id, p_name: name.trim(), p_slug: null, p_archive: false }));
      emails.reload();
    });
  const archive = (e: TxEmail) =>
    run(async () => {
      if (!(await askConfirm(`Archive ${e.name}?`, { body: "API calls that send it will fail.", ok: "Archive", danger: true }))) return;
      must(await sb.rpc("transactional_update", { p_ws: ws.id, p_id: e.id, p_name: null, p_slug: null, p_archive: true }));
      emails.reload();
    });

  const list = emails.data;
  const u = usage.data;
  const newButton = (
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
      New email
    </SplitButton>
  );
  return (
    <Page
      title="Emails"
      count={list?.length || undefined}
      flush
      actions={
        list?.length ? (
          <>
            {u ? <UsageTag usage={u} onClick={() => setLimits(true)} /> : null}
            {newButton}
          </>
        ) : undefined
      }
    >
      {error || emails.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || emails.error} />
        </div>
      ) : null}
      {!list ? (
        emails.error ? null : (
          <Loading />
        )
      ) : list.length ? (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Email</th>
                <th className={TH}>ID</th>
                <th className={`${TH} text-right`}>Sent, 30 days</th>
                <th className={`${TH} text-right`}>Delivered</th>
                <th className={`${TH} text-right`}>Opened</th>
                <th className={TH}>Edited</th>
                <th className={TH}>
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id} onClick={() => navigate("emails", e.id)} className="cursor-pointer border-b border-line transition-colors hover:bg-hover">
                  <td className={`${TD} md:pl-6`}>
                    <span className="flex min-w-0 items-center gap-2">
                      <button type="button" className="min-w-0 text-left font-medium wrap-anywhere text-ink">
                        {e.name}
                      </button>
                      {e.sender_state === "no_domain" ? <Badge tone="amber">Domain not verified</Badge> : e.sender_state === "no_sender" ? <Badge tone="amber">No sender</Badge> : null}
                    </span>
                  </td>
                  <td className={`${TD} ${NUM} text-muted`}>{e.slug}</td>
                  <td className={`${TD} ${NUM} text-right`}>{fmtNum(e.sends)}</td>
                  <td className={`${TD} ${NUM} text-right`}>{e.sends ? pct(e.delivered, e.sends) : ""}</td>
                  <td className={`${TD} ${NUM} text-right`}>{e.sends ? pct(e.opened, e.sends) : ""}</td>
                  <td className={`${TD} whitespace-nowrap text-muted`}>{timeAgo(e.updated_at)}</td>
                  <td className={`${TD} w-12 pr-4`} onClick={(ev) => ev.stopPropagation()}>
                    <MenuButton label={`More for ${e.name}`} disabled={busy}>
                      <MenuItem icon={<Copy />} onClick={() => void navigator.clipboard.writeText(e.slug).then(() => toast("ID copied"), () => toast({ text: "Couldn't copy", tone: "error" }))}>
                        Copy ID
                      </MenuItem>
                      <MenuItem icon={<Pencil />} onClick={() => void rename(e)}>
                        Rename
                      </MenuItem>
                      <MenuItem icon={<Archive />} danger onClick={() => void archive(e)}>
                        Archive
                      </MenuItem>
                    </MenuButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ToolIntro
          figure="riffle"
          title={"Design an email.\nSend it from your code."}
          lead="Every email gets an ID. Your app sends it with one API call."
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
      )}
      {picking ? <TemplateGallery session={session} ws={ws.id} brand={brand} onMade={fromTemplate} onClose={() => setPicking(false)} /> : null}
      {limits && u ? <LimitsSheet sb={sb} ws={ws} role={role} usage={u} navigate={navigate} onClose={() => setLimits(false)} /> : null}
    </Page>
  );
}
