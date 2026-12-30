"use client";

// The email templates: a search, the Use case and Industry menus, and a page for each one, in the person's own brand.
// One with {{fields}} goes in as it is. For the others the AI puts it in the business's words (/api/email/template), and
// when it can't, the sample can be used. Nothing here sends.

import type { Session } from "@supabase/supabase-js";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { EmailDoc } from "@/mail/lib/design/email/doc";
import { CAMPAIGN_TEMPLATES } from "@/mail/lib/design/email/gallery/campaigns";
import { EMAIL_TEMPLATES, emailTemplateBySlug } from "@/mail/lib/design/email/gallery/catalog";
import { browse, industryLabel, menuChoices, NO_PICKS, caseLabel, type EmailPicks } from "@/mail/lib/design/email/gallery/filter";
import { templateDoc } from "@/mail/lib/design/email/gallery/kit";
import type { EmailTemplate, UseCaseId } from "@/mail/lib/design/email/gallery/types";
import { withoutFooter } from "@/mail/lib/emails/withoutFooter";
import { fillData } from "@/mail/lib/emails/merge";
import { sampleDoc } from "@/mail/lib/design/email/gallery/words";
import type { Industry } from "@/mail/lib/design/email/gallery/industries";
import { Search } from "../../../Icons";
import { AiMark } from "../../Ai";
import { Select } from "../../Select";
import { Button, Empty, ErrorNote, errorText, Field, postJson, Segmented } from "../../ui";
import { Wizard } from "../../Wizard";
import { brandHtml, type TemplateBrand } from "./brand";
import { TemplateCard } from "./TemplateCards";

/** A template turned into an email, ready to save. */
export type MadeEmail = { name: string; subject: string; preheader: string; doc: EmailDoc; /** What its {{fields}} hold in a preview. */ data?: Record<string, string> };

type Props = {
  session: Session;
  ws: string;
  brand: TemplateBrand | null;
  /** The template to open on, by its slug; the whole gallery when left out or unknown. */
  start?: string | null;
  /** Makes the draft or fills the step; the gallery stays, with the error, when it fails. */
  onMade: (e: MadeEmail) => Promise<void> | void;
  /** To the page it was opened from; without it Back leaves. */
  /** The emails for many people instead of the ones an app sends. */
  campaigns?: boolean;
  onBack?: () => void;
  onClose: () => void;
};

export function TemplateGallery({ session, ws, brand, start = null, campaigns = false, onMade, onBack, onClose }: Props) {
  const [picks, setPicks] = useState<EmailPicks>(NO_PICKS);
  const [text, setText] = useState("");
  const [open, setOpen] = useState<EmailTemplate | null>(() => emailTemplateBySlug(start ?? "") ?? null);
  // The list stays under a preview opened from it, so it keeps its place. A preview opened first has none under it.
  const [listed, setListed] = useState(!open);
  const all = campaigns ? CAMPAIGN_TEMPLATES : EMAIL_TEMPLATES;
  const list = useMemo(() => browse(picks, text, all), [picks, text, all]);
  const toList = () => (setListed(true), setOpen(null));
  return (
    <>
      {listed ? (
        <Wizard name="Email templates" label="Email templates" title="Choose a template" size="full" stage={false} onBack={onBack} onClose={onClose}>
          <Filters all={all} picks={picks} setPicks={setPicks} text={text} setText={setText} />
          <p className="pt-5 pb-2.5 text-[13px] text-muted tabular-nums" role="status">{list.length === 1 ? "1 template" : `${list.length} templates`}</p>
          {list.length ? (
            <div className="grid gap-3.5 @[520px]:grid-cols-2 @[720px]:grid-cols-3 @[1000px]:grid-cols-4">
              {list.map((t) => (
                <TemplateCard key={t.slug} t={t} brand={brand} onPick={() => setOpen(t)} />
              ))}
            </div>
          ) : (
            <Empty drawing="nomatch" title="No matches">
              <Button variant="ghost" onClick={() => (setPicks(NO_PICKS), setText(""))}>
                Clear
              </Button>
            </Empty>
          )}
        </Wizard>
      ) : null}
      {open ? <EmailTemplatePage key={open.slug} t={open} brand={brand} session={session} ws={ws} onMade={onMade} onBack={listed ? toList : (onBack ?? onClose)} onAll={listed ? undefined : toList} onClose={onClose} /> : null}
    </>
  );
}

const MENU = "press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-sm bg-card px-3 text-[13px] text-body shadow-outline hover:text-ink";

function Filters({ all, picks, setPicks, text, setText }: { all: EmailTemplate[]; picks: EmailPicks; setPicks: (p: EmailPicks) => void; text: string; setText: (s: string) => void }) {
  const choices = useMemo(() => menuChoices(picks, text, all), [picks, text, all]);
  const shown = (label: string, n: number) => (
    <span className="inline-flex items-center gap-1.5">
      {label}
      {n ? <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-[5px] text-[11px] text-on-brand tabular-nums">{n}</span> : null}
    </span>
  );
  const withCount = <T extends string>(xs: { value: T; label: string; count: number }[]) => xs.map((x) => ({ value: x.value, label: `${x.label} (${x.count})` }));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex h-9 min-w-[200px] flex-1 items-center gap-2 rounded-md bg-card px-3 text-muted shadow-input">
        <Search size={14} />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Search ${all.length} templates`} aria-label="Search email templates" className="h-full! min-w-0 flex-1 bg-transparent px-0! text-[13px] text-ink outline-none placeholder:text-muted" />
      </label>
      <Select<UseCaseId> value={"" as UseCaseId} options={withCount(choices.useCase)} onChange={() => {}} many={{ values: picks.useCase, onChange: (useCase) => setPicks({ ...picks, useCase }) }} ariaLabel="Use case" down menuWidth={240} className={MENU} shown={shown("Use case", picks.useCase.length)} />
      <Select<Industry> value={"" as Industry} options={withCount(choices.industry)} onChange={() => {}} many={{ values: picks.industry, onChange: (industry) => setPicks({ ...picks, industry }) }} ariaLabel="Industry" down align="right" menuWidth={270} className={MENU} shown={shown("Industry", picks.industry.length)} />
      {picks.useCase.length || picks.industry.length ? (
        <Button variant="plain" size="sm" onClick={() => setPicks(NO_PICKS)}>
          Clear
        </Button>
      ) : null}
    </div>
  );
}

type Device = "desktop" | "phone";
type Mode = "light" | "dark";
const WIDTH: Record<Device, number> = { desktop: 640, phone: 390 };

/** The email at its own width, made smaller where there's less room, on a computer or a phone, light or dark. */
function EmailPicture({ t, brand }: { t: EmailTemplate; brand: TemplateBrand | null }) {
  const [device, setDevice] = useState<Device>("desktop");
  const [mode, setMode] = useState<Mode>("light");
  const [room, setRoom] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = new ResizeObserver(() => setRoom(el.clientWidth));
    fit.observe(el);
    return () => fit.disconnect();
  }, []);
  const html = useMemo(() => (brand && room ? brandHtml(withoutFooter(templateDoc(t)), brand, mode === "dark", t.data) : ""), [t, brand, mode, room]);
  const scale = Math.min(1, room / WIDTH[device]);
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Segmented<Device> label="Screen" size="sm" value={device} onChange={setDevice} options={[{ value: "desktop", label: "Desktop" }, { value: "phone", label: "Phone" }]} />
        <Segmented<Mode> label="Light or dark" size="sm" value={mode} onChange={setMode} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
      </div>
      <div ref={box} className="flex min-h-0 flex-1 justify-center">
        {/* Drawn once there is an email: a sandboxed frame that starts empty can stay empty. */}
        {html ? (
          <div className="h-full shrink-0 overflow-hidden rounded-[10px] bg-white shadow-rest" style={{ width: WIDTH[device] * scale }}>
            <iframe key={mode} title={`${t.name} preview`} sandbox="" srcDoc={html} className="origin-top-left border-0" style={{ width: WIDTH[device], height: `${100 / scale}%`, transform: `scale(${scale})` }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** One template on a page of its own: the email in their brand, what it's for, and what the AI should put in it. */
export function EmailTemplatePage({ t, brand, session, ws, onMade, onBack, onAll, onClose }: Omit<Props, "start"> & { t: EmailTemplate; onBack: () => void; /** To the whole gallery, when it isn't what's behind this. */ onAll?: () => void }) {
  const [about, setAbout] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** The AI couldn't write it: the sample can still be used. */
  const [stuck, setStuck] = useState(false);

  const finish = async (made: MadeEmail) => {
    try {
      await onMade(made);
    } catch (e) {
      setError(errorText(e));
    }
  };
  const use = async () => {
    setBusy(true);
    setError("");
    if (t.data) {
      await finish({ name: t.name, subject: t.subject, preheader: t.preheader, doc: templateDoc(t), data: t.data });
      return setBusy(false);
    }
    setStuck(false);
    try {
      const r = await postJson<{ doc: EmailDoc; subject: string; preheader: string }>(session, "/api/email/template", { workspaceId: ws, template: t.slug, about });
      await finish({ name: t.name, ...r });
    } catch (e) {
      setError(`The AI couldn't write it: ${errorText(e)}`);
      setStuck(true);
    }
    setBusy(false);
  };
  const sample = async () => {
    setBusy(true);
    setError("");
    await finish({ name: t.name, subject: t.subject, preheader: t.preheader, doc: sampleDoc(templateDoc(t)) });
    setBusy(false);
  };
  const facts: [string, string][] = [
    ["Subject", fillData(t.subject, t.data ?? {})],
    ["Timing", t.when],
    ["For", `${caseLabel(t.useCase)}, ${t.industry === "general" ? "All industries" : industryLabel(t.industry)}`],
  ];

  return (
    <Wizard
      name="Email templates"
      title={t.name}
      sub={t.blurb}
      stage={<EmailPicture t={t} brand={brand} />}
      stageLive
      onBack={() => !busy && onBack()}
      onClose={onClose}
      footer={
        <>
          <Button icon={t.data ? false : <AiMark size={14} />} onClick={() => void use()} busy={busy}>
            {busy ? (t.data ? "Adding…" : "Writing…") : stuck ? "Try again" : "Use template"}
          </Button>
          {stuck ? (
            <Button variant="ghost" disabled={busy} onClick={() => void sample()}>
              Use sample content
            </Button>
          ) : null}
          {onAll ? (
            <Button variant="ghost" disabled={busy} onClick={onAll}>
              All templates
            </Button>
          ) : null}
        </>
      }
    >
      <dl className="mb-6 grid grid-cols-[72px_1fr] gap-x-3 gap-y-2 text-[13px]">
        {facts.map(([k, v]) => (
          <Fragment key={k}>
            <dt className="text-muted">{k}</dt>
            <dd className="min-w-0 [overflow-wrap:anywhere] text-ink">{v}</dd>
          </Fragment>
        ))}
      </dl>
      {t.data ? null : (
      <Field label="Details to include">
        <textarea value={about} disabled={busy} onChange={(e) => setAbout(e.target.value)} rows={4} maxLength={2000} placeholder="Dates, prices and names" className="w-full resize-none rounded-lg bg-card px-3.5 py-3 text-[14px] leading-relaxed shadow-input outline-none placeholder:text-faint focus:shadow-input-hover disabled:opacity-60" />
      </Field>
      )}
      <ErrorNote message={error} className="mt-3" />
    </Wizard>
  );
}
