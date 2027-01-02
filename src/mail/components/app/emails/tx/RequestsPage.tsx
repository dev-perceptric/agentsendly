"use client";

// Logs, API requests: every call an API key made in the last 30 days, with its error when it had one. What was in a
// request is never kept (src/mail/lib/api/log.ts).

import { useState } from "react";
import { Select } from "../../Select";
import { Sheet } from "../../Sheet";
import { CopyButton } from "../../CopyButton";
import { ListBar, SearchBox } from "../ListBar";
import { Badge, Button, Empty, ErrorNote, Loading, must, Page, Section, Tabs, Td, Th, timeAgo, useDebounced, usePoll, useQuery, type ViewProps } from "../../ui";
import { logsNav } from "./logsNav";

type Req = { id: number; method: string; route: string; status: number; ms: number; request_id: string | null; error_code: string | null; error_message: string | null; created_at: string; key_id: string | null; key_name: string | null; key_prefix: string | null; test: boolean };
type Class = "all" | "ok" | "error";
const PAGE = 100;
const ALL = "";
const PICK = "h-8 rounded-sm px-3 shadow-outline";
/** Columns a phone shows under the route instead. */
const WIDE = "max-md:hidden";
const CLASSES: { value: Class; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ok", label: "Successful" },
  { value: "error", label: "Errors" },
];

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" });
const toneOf = (status: number) => (status >= 500 ? "red" : status >= 400 ? "amber" : "green");

export function RequestsPage({ sb, ws, navigate }: ViewProps) {
  const [cls, setCls] = useState<Class>("all");
  const [key, setKey] = useState(ALL);
  const [search, setSearch] = useState("");
  const [after, setAfter] = useState<Req[]>([]);
  const [open, setOpen] = useState<Req | null>(null);
  const q = useDebounced(search.trim());
  const from = after.at(-1);
  // Revoked keys too: what they did is still here.
  const keys = useQuery(`api_requests:${ws.id}:keys`, async () => must(await sb.from("api_keys").select("id, name, prefix").eq("workspace_id", ws.id).order("created_at")) as { id: string; name: string; prefix: string }[]);
  const page = useQuery(
    `api_requests:${ws.id}:${cls}:${key}:${q}:${from?.id ?? ""}`,
    async () => must(await sb.rpc("api_requests_find", { p_ws: ws.id, p_class: cls === "all" ? null : cls, p_key: key || null, p_request: q || null, p_before: from?.created_at ?? null, p_before_id: from?.id ?? null, p_limit: PAGE + 1 })) as Req[],
    { staleMs: 0 },
  );
  usePoll(page.reload, !from && !open, { every: 5000, backoff: 1.4, max: 30_000, stopAfter: 10 * 60_000 });
  const rows = (page.data ?? []).slice(0, PAGE);
  const filtered = cls !== "all" || !!key || !!q;
  const pick = <T,>(set: (v: T) => void) => (v: T) => (set(v), setAfter([]));
  const clear = () => (setCls("all"), setKey(ALL), setSearch(""), setAfter([]));
  return (
    <Section nav={logsNav("requests", navigate)}>
      <Page title="Logs" flush>
        <div className="flex h-full min-h-0 min-w-0 flex-col">
          <ListBar>
            <Tabs<Class> inline value={cls} onChange={pick(setCls)} tabs={CLASSES} />
            <span className="flex-1" />
            <Select<string> value={key} ariaLabel="API key" className={PICK} options={[{ value: ALL, label: "Every key" }, ...(keys.data ?? []).map((k) => ({ value: k.id, label: `${k.name} (${k.prefix}…)` }))]} onChange={pick(setKey)} />
            <SearchBox value={search} onChange={pick(setSearch)} placeholder="Find a request ID" />
          </ListBar>
          <div className="min-h-0 flex-1 overflow-auto">
            <ErrorNote message={page.error} onRetry={page.reload} className="m-4" />
            {!page.data && !page.error ? <Loading /> : null}
            {page.data && !rows.length ? (
              <Empty
                drawing="nomatch"
                title={filtered ? "No requests match" : "No API requests in the last 30 days"}
                action={
                  filtered ? (
                    <Button variant="ghost" onClick={clear}>
                      Clear filters
                    </Button>
                  ) : undefined
                }
              />
            ) : null}
            {rows.length ? (
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <Th>Request</Th>
                    <Th>Status</Th>
                    <Th className={WIDE}>Error</Th>
                    <Th className={WIDE}>Key</Th>
                    <Th className={WIDE}>Duration</Th>
                    <Th className={WIDE}>Time</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} onClick={() => setOpen(r)} className={`cursor-pointer hover:bg-hover ${open?.id === r.id ? "bg-hover" : ""}`}>
                      <Td className="max-md:py-2.5">
                        <button type="button" className="rounded-sm text-left font-mono text-[13px] whitespace-normal text-ink [overflow-wrap:anywhere] focus-visible:shadow-focus">
                          <span className="text-muted">{r.method}</span> {r.route}
                        </button>
                        <span className="block text-[13px] whitespace-normal text-muted md:hidden">
                          {r.key_name ?? "Deleted key"} · {timeAgo(r.created_at)}
                        </span>
                      </Td>
                      <Td className="max-md:py-2.5 max-md:align-top">
                        <Badge tone={toneOf(r.status)}>{r.status}</Badge>
                      </Td>
                      <Td className={`${WIDE} max-w-[320px] truncate text-body`}>
                        <span title={r.error_message ?? undefined}>{r.error_message ?? r.error_code ?? ""}</span>
                      </Td>
                      <Td className={WIDE}>
                        <span className="inline-flex items-center gap-2">
                          <span className="max-w-[180px] truncate">{r.key_name ?? "Deleted key"}</span>
                          {r.test ? <Badge>Test</Badge> : null}
                        </span>
                      </Td>
                      <Td className={`${WIDE} text-muted tabular-nums`}>{r.ms} ms</Td>
                      <Td className={`${WIDE} text-muted`}>
                        <time dateTime={r.created_at} title={when(r.created_at)}>
                          {timeAgo(r.created_at)}
                        </time>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {from || (page.data?.length ?? 0) > PAGE ? (
              <div className="flex gap-2 p-4">
                {from ? (
                  <Button variant="ghost" size="sm" onClick={() => setAfter(after.slice(0, -1))}>
                    Newer
                  </Button>
                ) : null}
                {(page.data?.length ?? 0) > PAGE ? (
                  <Button variant="ghost" size="sm" onClick={() => setAfter([...after, rows[rows.length - 1]!])}>
                    Older
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </Page>
      {open ? <RequestSheet r={open} onClose={() => setOpen(null)} /> : null}
    </Section>
  );
}

function RequestSheet({ r, onClose }: { r: Req; onClose: () => void }) {
  const rows: [string, React.ReactNode][] = [
    ["Status", <Badge key="s" tone={toneOf(r.status)}>{r.status}</Badge>],
    ["Time", when(r.created_at)],
    ["Duration", `${r.ms} ms`],
    ["Key", r.key_name ? `${r.key_name} (${r.key_prefix}…)${r.test ? ", test" : ""}` : "Deleted key"],
    ...(r.error_code ? ([["Error code", <code key="c" className="font-mono text-[12.5px]">{r.error_code}</code>]] as [string, React.ReactNode][]) : []),
    ...(r.error_message ? ([["Error", r.error_message]] as [string, React.ReactNode][]) : []),
  ];
  return (
    <Sheet title={`${r.method} ${r.route}`} onClose={onClose} width={520}>
      <dl className="m-5 flex flex-col divide-y divide-line rounded-xl bg-card shadow-rest">
        {rows.map(([k, v]) => (
          <div key={k} className="flex min-w-0 items-baseline gap-4 px-4 py-2.5 text-[13px]">
            <dt className="w-24 shrink-0 text-muted">{k}</dt>
            <dd className="m-0 min-w-0 flex-1 text-ink [overflow-wrap:anywhere]">{v}</dd>
          </div>
        ))}
        {r.request_id ? (
          <div className="flex min-w-0 items-center gap-4 px-4 py-1.5 text-[13px]">
            <dt className="w-24 shrink-0 text-muted">Request ID</dt>
            <dd className="m-0 flex min-w-0 flex-1 items-center gap-2">
              <code className="min-w-0 flex-1 font-mono text-[12.5px] [overflow-wrap:anywhere]">{r.request_id}</code>
              <CopyButton text={r.request_id} label="Copy" />
            </dd>
          </div>
        ) : null}
      </dl>
    </Sheet>
  );
}
