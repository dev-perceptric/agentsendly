"use client";

import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Plus, X } from "lucide-react";
import { errorText, must, useDebounced, useQuery } from "@/mail/components/app/ui";
import { SOURCE_WORDS } from "@/mail/lib/contacts/columns";
import { condFor, FIELD_OPS, ruleGap, subjectOf, subjects, takesValue, type Cond, type Rule } from "@/mail/lib/contacts/rules";
import { fmtNum } from "@/lib/format";
import { Sheet } from "../Overlay";
import { Select } from "../Select";
import { Button, ErrorNote, Field, IconButton, Input, Segmented } from "../ui";
import { audienceChanged, type Overview, type Segment } from "./shared";

// A segment: its name, whether all or any of its conditions must hold, and the conditions, with how many people match
// as it's changed.

const SPANS = [7, 14, 30, 60, 90, 180, 365];
const EVER = { value: 0, label: "ever" };
const spans = (now: number) => [...new Set([...SPANS, ...(now ? [now] : [])])].sort((a, b) => a - b).map((d) => ({ value: d, label: `in the last ${d} days` }));

export function SegmentSheet({ sb, ws, audience, segment, onSaved, onClose }: { sb: SupabaseClient; ws: string; audience: Overview; segment: Segment | null; onSaved: (id: string) => void; onClose: () => void }) {
  const [name, setName] = useState(segment?.name ?? "");
  const [rule, setRule] = useState<Rule>(segment?.rule ?? { match: "all", conds: [condFor("opened")] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const gap = ruleGap(rule);
  const asked = useDebounced(JSON.stringify(rule));
  const count = useQuery(ruleGap(JSON.parse(asked) as Rule) ? null : `audience:count:${ws}:${asked}`, async () => must(await sb.rpc("segment_count", { p_ws: ws, p_rule: JSON.parse(asked) })) as number);

  const set = (i: number, c: Cond) => setRule((r) => ({ ...r, conds: r.conds.map((x, j) => (j === i ? c : x)) }));
  const save = async () => {
    setError("");
    if (!name.trim()) return setError("Name the segment.");
    if (gap) return setError(`${gap}.`);
    setBusy(true);
    try {
      const id = must(await sb.rpc("segment_save", { p_ws: ws, p_id: segment?.id ?? null, p_name: name.trim(), p_rule: rule })) as string;
      audienceChanged();
      onSaved(id);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  return (
    <Sheet open over wide label={segment ? "Edit segment" : "New segment"} title={segment ? "Edit segment" : "New segment"} onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5">
        <Field label="Name">
          <Input autoFocus={!segment} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Active this month" aria-label="Name" />
        </Field>
        <Field label="People who match">
          <div className="flex flex-col gap-3">
            <Segmented size="sm" value={rule.match} options={[{ value: "all", label: "Every condition" }, { value: "any", label: "Any condition" }]} onChange={(match) => setRule((r) => ({ ...r, match }))} label="People who match" />
            <ul className="divide-y divide-line border-y border-line">
              {rule.conds.map((c, i) => (
                <li key={i} className="flex items-start gap-2 py-3">
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                    <Select value={subjectOf(c)} options={subjects(withKey(audience.fields, c))} onChange={(s) => set(i, condFor(s))} ariaLabel="Condition" />
                    <CondFields cond={c} audience={audience} onChange={(x) => set(i, x)} />
                  </div>
                  <IconButton label="Remove condition" disabled={rule.conds.length === 1} onClick={() => setRule((r) => ({ ...r, conds: r.conds.filter((_, j) => j !== i) }))}>
                    <X />
                  </IconButton>
                </li>
              ))}
            </ul>
            <span>
              <Button size="sm" variant="ghost" disabled={rule.conds.length >= 20} onClick={() => setRule((r) => ({ ...r, conds: [...r.conds, condFor("field:email")] }))}>
                <Plus />
                Add condition
              </Button>
            </span>
          </div>
        </Field>
        <ErrorNote message={error || count.error} />
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3">
        <span aria-live="polite" className="mr-auto font-mono text-[13px] text-muted tabular-nums">
          {gap || count.data === null ? "" : `${fmtNum(count.data)} of ${fmtNum(audience.people)} people`}
        </span>
        <Button variant="plain" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy} onClick={() => void save()}>
          {segment ? "Save segment" : "Create segment"}
        </Button>
      </div>
    </Sheet>
  );
}

const withKey = (fields: string[], c: Cond) => (c.kind === "field" && !fields.includes(c.key) && !["email", "first_name", "last_name", "company", "title"].includes(c.key) ? [...fields, c.key] : fields);

function CondFields({ cond: c, audience, onChange }: { cond: Cond; audience: Overview; onChange: (c: Cond) => void }) {
  if (c.kind === "field")
    return (
      <>
        <Select value={c.op} options={FIELD_OPS} onChange={(op) => onChange({ ...c, op })} ariaLabel="How it compares" />
        {takesValue(c.op) ? <Input value={c.value ?? ""} maxLength={200} onChange={(e) => onChange({ ...c, value: e.target.value })} placeholder={c.key === "email" ? "@example.com" : "Value"} aria-label="Value" className="sm:col-start-2" /> : null}
      </>
    );
  if (c.kind === "list")
    return (
      <>
        <Select value={c.op} options={[{ value: "in", label: "is on" }, { value: "not_in", label: "isn't on" }]} onChange={(op) => onChange({ ...c, op })} ariaLabel="On it or not" />
        <Select value={c.value} options={audience.lists.map((l) => ({ value: l.id, label: l.name }))} onChange={(value) => onChange({ ...c, value })} placeholder={audience.lists.length ? "Choose a list" : "No lists yet"} disabled={!audience.lists.length} ariaLabel="List" className="w-full sm:col-start-2" />
      </>
    );
  if (c.kind === "source")
    return (
      <>
        <Select value={c.op} options={[{ value: "is", label: "is" }, { value: "is_not", label: "isn't" }]} onChange={(op) => onChange({ ...c, op })} ariaLabel="Is it or not" />
        <Select value={c.value} options={Object.entries(SOURCE_WORDS).map(([value, label]) => ({ value, label }))} onChange={(value) => onChange({ ...c, value })} ariaLabel="Where from" className="w-full sm:col-start-2" />
      </>
    );
  if (c.kind === "added")
    return (
      <>
        <Select value={c.op} options={[{ value: "within", label: "in the last" }, { value: "before", label: "more than" }]} onChange={(op) => onChange({ ...c, op })} ariaLabel="When" />
        <label className="flex items-center gap-2 text-[14px] text-muted sm:col-start-2">
          <Input type="number" min={1} max={9999} value={c.days || ""} onChange={(e) => onChange({ ...c, days: Math.min(9999, Math.max(0, Math.floor(Number(e.target.value)))) })} aria-label="Days" className="w-24!" />
          {c.op === "within" ? "days" : "days ago"}
        </label>
      </>
    );
  return (
    <>
      <Select value={c.op} options={[{ value: "did", label: "yes" }, { value: "did_not", label: "no" }]} onChange={(op) => onChange({ ...c, op })} ariaLabel="Did they" />
      <Select value={c.days} options={[EVER, ...spans(c.days)]} onChange={(days) => onChange({ ...c, days })} ariaLabel="When" className="w-full sm:col-start-2" />
    </>
  );
}
