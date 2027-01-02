"use client";

import { useState } from "react";
import { FlaskConical, LayoutTemplate } from "lucide-react";
import { useTemplateBrand } from "@/mail/components/app/emails/templates/brand";
import { TemplateGallery } from "@/mail/components/app/emails/templates/lazy";
import type { MadeEmail } from "@/mail/components/app/emails/templates/TemplateGallery";
import { Mail, useKits } from "@/mail/components/app/emails/tx/shared";
import type { ViewProps } from "@/mail/components/app/ui";
import { STEP_NAME, type AutoEmail, type Names } from "@/mail/lib/automations/ready";
import type { Body, Step, StepOf, Trigger, WaitUnit } from "@/mail/lib/automations/steps";
import type { Setup } from "@/mail/lib/campaigns/ready";
import { Conditions } from "../audience/Conditions";
import type { Overview } from "../audience/shared";
import { FromForm, SubjectForm, TopicSelect } from "../campaigns/Parts";
import { TestDialog } from "../campaigns/SendDialogs";
import { MenuButton, MenuItem } from "../Menu";
import { Sheet } from "../Overlay";
import { Select } from "../Select";
import { Button, Chip, CopyButton, Field, Input, Segmented } from "../ui";
import type { SeenEvent } from "./shared";

// What the picked card holds: the trigger, or one step's settings. Every change is kept as it's made.

type Common = Pick<ViewProps, "sb" | "ws" | "session" | "navigate"> & { id: string; names: Names; audience: Overview; setup: Setup; seen: SeenEvent[] };
export type PanelProps = Common & {
  body: Body;
  /** The picked step; null for the trigger. */
  step: Step | null;
  emails: AutoEmail[];
  onBody: (b: Partial<Body>) => void;
  onStep: (s: Step) => void;
  onEmail: (m: MadeEmail, step: StepOf<"email">) => Promise<void>;
  onClose: () => void;
};

export function StepPanel(p: PanelProps) {
  const title = p.step ? STEP_NAME[p.step.kind] : "Starts when";
  return (
    <Sheet open label={title} title={title} onClose={p.onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">{p.step ? <StepForm key={p.step.id} {...p} step={p.step} /> : <TriggerForm {...p} />}</div>
    </Sheet>
  );
}

const digits = (v: string, max: number) => Math.min(max, Math.floor(Number(v.replace(/\D/g, ""))) || 0);
function NumberInput({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return <Input inputMode="numeric" value={value || ""} onChange={(e) => onChange(digits(e.target.value, max))} aria-label={label} className="w-24!" />;
}

const KINDS: { value: Trigger["kind"]; label: string }[] = [
  { value: "list", label: "Joins a list" },
  { value: "event", label: "Your app says so" },
  { value: "click", label: "Clicks a link" },
];
const FRESH: Record<Trigger["kind"], Trigger> = { list: { kind: "list", list_id: "" }, event: { kind: "event", name: "" }, click: { kind: "click", url: "" } };

function TriggerForm({ body, names, seen, navigate, onBody }: PanelProps) {
  const t = body.trigger;
  const set = (trigger: Trigger) => onBody({ trigger });
  return (
    <>
      <Segmented label="What starts it" size="sm" value={t.kind} options={KINDS} onChange={(k) => (k === t.kind ? null : set(FRESH[k]))} />
      {t.kind === "list" ? (
        <>
          <Field label="List">
            <Select value={t.list_id} options={names.lists.map((l) => ({ value: l.id, label: l.name }))} onChange={(list_id) => set({ kind: "list", list_id })} placeholder={names.lists.length ? "Choose a list" : "No lists yet"} disabled={!names.lists.length} ariaLabel="List" className="w-full" />
          </Field>
          <p className="text-[13px] text-muted">Everyone added from now on starts it, imports too. People already on the list don&apos;t.</p>
          {names.lists.length ? null : (
            <span>
              <Button variant="ghost" onClick={() => navigate("audience")}>
                Open Audience
              </Button>
            </span>
          )}
        </>
      ) : t.kind === "event" ? (
        <>
          <EventName label="Event" value={t.name} seen={seen} onChange={(name) => set({ kind: "event", name })} />
          <Snippet name={t.name || "trial_started"} />
        </>
      ) : (
        <Field label="Link">
          <Input value={t.url} maxLength={300} onChange={(e) => set({ kind: "click", url: e.target.value })} placeholder="example.com/pricing" autoCapitalize="none" spellCheck={false} aria-label="Link" />
          <span className="text-[13px] text-muted">Part of the address is enough. Empty means any link in your emails.</span>
        </Field>
      )}
      <Field label="The same person can start it">
        <Segmented label="How often" size="sm" value={body.again === null ? "once" : "again"} options={[{ value: "once", label: "Once" }, { value: "again", label: "Again later" }]} onChange={(v) => onBody({ again: v === "once" ? null : 30 })} />
        {body.again === null ? null : (
          <span className="mt-2 flex items-center gap-2 text-[14px] text-muted">
            After <NumberInput value={body.again} max={365} onChange={(again) => onBody({ again })} label="Days before it can start again" /> days
          </span>
        )}
      </Field>
      <EventName label="Take them out early when your app sends" value={body.stop_event} seen={seen} placeholder="Nothing" onChange={(stop_event) => onBody({ stop_event })} />
      {names.topics?.length || body.topic ? (
        <Field label="Topic">
          <TopicSelect value={body.topic ?? ""} topics={names.topics ?? []} onChange={(topic) => onBody({ topic: topic || undefined })} />
        </Field>
      ) : null}
    </>
  );
}

/** An event's name, with the ones the app has sent to pick from. */
function EventName({ label, value, seen, placeholder = "trial_started", onChange }: { label: string; value: string; seen: SeenEvent[]; placeholder?: string; onChange: (v: string) => void }) {
  const others = seen.filter((e) => e.name !== value).slice(0, 6);
  return (
    <Field label={label}>
      <Input value={value} maxLength={60} onChange={(e) => onChange(e.target.value.replace(/\s/g, "_"))} placeholder={placeholder} autoCapitalize="none" spellCheck={false} aria-label={label} className="font-mono text-[13px]!" />
      {others.length ? (
        <span className="mt-2 flex flex-wrap gap-1.5">
          {others.map((e) => (
            <Chip key={e.name} size="sm" onClick={() => onChange(e.name)}>
              {e.name}
            </Chip>
          ))}
        </span>
      ) : null}
    </Field>
  );
}

function Snippet({ name }: { name: string }) {
  const base = typeof window === "undefined" ? "" : window.location.origin;
  const code = `curl -X POST ${base}/api/v1/events \\\n  -H "Authorization: Bearer $AGENTSENDLY_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"name": "${name}", "email": "ana@example.com", "properties": {"plan": "pro"}}'`;
  return (
    <Field label="From your app" aside={<CopyButton text={code} label="Copy the request" />}>
      <pre className="overflow-x-auto bg-shell-deep p-3 font-mono text-[12px] leading-relaxed">{code}</pre>
    </Field>
  );
}

const UNITS: { value: WaitUnit; label: string }[] = [
  { value: "minutes", label: "minutes" },
  { value: "hours", label: "hours" },
  { value: "days", label: "days" },
];
const UNIT_MAX: Record<WaitUnit, number> = { minutes: 99_999, hours: 8760, days: 365 };

function StepForm(p: PanelProps & { step: Step }) {
  const { step: s, names, audience, navigate, onStep } = p;
  switch (s.kind) {
    case "email":
      return <EmailForm {...p} step={s} />;
    case "wait":
      return (
        <Field label="Wait for">
          <span className="flex items-center gap-2">
            <NumberInput value={s.amount} max={UNIT_MAX[s.unit]} onChange={(amount) => onStep({ ...s, amount })} label="How long" />
            <Select value={s.unit} options={UNITS} onChange={(unit) => onStep({ ...s, unit, amount: Math.min(s.amount, UNIT_MAX[unit]) })} ariaLabel="Unit" className="min-w-32" />
          </span>
        </Field>
      );
    case "click":
      return (
        <>
          <Field label="Wait for a click in the last email, up to">
            <span className="flex items-center gap-2 text-[14px] text-muted">
              <NumberInput value={s.days} max={30} onChange={(days) => onStep({ ...s, days })} label="Days" /> days
            </span>
          </Field>
          <p className="text-[13px] text-muted">They go on the moment they click. After that time, they take the other path.</p>
        </>
      );
    case "branch":
      return (
        <>
          <Conditions rule={s} audience={{ lists: audience.lists, fields: names.fields }} onChange={(r) => onStep({ ...s, match: r.match, conds: r.conds })} />
          <p className="text-[13px] text-muted">People who match take Yes. Everyone else takes No.</p>
        </>
      );
    case "split":
      return (
        <Field label="Send to path A">
          <span className="flex items-center gap-2 text-[14px] text-muted">
            <NumberInput value={s.percent} max={99} onChange={(percent) => onStep({ ...s, percent })} label="Percent on path A" /> percent, and {100 - s.percent} to path B
          </span>
        </Field>
      );
    case "list":
      return (
        <>
          <Segmented label="Add or take off" size="sm" value={s.action} options={[{ value: "add", label: "Add to a list" }, { value: "remove", label: "Take off a list" }]} onChange={(action) => onStep({ ...s, action })} />
          <Field label="List">
            <Select value={s.list_id} options={names.lists.map((l) => ({ value: l.id, label: l.name }))} onChange={(list_id) => onStep({ ...s, list_id })} placeholder={names.lists.length ? "Choose a list" : "No lists yet"} disabled={!names.lists.length} ariaLabel="List" className="w-full" />
          </Field>
        </>
      );
    case "webhook":
      return (
        <>
          <Field label="Webhook">
            <Select value={s.endpoint_id} options={names.webhooks.map((w) => ({ value: w.id, label: w.name, hint: w.active ? undefined : "Off" }))} onChange={(endpoint_id) => onStep({ ...s, endpoint_id })} placeholder={names.webhooks.length ? "Choose a webhook" : "No webhooks yet"} disabled={!names.webhooks.length} ariaLabel="Webhook" className="w-full" />
          </Field>
          <p className="text-[13px] text-muted">
            It gets <span className="font-mono text-[12.5px]">automation.step</span> with the person, their fields and this automation.
          </p>
          {names.webhooks.length ? null : (
            <span>
              <Button variant="ghost" onClick={() => navigate("webhooks")}>
                Open Webhooks
              </Button>
            </span>
          )}
        </>
      );
    case "end":
      return <p className="text-[14px] text-muted">They leave the automation here, whatever comes below.</p>;
  }
}

function EmailForm({ sb, ws, session, navigate, id, step, emails, setup, onEmail }: PanelProps & { step: StepOf<"email"> }) {
  const e = emails.find((x) => x.id === step.email_id);
  const kits = useKits(sb, ws);
  const brand = useTemplateBrand(sb, ws.id, ws.name);
  const [open, setOpen] = useState<"subject" | "from" | null>(null);
  const [picking, setPicking] = useState(false);
  const [testing, setTesting] = useState(false);
  const gallery = picking ? <TemplateGallery campaigns session={session} ws={ws.id} brand={brand} onMade={async (m) => (await onEmail(m, step), setPicking(false))} onClose={() => setPicking(false)} /> : null;
  if (!e)
    return (
      <>
        <p className="text-[14px] text-muted">This email was deleted.</p>
        <span>
          <Button onClick={() => setPicking(true)}>Choose a template</Button>
        </span>
        {gallery}
      </>
    );
  const design = () => navigate("automations", `${id}/email/${e.id}`);
  const from = { name: e.from_name || setup.from_name, email: e.from_email || setup.from_email };
  const form = { sb, ws, navigate, c: e, setup, close: () => setOpen(null) };
  const row = (key: "subject" | "from", label: string, value: string | null, sub?: string | null) => (
    <li className={open === key ? "pb-4" : ""}>
      <button type="button" aria-expanded={open === key} onClick={() => setOpen(open === key ? null : key)} className="grid w-full grid-cols-[64px_1fr_auto] gap-3 py-3 text-left text-[14px] hover:text-signal-11">
        <span className="text-muted">{label}</span>
        <span className="min-w-0 wrap-anywhere">
          {value || <span className="text-warning">Not set</span>}
          {sub ? <span className="block text-muted">{sub}</span> : null}
        </span>
        <span className="text-[13px] text-muted">{open === key ? "Close" : value ? "Change" : "Add"}</span>
      </button>
      {open === key ? key === "subject" ? <SubjectForm {...form} /> : <FromForm {...form} /> : null}
    </li>
  );
  return (
    <>
      <ul className="divide-y divide-line border-y border-line">
        {row("subject", "Subject", e.subject, e.preheader)}
        {row("from", "From", from.email ? (from.name ? `${from.name} <${from.email}>` : from.email) : null)}
      </ul>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={design}>{e.doc ? "Edit the design" : "Design the email"}</Button>
        <MenuButton label="More for this email">
          <MenuItem icon={<LayoutTemplate />} onClick={() => setPicking(true)}>
            Use a template
          </MenuItem>
          <MenuItem icon={<FlaskConical />} disabled={!e.doc || !e.domain_ready} onClick={() => setTesting(true)}>
            Send a test
          </MenuItem>
        </MenuButton>
      </div>
      {e.doc ? <Mail row={{ doc: e.doc, status: "draft", html: "" }} kits={kits.data ?? []} data={e.sample_data} title={e.name} /> : null}
      {gallery}
      {testing ? <TestDialog sb={sb} session={session} ws={ws} c={e} onClose={() => setTesting(false)} /> : null}
    </>
  );
}
