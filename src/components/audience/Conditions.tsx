"use client";

import { Plus, X } from "lucide-react";
import { SOURCE_WORDS } from "@/mail/lib/contacts/columns";
import { condFor, FIELD_OPS, subjectOf, subjects, takesValue, type Cond, type Rule } from "@/mail/lib/contacts/rules";
import { Select } from "../Select";
import { Button, IconButton, Input, Segmented } from "../ui";
import type { Overview } from "./shared";

// A rule's conditions, and whether all or any of them must hold. A segment has one, and so does an automation's "If/else".

type Known = Pick<Overview, "fields" | "lists">;
const SPANS = [7, 14, 30, 60, 90, 180, 365];
const EVER = { value: 0, label: "ever" };
const spans = (now: number) => [...new Set([...SPANS, ...(now ? [now] : [])])].sort((a, b) => a - b).map((d) => ({ value: d, label: `in the last ${d} days` }));

export function Conditions({ rule, audience, onChange }: { rule: Rule; audience: Known; onChange: (r: Rule) => void }) {
  const set = (i: number, c: Cond) => onChange({ ...rule, conds: rule.conds.map((x, j) => (j === i ? c : x)) });
  return (
    <div className="flex flex-col gap-3">
      <Segmented size="sm" value={rule.match} options={[{ value: "all", label: "Every condition" }, { value: "any", label: "Any condition" }]} onChange={(match) => onChange({ ...rule, match })} label="People who match" />
      <ul className="divide-y divide-line border-y border-line">
        {rule.conds.map((c, i) => (
          <li key={i} className="flex items-start gap-2 py-3">
            <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
              <Select value={subjectOf(c)} options={subjects(withKey(audience.fields, c))} onChange={(s) => set(i, condFor(s))} ariaLabel="Condition" />
              <CondFields cond={c} audience={audience} onChange={(x) => set(i, x)} />
            </div>
            <IconButton label="Remove condition" disabled={rule.conds.length === 1} onClick={() => onChange({ ...rule, conds: rule.conds.filter((_, j) => j !== i) })}>
              <X />
            </IconButton>
          </li>
        ))}
      </ul>
      <span>
        <Button size="sm" variant="ghost" disabled={rule.conds.length >= 20} onClick={() => onChange({ ...rule, conds: [...rule.conds, condFor("field:email")] })}>
          <Plus />
          Add condition
        </Button>
      </span>
    </div>
  );
}

const withKey = (fields: string[], c: Cond) => (c.kind === "field" && !fields.includes(c.key) && !["email", "first_name", "last_name", "company", "title"].includes(c.key) ? [...fields, c.key] : fields);

function CondFields({ cond: c, audience, onChange }: { cond: Cond; audience: Known; onChange: (c: Cond) => void }) {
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
