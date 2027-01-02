"use client";

import { useState } from "react";
import { useDebounced, useQuery, must, type ViewProps } from "@/mail/components/app/ui";
import { byWords, hoursWords, isTesting, type Version } from "@/mail/lib/campaigns/ab";
import { goalWords } from "@/mail/lib/campaigns/goal";
import { pct } from "@/mail/lib/emails/txWords";
import { fmtDateTime, fmtNum } from "@/lib/format";
import { NUM, TD, TH } from "../audience/shared";
import { Select } from "../Select";
import { Badge, Button, Empty, ErrorNote, Loading, Meter, Search, StatCards } from "../ui";
import type { Campaign } from "./shared";

/** How it did: how far along it is, the four numbers, and what people clicked. */
export function Numbers({ c }: { c: Campaign }) {
  const n = c.counts;
  const of = n?.delivered ?? 0;
  const gone = c.recipients ? ((n?.sent ?? 0) + (n?.skipped ?? 0) + (n?.failed ?? 0)) / c.recipients : 0;
  const missed: [string, number][] = [
    ["bounced", n?.bounced ?? 0],
    ["marked it as spam", n?.complained ?? 0],
    ["left out", n?.skipped ?? 0],
    ["failed", n?.failed ?? 0],
  ];
  const lost = missed.filter(([, x]) => x > 0);
  return (
    <div className="flex flex-col gap-8">
      {c.status === "sending" ? (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[14px]">
            <span>{c.paused ? "Paused" : c.stopped_at ? "Stopping" : isTesting(c) ? "Testing" : "Sending"}</span>
            <span className="font-mono text-[13px] text-muted tabular-nums">
              {fmtNum(n?.sent)} of {fmtNum(c.recipients)}
            </span>
          </div>
          <Meter value={gone} tone={c.paused ? "amber" : undefined} label="Sent so far" />
        </div>
      ) : null}
      <StatCards
        cards={[
          { label: "Delivered", value: n?.sent ? pct(of, n.sent) : "0%", note: `${fmtNum(of)} of ${fmtNum(n?.sent)}` },
          { label: "Opened", value: of ? pct(n!.opened, of) : "0%", note: fmtNum(n?.opened) },
          { label: "Clicked", value: of ? pct(n!.clicked, of) : "0%", note: fmtNum(n?.clicked) },
          { label: "Unsubscribed", value: of ? pct(n!.unsubscribed, of) : "0%", note: fmtNum(n?.unsubscribed) },
        ]}
      />
      {c.goal ? (
        <section className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-y border-line py-4 text-[14px]">
          <h2 className="text-[21px]">Goal</h2>
          <span className="min-w-0 flex-1 basis-60 wrap-anywhere text-muted">{goalWords(c.goal)}</span>
          <span>
            <span className="font-mono text-[13px] tabular-nums">{fmtNum(n?.converted)}</span> {n?.converted === 1 ? "person" : "people"} reached it{of ? <span className="font-mono text-[13px] text-muted tabular-nums">, {pct(n!.converted, of)}</span> : null}
          </span>
          {c.goal.value ? (
            <span>
              <span className="text-muted">{c.goal.value} adds up to</span> <span className="font-mono text-[13px] tabular-nums">{fmtNum(Number(n?.value ?? 0), 2)}</span>
            </span>
          ) : null}
        </section>
      ) : null}
      {lost.length ? (
        <p className="text-[14px] text-muted">
          {lost.map(([w, x], i) => (
            <span key={w}>
              {i ? ", " : ""}
              <span className="font-mono text-[13px] text-ink tabular-nums">{fmtNum(x)}</span> {w}
            </span>
          ))}
        </p>
      ) : null}
      {c.links.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-[21px]">Links</h2>
          <ul className="divide-y divide-line border-y border-line">
            {c.links.map((l) => (
              <li key={l.url} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-3 text-[14px]">
                <span className="min-w-0 truncate" title={l.url}>
                  {l.url.replace(/^https?:\/\//, "")}
                </span>
                <span className={NUM}>{fmtNum(l.people)}</span>
                <span className="col-span-2">
                  <Meter value={l.people / Math.max(n?.clicked ?? 1, 1)} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** The two versions side by side, and where the test is. */
export function Versions({ c, busy, onPick }: { c: Campaign; busy: boolean; onPick: (v: Version) => void }) {
  const { ab } = c;
  const testing = isTesting(c);
  const held = c.counts?.held ?? 0;
  const line =
    !ab || ab.split === "half"
      ? "Half and half"
      : c.winner
        ? `Version ${c.winner.toUpperCase()} went to everyone else.`
        : c.stopped_at
          ? "Stopped before there was a winner."
          : `${c.ab_ends_at ? `The winner is picked ${fmtDateTime(c.ab_ends_at)}` : `The winner is picked ${hoursWords(ab.hours)} after the last test email`}: the one with ${byWords[ab.by]}. ${fmtNum(held)} ${held === 1 ? "person waits" : "people wait"} for it.`;
  const rows = [
    { v: "a" as const, subject: c.subject, n: c.versions?.a },
    { v: "b" as const, subject: c.b?.subject ?? "", n: c.versions?.b },
  ];
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-[21px]">A/B test</h2>
      <p className="text-[14px] text-muted">{line}</p>
      <div className="relative overflow-x-auto border-t border-line">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-b border-line">
              <th className={TH}>Version</th>
              <th className={`${TH} text-right`}>Sent</th>
              <th className={`${TH} text-right`}>Opened</th>
              <th className={`${TH} text-right`}>Clicked</th>
              <th className={`${TH} text-right`}>Unsubscribed</th>
              {c.goal ? <th className={`${TH} text-right`}>Goal</th> : null}
              {c.goal?.value ? <th className={`${TH} text-right`}>{c.goal.value}</th> : null}
              {testing ? (
                <th className={TH}>
                  <span className="sr-only">End the test</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ v, subject, n }) => {
              const rate = (x: number | undefined) => (n?.delivered ? pct(x ?? 0, n.delivered) : "");
              return (
                <tr key={v} className="border-b border-line">
                  <td className={`${TD} max-w-[280px]`}>
                    <span className="flex items-center gap-2 font-medium">
                      {v.toUpperCase()}
                      {c.winner === v ? <Badge tone="green">Winner</Badge> : null}
                    </span>
                    <span className="block truncate text-[13px] text-muted" title={subject}>
                      {subject}
                    </span>
                  </td>
                  <td className={`${TD} ${NUM} text-right`}>{fmtNum(n?.sent)}</td>
                  <td className={`${TD} ${NUM} text-right`}>{rate(n?.opened)}</td>
                  <td className={`${TD} ${NUM} text-right`}>{rate(n?.clicked)}</td>
                  <td className={`${TD} ${NUM} text-right`}>{rate(n?.unsubscribed)}</td>
                  {c.goal ? (
                    <td className={`${TD} ${NUM} text-right`}>
                      {fmtNum(n?.converted)}
                      {n?.delivered ? <span className="text-muted">, {rate(n.converted)}</span> : null}
                    </td>
                  ) : null}
                  {c.goal?.value ? <td className={`${TD} ${NUM} text-right`}>{fmtNum(Number(n?.value ?? 0), 2)}</td> : null}
                  {testing ? (
                    <td className={`${TD} text-right`}>
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => onPick(v)}>
                        Pick {v.toUpperCase()} now
                      </Button>
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

type Row = { id: string; email: string; status: string; skip_reason: string | null; error: string | null; sent_at: string | null; opened_at: string | null; clicked_at: string | null; unsubscribed: boolean; goal_at: string | null; goal_value: number | null; version: Version | null };
type Show = "all" | "opened" | "clicked" | "converted" | "unsubscribed" | "bounced" | "complained" | "missed";
const SIZE = 50;
const SHOWS: { value: Show; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "opened", label: "Opened" },
  { value: "clicked", label: "Clicked" },
  { value: "converted", label: "Reached the goal" },
  { value: "unsubscribed", label: "Unsubscribed" },
  { value: "bounced", label: "Bounced" },
  { value: "complained", label: "Marked as spam" },
  { value: "missed", label: "Didn't get it" },
];
const SKIPPED: Record<string, string> = { suppressed: "Unsubscribed or blocked", canceled: "Stopped before their turn", erased: "Deleted from your audience", no_domain: "Domain not verified" };

function outcome(r: Row): { label: string; tone: "gray" | "green" | "red" | "amber" } {
  if (r.status === "complained") return { label: "Marked as spam", tone: "red" };
  if (r.unsubscribed) return { label: "Unsubscribed", tone: "amber" };
  if (r.goal_at) return { label: "Reached the goal", tone: "green" };
  if (r.clicked_at) return { label: "Clicked", tone: "green" };
  if (r.opened_at) return { label: "Opened", tone: "green" };
  if (r.status === "skipped") return { label: "Left out", tone: "gray" };
  if (r.status === "bounced") return { label: "Bounced", tone: "red" };
  if (r.status === "failed" || r.status === "rejected") return { label: "Failed", tone: "red" };
  if (r.status === "unknown") return { label: "No answer", tone: "amber" };
  return { label: r.status === "delivered" ? "Delivered" : r.status === "sent" ? "Sent" : "Waiting", tone: "gray" };
}

/** Everyone it went to, and what each of them did. */
export function Recipients({ sb, ws, c }: Pick<ViewProps, "sb" | "ws"> & { c: Campaign }) {
  const [show, setShow] = useState<Show>("all");
  const [q, setQ] = useState("");
  const [after, setAfter] = useState<string[]>([]);
  const term = useDebounced(q.trim());
  const from = after.at(-1) ?? "";
  const page = useQuery(`campaign_people:${ws.id}:${c.id}:${show}:${term}:${from}`, async () => must(await sb.rpc("campaign_people", { p_ws: ws.id, p_id: c.id, p_show: show, p_q: term, p_after: from, p_limit: SIZE })) as Row[], { staleMs: 0 });
  const rows = page.data;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-1.5 md:px-6">
        <Search value={q} onChange={(v) => (setQ(v), setAfter([]))} placeholder="Find an address" />
        <Select value={show} options={c.goal ? SHOWS : SHOWS.filter((x) => x.value !== "converted")} onChange={(v) => (setShow(v), setAfter([]))} ariaLabel="Show" className="min-w-40" />
      </div>
      {page.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={page.error} />
        </div>
      ) : !rows ? (
        <Loading />
      ) : !rows.length ? (
        <Empty title={term || show !== "all" ? "Nobody here" : "Nobody yet"} compact />
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Person</th>
                {c.b ? <th className={TH}>Version</th> : null}
                <th className={TH}>What happened</th>
                <th className={`${TH} text-right md:pr-6`}>Sent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const o = outcome(r);
                const why = r.status === "skipped" ? SKIPPED[r.skip_reason ?? ""] : r.error;
                return (
                  <tr key={r.id} className="border-b border-line">
                    <td className={`${TD} wrap-anywhere md:pl-6`}>{r.email}</td>
                    {c.b ? <td className={`${TD} ${NUM} text-muted`}>{r.version?.toUpperCase() ?? ""}</td> : null}
                    <td className={TD}>
                      <span className="flex flex-wrap items-center gap-x-2">
                        <Badge tone={o.tone}>{o.label}</Badge>
                        {r.goal_value !== null ? <span className={NUM}>{fmtNum(r.goal_value, 2)}</span> : null}
                        {why && !r.clicked_at && !r.opened_at ? <span className="text-[13px] text-muted">{why}</span> : null}
                      </span>
                    </td>
                    <td className={`${TD} ${NUM} text-right whitespace-nowrap text-muted md:pr-6`}>{r.sent_at ? fmtDateTime(r.sent_at, { weekday: false }) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {after.length || rows?.length === SIZE ? (
        <div className="flex justify-end gap-2 px-4 py-3 md:px-6">
          <Button size="sm" variant="ghost" disabled={!after.length} onClick={() => setAfter(after.slice(0, -1))}>
            Back
          </Button>
          <Button size="sm" variant="ghost" disabled={(rows?.length ?? 0) < SIZE} onClick={() => setAfter([...after, rows!.at(-1)!.email])}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
