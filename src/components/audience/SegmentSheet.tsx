"use client";

import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { errorText, must, useDebounced, useQuery } from "@/mail/components/app/ui";
import { condFor, ruleGap, type Rule } from "@/mail/lib/contacts/rules";
import { fmtNum } from "@/lib/format";
import { Sheet } from "../Overlay";
import { Button, ErrorNote, Field, Input } from "../ui";
import { Conditions } from "./Conditions";
import { audienceChanged, type Overview, type Segment } from "./shared";

// A segment: its name, whether all or any of its conditions must hold, and the conditions, with how many people match
// as it's changed.

export function SegmentSheet({ sb, ws, audience, segment, onSaved, onClose }: { sb: SupabaseClient; ws: string; audience: Overview; segment: Segment | null; onSaved: (id: string) => void; onClose: () => void }) {
  const [name, setName] = useState(segment?.name ?? "");
  const [rule, setRule] = useState<Rule>(segment?.rule ?? { match: "all", conds: [condFor("opened")] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const gap = ruleGap(rule);
  const asked = useDebounced(JSON.stringify(rule));
  const count = useQuery(ruleGap(JSON.parse(asked) as Rule) ? null : `audience:count:${ws}:${asked}`, async () => must(await sb.rpc("segment_count", { p_ws: ws, p_rule: JSON.parse(asked) })) as number);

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
          <Conditions rule={rule} audience={audience} onChange={setRule} />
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
