"use client";

import { useState } from "react";
import { CodeBox } from "@/mail/components/app/CodeBox";
import { Sheet } from "@/mail/components/app/Sheet";
import { must, useDebounced, usePoll, useQuery, type ViewProps } from "@/mail/components/app/ui";
import { likeOf } from "@/mail/lib/emails/txWords";
import { fmtDateTime, fmtNum } from "@/lib/format";
import { BLOCKED, TD, TH } from "../audience/shared";
import { Select } from "../Select";
import { Badge, Button, buttonLook, Empty, ErrorNote, Loading, Page, Search } from "../ui";
import { useSeenEvents } from "./shared";

// What the customer's app sent to POST /api/v1/events in the last 30 days: who it was about, its data and what it started.

type Row = { id: string; name: string; email: string; started: number; at: string };
type Full = Row & { data: Record<string, unknown>; key: string | null; automations: { id: string; name: string }[]; live: number; blocked: string | null };
type Show = "all" | "started" | "none";
const SIZE = 50;
const ALL = "";

const startedWords = (n: number) => `${fmtNum(n)} ${n === 1 ? "automation" : "automations"}`;
/** Why an event started nothing, as far as it shows now. */
const whyNone = (e: Full) =>
  !e.live
    ? "No live automation starts with this event."
    : e.blocked
      ? `This contact is blocked: ${(BLOCKED[e.blocked]?.label ?? "Blocked").toLowerCase()}.`
      : "An automation waits for this event now. The contact may have been through it already, or it went live after this event.";

export function EventsPage({ sb, ws, navigate }: ViewProps) {
  const seen = useSeenEvents(sb, ws.id);
  const [name, setName] = useState(ALL);
  const [show, setShow] = useState<Show>("all");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(SIZE);
  const [open, setOpen] = useState<Row | null>(null);
  const q = useDebounced(search.trim().toLowerCase());
  const events = useQuery(
    `app_events:${ws.id}:${name}:${show}:${q}:${limit}`,
    async () => {
      let r = sb.from("app_events").select("id, name, email, started, at").eq("workspace_id", ws.id);
      if (name) r = r.eq("name", name);
      if (show !== "all") r = show === "started" ? r.gt("started", 0) : r.eq("started", 0);
      if (q) r = r.ilike("email", likeOf(q));
      return must(await r.order("at", { ascending: false }).order("id").limit(limit + 1)) as Row[];
    },
    { staleMs: 0 },
  );
  usePoll(events.reload, !open, { every: 5000, backoff: 1.4, max: 30_000, stopAfter: 10 * 60_000 });
  const rows = (events.data ?? []).slice(0, limit);
  const filtered = !!(name || q || show !== "all");
  return (
    <Page title="Events" flush back={{ label: "Automations", onClick: () => navigate("automations") }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-1.5 md:px-6">
        <Search value={search} onChange={setSearch} placeholder="Find an address" />
        <Select<string> value={name} onChange={setName} ariaLabel="Event" className="w-auto min-w-40" options={[{ value: ALL, label: "Every event" }, ...(seen.data ?? []).map((e) => ({ value: e.name, label: e.name }))]} />
        <Select<Show>
          value={show}
          onChange={setShow}
          ariaLabel="What it started"
          className="w-auto min-w-48"
          options={[
            { value: "all", label: "Any result" },
            { value: "started", label: "Started an automation" },
            { value: "none", label: "Started nothing" },
          ]}
        />
      </div>
      {events.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={events.error} />
        </div>
      ) : null}
      {!events.data ? (
        events.error ? null : (
          <Loading />
        )
      ) : !rows.length ? (
        filtered ? (
          <Empty title="No events match" compact />
        ) : (
          <Empty title="No events in the last 30 days" action={<a className={buttonLook("ghost", "md")} href="/docs#events" target="_blank" rel="noreferrer">See how to send one</a>} />
        )
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Event</th>
                <th className={TH}>Contact</th>
                <th className={TH}>Started</th>
                <th className={TH}>Time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} onClick={() => setOpen(e)} className="cursor-pointer border-b border-line transition-colors hover:bg-hover">
                  <td className={`${TD} md:pl-6`}>
                    <button type="button" className="text-left font-mono text-[13px] wrap-anywhere text-ink">
                      {e.name}
                    </button>
                  </td>
                  <td className={`${TD} wrap-anywhere`}>{e.email}</td>
                  <td className={TD}>{e.started ? <Badge tone="green">{startedWords(e.started)}</Badge> : <span className="text-muted">Nothing</span>}</td>
                  <td className={`${TD} whitespace-nowrap text-muted`}>{fmtDateTime(e.at, { weekday: false })}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(events.data?.length ?? 0) > limit ? (
            <div className="p-4 md:px-6">
              <Button variant="ghost" size="sm" disabled={events.fetching} onClick={() => setLimit(limit + SIZE)}>
                Show more
              </Button>
            </div>
          ) : null}
        </div>
      )}
      {open ? <EventSheet sb={sb} ws={ws} navigate={navigate} row={open} onClose={() => setOpen(null)} /> : null}
    </Page>
  );
}

function EventSheet({ sb, ws, navigate, row, onClose }: Pick<ViewProps, "sb" | "ws" | "navigate"> & { row: Row; onClose: () => void }) {
  const full = useQuery(`app_events:${ws.id}:one:${row.id}`, async () => ({ e: must(await sb.rpc("app_event_get", { p_ws: ws.id, p_id: row.id })) as Full | null }), { staleMs: 0 });
  const e = full.data?.e;
  return (
    <Sheet title={row.name} onClose={onClose} width={520}>
      <div className="flex min-w-0 flex-col gap-6 p-5 text-[14px]">
        <ErrorNote message={full.error} />
        {!full.data && !full.error ? <Loading /> : null}
        {full.data && !e ? <p className="m-0 text-muted">This event was deleted after 30 days.</p> : null}
        {e ? (
          <>
            <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2">
              <dt className="text-muted">Contact</dt>
              <dd className="m-0 wrap-anywhere">{e.email}</dd>
              <dt className="text-muted">Time</dt>
              <dd className="m-0">{fmtDateTime(e.at, { weekday: false })}</dd>
              {e.key ? (
                <>
                  <dt className="text-muted">Idempotency key</dt>
                  <dd className="m-0 font-mono text-[13px] wrap-anywhere">{e.key}</dd>
                </>
              ) : null}
            </dl>
            <section className="flex flex-col gap-2">
              <h3 className="text-[14px] font-medium">Started</h3>
              {e.automations.map((a) => (
                <div key={a.id}>
                  <Button variant="ghost" size="sm" onClick={() => navigate("automations", a.id)}>
                    {a.name}
                  </Button>
                </div>
              ))}
              {e.started && !e.automations.length ? <p className="m-0 text-muted">{startedWords(e.started)}, deleted since.</p> : null}
              {e.started ? null : <p className="m-0 text-muted">{whyNone(e)}</p>}
            </section>
            <section className="flex flex-col gap-2">
              <h3 className="text-[14px] font-medium">Data</h3>
              {Object.keys(e.data).length ? <CodeBox code={JSON.stringify(e.data, null, 2)} label="JSON" /> : <p className="m-0 text-muted">No data sent.</p>}
            </section>
          </>
        ) : null}
      </div>
    </Sheet>
  );
}
