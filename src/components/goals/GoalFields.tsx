"use client";

import { GOAL_DAYS, type Goal } from "@/mail/lib/campaigns/goal";
import type { SeenEvent } from "../automations/shared";
import { Chip, Field, Input } from "../ui";

// A goal's settings, the same for a campaign and an automation, and the event names an app has sent.

const MAX_CHIPS = 6;
/** A name to type, with the known ones to pick from. */
function Name({ label, value, known, placeholder, onChange, children }: { label: string; value: string; known: string[]; placeholder: string; onChange: (v: string) => void; children?: React.ReactNode }) {
  const others = known.filter((x) => x !== value).slice(0, MAX_CHIPS);
  return (
    <Field label={label}>
      <span className="flex items-center gap-2">
        <Input value={value} maxLength={60} onChange={(e) => onChange(e.target.value.replace(/\s/g, "_"))} placeholder={placeholder} autoCapitalize="none" spellCheck={false} aria-label={label} className="font-mono text-[13px]!" />
        {children}
      </span>
      {others.length ? (
        <span className="mt-2 flex flex-wrap gap-1.5">
          {others.map((x) => (
            <Chip key={x} size="sm" onClick={() => onChange(x)}>
              {x}
            </Chip>
          ))}
        </span>
      ) : null}
    </Field>
  );
}

/** An event's name, with the ones the app has sent to pick from. */
export function EventName({ label, value, seen, placeholder = "trial_started", onChange }: { label: string; value: string; seen: SeenEvent[]; placeholder?: string; onChange: (v: string) => void }) {
  return <Name label={label} value={value} known={seen.map((e) => e.name)} placeholder={placeholder} onChange={onChange} />;
}

export function GoalFields({ goal: g, seen, onChange }: { goal: Goal; seen: SeenEvent[]; onChange: (g: Goal) => void }) {
  const props = seen.find((e) => e.name === g.event)?.props ?? [];
  const days = (v: string) => Math.min(GOAL_DAYS, Number(v.replace(/\D/g, "")) || 0);
  return (
    <>
      <EventName label="Your app sends" value={g.event} seen={seen} placeholder="order_paid" onChange={(event) => onChange({ ...g, event })} />
      <Field label="Counts for">
        <span className="flex items-center gap-2 text-[14px] text-muted">
          <Input inputMode="numeric" value={g.days || ""} onChange={(e) => onChange({ ...g, days: days(e.target.value) })} aria-label="Days a goal counts" className="w-24!" /> days after the email
        </span>
      </Field>
      <Name label="Only with this property" value={g.prop ?? ""} known={props} placeholder="Any" onChange={(prop) => onChange({ ...g, prop: prop || undefined })}>
        {g.prop ? <Input value={g.is ?? ""} maxLength={200} onChange={(e) => onChange({ ...g, is: e.target.value || undefined })} placeholder="Any value" aria-label="The property's value" /> : null}
      </Name>
      <Name label="Add up this property" value={g.value ?? ""} known={props} placeholder="Nothing" onChange={(value) => onChange({ ...g, value: value || undefined })} />
    </>
  );
}
