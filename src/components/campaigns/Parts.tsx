"use client";

import { useState } from "react";
import { MultiSelect } from "../Select";
import { Button, ErrorNote, Field, Input, Loading, Segmented, TextArea } from "../ui";
import { errorText, must, useDebounced, type ViewProps } from "@/mail/components/app/ui";
import { byWords, hoursWords, NEW_TEST, SHARES, WAITS, type Ab, type AbBy } from "@/mail/lib/campaigns/ab";
import { goalGap, NEW_GOAL, type Goal } from "@/mail/lib/campaigns/goal";
import { people, type Audience, type Part, type PartKey, type Setup } from "@/mail/lib/campaigns/ready";
import { useSendingDomains } from "@/mail/components/app/emails/tx/shared";
import { useInboxOn } from "../inbox/shared";
import { Select } from "../Select";
import { useSeenEvents } from "../automations/shared";
import { GoalFields } from "../goals/GoalFields";
import { useTopics, type Overview } from "../audience/shared";
import { campaignsChanged, usePreview, type Campaign } from "./shared";

// A draft's settings, one ruled row for each part: a square that fills when it's done, what it's set to, and its form
// when it's open. The rows are the checklist too.

/** What an email's own forms need: a campaign's, or one in an automation. */
export type EmailForm = Pick<ViewProps, "sb" | "ws" | "navigate"> & { c: Pick<Campaign, "id" | "subject" | "preheader" | "from_name" | "from_email" | "reply_to">; setup: Setup; close: () => void };
type Shared = Omit<EmailForm, "c"> & { c: Campaign; audience: Overview };

export function Parts({ parts, open, onOpen, ...rest }: Omit<Shared, "close"> & { parts: Part[]; open: PartKey | null; onOpen: (k: PartKey | null) => void }) {
  const close = () => onOpen(null);
  const p = { ...rest, close };
  return (
    <ul className="divide-y divide-line border-b border-line">
      {parts.map((x) => {
        const on = open === x.key;
        const press = () => (x.key === "design" ? rest.navigate("campaigns", `${rest.c.id}/design`) : onOpen(on ? null : x.key));
        return (
          <li key={x.key} className={on ? "dash-l bg-panel" : ""}>
            <button type="button" aria-expanded={x.key === "design" ? undefined : on} onClick={press} className="grid w-full grid-cols-[10px_1fr_auto] items-start gap-x-3 px-4 py-4 text-left transition-colors hover:bg-hover sm:grid-cols-[10px_110px_1fr_auto] md:pl-6">
              <span aria-hidden className={`mt-1.5 size-2.5 ${x.ok && (!x.optional || x.value) ? "bg-ink" : "border border-line-strong"}`} />
              <span className="text-[14px] text-muted">
                {x.label}
                <span className="sr-only">{x.optional && !x.value ? ", optional" : x.ok ? ", done" : ", not done"}</span>
              </span>
              <span className="col-start-2 row-start-2 min-w-0 sm:col-start-3 sm:row-start-1">
                {x.value ? <span className="block text-[14px] wrap-anywhere text-ink">{x.value}</span> : null}
                {x.note ? <span className={`block text-[14px] wrap-anywhere ${x.ok ? "text-muted" : x.value ? "text-warning" : "text-ink"}`}>{x.note}</span> : null}
              </span>
              <span className="col-start-3 row-start-1 text-[13px] text-muted sm:col-start-4">{on ? "Close" : x.key === "design" ? "Open" : x.value ? "Change" : "Add"}</span>
            </button>
            {on ? (
              <div className="px-4 pt-1 pb-5 sm:pl-[148px] md:pr-6 md:pl-[156px]">
                {x.key === "to" ? <ToForm {...p} /> : x.key === "subject" ? <SubjectForm {...p} /> : x.key === "from" ? <FromForm {...p} /> : x.key === "goal" ? <GoalForm {...p} /> : x.key === "test" ? <AbForm {...p} /> : <AddressForm {...p} />}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** Saves one form, closes it, and keeps it open with the reason when it can't. */
function useSave(close: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      campaignsChanged();
      close();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return { busy, error, save };
}
function Foot({ busy, error, disabled = false, onSave, close, children }: { busy: boolean; error: string; disabled?: boolean; onSave: () => void; close: () => void; children?: React.ReactNode }) {
  return (
    <>
      <ErrorNote message={error} />
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={busy || disabled} onClick={onSave}>
          Save
        </Button>
        <Button variant="plain" onClick={close}>
          Cancel
        </Button>
        {children}
      </div>
    </>
  );
}
const put = (p: EmailForm, values: object) => async () => must(await p.sb.rpc("campaign_save", { p_ws: p.ws.id, p_id: p.c.id, p_values: values }));

const L = "l:";
const S = "s:";
function ToForm(p: Shared) {
  const a = p.c.audience;
  const { audience: all } = p;
  const options = [
    ...all.lists.map((l) => ({ value: L + l.id, label: l.name, hint: "List" })),
    ...all.segments.map((s) => ({ value: S + s.id, label: s.name, hint: "Segment" })),
  ];
  // One that was deleted since isn't offered, so saving drops it.
  const has = (v: string) => options.some((o) => o.value === v);
  const [who, setWho] = useState<"everyone" | "some">(a.everyone || (!a.lists?.length && !a.segments?.length && !options.length) ? "everyone" : "some");
  const [yes, setYes] = useState([...(a.lists ?? []).map((x) => L + x), ...(a.segments ?? []).map((x) => S + x)].filter(has));
  const [no, setNo] = useState([...(a.not_lists ?? []).map((x) => L + x), ...(a.not_segments ?? []).map((x) => S + x)].filter(has));
  const topics = useTopics(p.sb, p.ws.id).data ?? [];
  const [topic, setTopic] = useState(a.topic ?? "");
  const pick = (xs: string[], k: string) => xs.filter((x) => x.startsWith(k)).map((x) => x.slice(k.length));
  const next: Audience = { ...(who === "everyone" ? { everyone: true } : { lists: pick(yes, L), segments: pick(yes, S) }), not_lists: pick(no, L), not_segments: pick(no, S), ...(topic ? { topic } : {}) };
  const settled = useDebounced(JSON.stringify(next));
  const count = usePreview(p.sb, p.ws.id, JSON.parse(settled) as Audience);
  const s = useSave(p.close);
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Segmented
        label="Who gets it"
        value={who}
        onChange={setWho}
        options={[
          { value: "everyone", label: "Everyone" },
          { value: "some", label: "Lists and segments", disabled: !options.length },
        ]}
      />
      {who === "some" ? (
        <Field label="Send to">
          <MultiSelect values={yes} options={options} onChange={setYes} noun={["pick", "picks"]} ariaLabel="Send to" placeholder="Pick lists or segments" />
        </Field>
      ) : null}
      {options.length ? (
        <Field label="Leave out">
          <MultiSelect values={no} options={options} onChange={setNo} noun={["pick", "picks"]} ariaLabel="Leave out" placeholder="Nobody" />
        </Field>
      ) : null}
      {topics.length || topic ? (
        <Field label="Topic">
          <TopicSelect value={topic} topics={topics} onChange={setTopic} />
        </Field>
      ) : null}
      <p aria-live="polite" className="font-mono text-[13px] text-muted tabular-nums">
        {count.error || (count.data ? `${people(count.data.people)}${count.data.skipped ? `, ${count.data.skipped.toLocaleString("en-US")} blocked and left out` : ""}` : "Counting…")}
      </p>
      <Foot {...s} disabled={who === "some" && !yes.length} onSave={() => void s.save(put(p, { audience: next }))} close={p.close}>
        <Button variant="plain" className="ml-auto" onClick={() => p.navigate("audience")}>
          Open Audience
        </Button>
      </Foot>
    </div>
  );
}

/** What an email is about. People who turned a topic off don't get what's about it. */
export function TopicSelect({ value, topics, onChange }: { value: string; topics: { id: string; name: string }[]; onChange: (id: string) => void }) {
  const gone = value && !topics.some((t) => t.id === value);
  return <Select value={value} options={[{ value: "", label: "No topic" }, ...topics.map((t) => ({ value: t.id, label: t.name })), ...(gone ? [{ value, label: "A deleted topic" }] : [])]} onChange={onChange} ariaLabel="Topic" className="w-full" />;
}

export function SubjectForm(p: EmailForm) {
  const [subject, setSubject] = useState(p.c.subject);
  const [preheader, setPreheader] = useState(p.c.preheader ?? "");
  const s = useSave(p.close);
  const go = () => void s.save(put(p, { subject, preheader }));
  return (
    <form
      className="flex max-w-lg flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <Field label="Subject" aside={<span className="font-mono text-[12px] text-faint tabular-nums">{subject.length}</span>}>
        <Input autoFocus value={subject} maxLength={300} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" />
      </Field>
      <Field label="Preview text">
        <Input value={preheader} maxLength={200} onChange={(e) => setPreheader(e.target.value)} placeholder="The line after the subject in an inbox" aria-label="Preview text" />
      </Field>
      <Foot {...s} disabled={!subject.trim()} onSave={go} close={p.close} />
    </form>
  );
}

function GoalForm(p: Shared) {
  const seen = useSeenEvents(p.sb, p.ws.id);
  const [goal, setGoal] = useState<Goal>(p.c.goal ?? NEW_GOAL);
  const s = useSave(p.close);
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <GoalFields goal={goal} seen={seen.data ?? []} onChange={setGoal} />
      <p className="text-[13px] text-muted">Each person counts once.</p>
      <Foot {...s} disabled={!!goalGap(goal)} onSave={() => void s.save(put(p, { goal }))} close={p.close}>
        {p.c.goal ? (
          <Button variant="plain" className="ml-auto" disabled={s.busy} onClick={() => void s.save(put(p, { goal: null }))}>
            Remove goal
          </Button>
        ) : null}
      </Foot>
    </div>
  );
}

type Split = "off" | Ab["split"];
/** Version B's subject and design, and how the audience is split. Version B is made when this is first saved. */
function AbForm(p: Shared) {
  const { c, sb, ws } = p;
  const was = c.b ? c.ab : null;
  const [split, setSplit] = useState<Split>(was?.split ?? "test");
  const [rule, setRule] = useState<Extract<Ab, { split: "test" }>>(was?.split === "test" ? was : NEW_TEST);
  const [subject, setSubject] = useState(c.b?.subject ?? c.subject);
  const [preheader, setPreheader] = useState(c.b?.preheader ?? c.preheader ?? "");
  const s = useSave(p.close);
  const go = (design = false) =>
    void s.save(async () => {
      const b = must(await sb.rpc("campaign_ab", { p_ws: ws.id, p_id: c.id, p_ab: split === "off" ? null : split === "half" ? { split } : rule })) as string | null;
      if (b) must(await sb.rpc("campaign_save", { p_ws: ws.id, p_id: b, p_values: { subject, preheader } }));
      if (design) p.navigate("campaigns", `${c.id}/design`, "version=b");
    });
  const bys = (["opens", "clicks", "goal"] as AbBy[]).map((value) => ({ value, label: byWords[value], disabled: value === "goal" && !c.goal }));
  const nums = (xs: number[], now: number) => [...new Set([...xs, now])].sort((a, b) => a - b);
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Segmented
        label="A/B test"
        value={split}
        onChange={setSplit}
        options={[
          { value: "test", label: "Test, then the winner" },
          { value: "half", label: "Half and half" },
          ...(was ? [{ value: "off" as const, label: "Off" }] : []),
        ]}
      />
      {split === "off" ? (
        <p className="text-[14px] text-muted">Version B is deleted, and everyone gets version A.</p>
      ) : (
        <>
          <Field label="Version B's subject">
            <Input value={subject} maxLength={300} onChange={(e) => setSubject(e.target.value)} aria-label="Version B's subject" />
          </Field>
          <Field label="Version B's preview text">
            <Input value={preheader} maxLength={200} onChange={(e) => setPreheader(e.target.value)} aria-label="Version B's preview text" />
          </Field>
          {split === "test" ? (
            <div className="grid gap-4 sm:grid-cols-[5.5rem_1fr_1.4fr]">
              <Field label="Test on">
                <Select value={rule.share} options={nums(SHARES, rule.share).map((value) => ({ value, label: `${value}%` }))} onChange={(share) => setRule({ ...rule, share })} ariaLabel="Test on" className="w-full" />
              </Field>
              <Field label="Wait">
                <Select value={rule.hours} options={nums(WAITS, rule.hours).map((value) => ({ value, label: hoursWords(value) }))} onChange={(hours) => setRule({ ...rule, hours })} ariaLabel="Wait" className="w-full" />
              </Field>
              <Field label="The winner has">
                <Select value={rule.by} options={bys} onChange={(by) => setRule({ ...rule, by })} ariaLabel="The winner has" className="w-full" />
              </Field>
            </div>
          ) : null}
        </>
      )}
      <Foot {...s} disabled={split !== "off" && !subject.trim()} onSave={() => go()} close={p.close}>
        {split === "off" ? null : (
          <Button variant="plain" className="ml-auto" disabled={s.busy || !subject.trim()} onClick={() => go(true)}>
            Save and design B
          </Button>
        )}
      </Foot>
    </div>
  );
}

export function FromForm(p: EmailForm) {
  const domains = useSendingDomains(p.sb, p.ws.id);
  const inbox = useInboxOn(p.sb, p.ws.id);
  const now = p.c.from_email || p.setup.from_email || "";
  const [name, setName] = useState(p.c.from_name || p.setup.from_name || p.ws.name);
  const [box, setBox] = useState(now.split("@")[0] || "hello");
  const [host, setHost] = useState(now.split("@")[1] ?? "");
  const [reply, setReply] = useState(p.c.reply_to ?? "");
  const s = useSave(p.close);
  const ds = domains.data?.domains;
  if (!ds) return domains.error ? <ErrorNote message={domains.error} /> : <Loading />;
  if (!ds.length)
    return (
      <div className="flex flex-col items-start gap-3 text-[14px]">
        <p>Add the domain you send from first.</p>
        <Button onClick={() => p.navigate("emails", "domains/new")}>Add a domain</Button>
      </div>
    );
  // An address on a subdomain keeps it; otherwise one of the domains.
  const hosts = [...new Set([...(host ? [host] : []), ...ds.map((d) => d.domain)])];
  const at = host || ds.find((d) => d.status === "verified")?.domain || ds[0]!.domain;
  const go = () => void s.save(put(p, { from_name: name, from_email: `${box.trim()}@${at}`, reply_to: reply }));
  return (
    <form
      className="flex max-w-lg flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <Field label="Name">
        <Input autoFocus value={name} maxLength={80} onChange={(e) => setName(e.target.value)} aria-label="Name" />
      </Field>
      <Field label="Address">
        <div className="flex items-center gap-2">
          <Input value={box} onChange={(e) => setBox(e.target.value.replace(/[\s@]/g, ""))} autoCapitalize="none" spellCheck={false} aria-label="Address before the @" />
          <span className="text-muted">@</span>
          <Select value={at} options={hosts.map((d) => ({ value: d, label: d }))} onChange={setHost} ariaLabel="Domain" className="min-w-40" />
        </div>
      </Field>
      <Field label="Replies go to">
        <Input type="email" value={reply} onChange={(e) => setReply(e.target.value)} placeholder={inbox.data?.on ? "Your Inbox" : p.setup.reply_to || `${box || "hello"}@${at}`} autoCapitalize="none" spellCheck={false} aria-label="Replies go to" />
      </Field>
      <Foot {...s} disabled={!box.trim()} onSave={go} close={p.close} />
    </form>
  );
}

export function AddressForm(p: Pick<EmailForm, "sb" | "ws" | "setup" | "close">) {
  const [address, setAddress] = useState(p.setup.address ?? "");
  const s = useSave(p.close);
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Field label="Shown at the bottom of every campaign and automation email">
        <TextArea autoFocus rows={3} value={address} maxLength={300} onChange={(e) => setAddress(e.target.value)} placeholder={"14 Elm Street\nPortland, OR 97201, USA"} aria-label="Postal address" />
      </Field>
      <Foot {...s} disabled={!address.trim()} onSave={() => void s.save(async () => must(await p.sb.rpc("sender_address_save", { p_ws: p.ws.id, p_address: address })))} close={p.close} />
    </div>
  );
}
