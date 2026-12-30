"use client";

import { useState } from "react";
import { UserMinus } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { errorText, must, useDebounced, useQuery, type ViewProps } from "@/mail/components/app/ui";
import { STEP_NAME, stepWords, type AutoEmail, type Names } from "@/mail/lib/automations/ready";
import { fmtDateTime } from "@/lib/format";
import { NUM, TD, TH } from "../audience/shared";
import { campaignsChanged } from "../campaigns/shared";
import { MenuButton, MenuItem } from "../Menu";
import { Select } from "../Select";
import { Badge, Button, Empty, ErrorNote, Loading, Search } from "../ui";
import type { Run } from "./shared";

type Show = "all" | "inside" | "done" | "left";
const SIZE = 50;
const SHOWS: { value: Show; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "inside", label: "Inside now" },
  { value: "done", label: "Finished" },
  { value: "left", label: "Left early" },
];
const STATE = { active: { label: "Inside", tone: "brand" }, done: { label: "Finished", tone: "green" }, left: { label: "Left early", tone: "gray" }, failed: { label: "Failed", tone: "red" } } as const;

/** Everyone who went in, where they are and when they go on. */
export function People({ sb, ws, id, names, emails }: Pick<ViewProps, "sb" | "ws"> & { id: string; names: Names; emails: AutoEmail[] }) {
  const [show, setShow] = useState<Show>("all");
  const [q, setQ] = useState("");
  const [after, setAfter] = useState<Run[]>([]);
  const [error, setError] = useState("");
  const term = useDebounced(q.trim());
  const from = after.at(-1);
  const page = useQuery(
    `automation_people:${ws.id}:${id}:${show}:${term}:${from?.id ?? ""}`,
    async () => must(await sb.rpc("automation_people", { p_ws: ws.id, p_id: id, p_show: show, p_q: term, p_before: from?.entered_at ?? null, p_before_id: from?.id ?? null, p_limit: SIZE })) as Run[],
    { staleMs: 0 },
  );
  const rows = page.data;
  const takeOut = async (r: Run) => {
    if (!(await askConfirm(`Take out ${r.email}?`, { body: "They won't get the rest of this automation.", ok: "Take out" }))) return;
    setError("");
    try {
      must(await sb.rpc("automation_take_out", { p_ws: ws.id, p_run: r.id }));
      campaignsChanged();
    } catch (e) {
      setError(errorText(e));
    }
  };
  /** Where they are, or how it ended. */
  const where = (r: Run) => {
    if (r.status !== "active") return r.why ?? "";
    if (!r.step) return "Starting";
    const next = r.next_at ? `, until ${fmtDateTime(r.next_at, { weekday: false })}` : "";
    return `${STEP_NAME[r.step.kind]}${r.step.kind === "email" ? "" : `: ${stepWords(r.step, names, emails)}`}${next}`;
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-1.5 md:px-6">
        <Search value={q} onChange={(v) => (setQ(v), setAfter([]))} placeholder="Find an address" />
        <Select value={show} options={SHOWS} onChange={(v) => (setShow(v), setAfter([]))} ariaLabel="Show" className="min-w-40" />
      </div>
      {error || page.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || page.error} />
        </div>
      ) : null}
      {!rows ? (
        page.error ? null : (
          <Loading />
        )
      ) : !rows.length ? (
        <Empty title={term || show !== "all" ? "Nobody here" : "Nobody yet"} compact />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Person</th>
                <th className={TH}>State</th>
                <th className={TH}>Where</th>
                <th className={`${TH} text-right`}>Started</th>
                <th className={TH}>
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-line">
                  <td className={`${TD} py-2 wrap-anywhere md:pl-6`}>
                    {r.email}
                    {r.name ? <span className="block text-[13px] text-muted">{r.name}</span> : null}
                  </td>
                  <td className={TD}>
                    <Badge tone={STATE[r.status].tone} dot>
                      {STATE[r.status].label}
                    </Badge>
                  </td>
                  <td className={`${TD} text-muted`}>{where(r)}</td>
                  <td className={`${TD} ${NUM} text-right whitespace-nowrap text-muted`}>{fmtDateTime(r.entered_at, { weekday: false })}</td>
                  <td className={`${TD} w-12 pr-4`}>
                    {r.status === "active" ? (
                      <MenuButton label={`More for ${r.email}`}>
                        <MenuItem icon={<UserMinus />} onClick={() => void takeOut(r)}>
                          Take out
                        </MenuItem>
                      </MenuButton>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {after.length || rows?.length === SIZE ? (
        <div className="flex justify-end gap-2 px-4 py-3 md:px-6">
          <Button size="sm" variant="ghost" disabled={!after.length} onClick={() => setAfter(after.slice(0, -1))}>
            Back
          </Button>
          <Button size="sm" variant="ghost" disabled={(rows?.length ?? 0) < SIZE} onClick={() => setAfter([...after, rows!.at(-1)!])}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
