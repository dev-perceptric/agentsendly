"use client";

import { useEffect, useRef, useState } from "react";
import { ListMinus, ListPlus, Trash2, UserPlus } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { toast } from "@/mail/components/app/Toaster";
import { errorText, must, timeAgo, useDebounced, useQuery, type ViewProps } from "@/mail/components/app/ui";
import { SOURCE_WORDS } from "@/mail/lib/contacts/columns";
import { ruleWords } from "@/mail/lib/contacts/rules";
import { fmtNum } from "@/lib/format";
import { MenuButton, MenuItem, SplitButton } from "../Menu";
import { Badge, Button, Checkbox, Empty, ErrorNote, Loading, Page, Search } from "../ui";
import { ImportSheet } from "./ImportSheet";
import { PersonSheet } from "./PersonSheet";
import { SegmentSheet } from "./SegmentSheet";
import { audienceChanged, BLOCKED, fullName, NUM, TD, TH, useAudience, type Person } from "./shared";

// The people in one audience: everyone, a list or a segment. A row opens the person; picked rows can go on a list, come
// off this one, or be deleted.

const SIZE = 50;
type PageOf = { total: number; rows: Person[] };

export function PeoplePage({ sb, ws, navigate, id }: ViewProps) {
  const audience = useAudience(sb, ws.id);
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim());
  // Where each page before this one ended, so Back works.
  const [ends, setEnds] = useState<{ at: string; id: string }[]>([]);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<{ kind: "import" } | { kind: "person"; id: string | null } | { kind: "segment" } | null>(null);
  const [error, setError] = useState("");

  const a = audience.data;
  const list = a?.lists.find((l) => l.id === id) ?? null;
  const segment = a?.segments.find((s) => s.id === id) ?? null;
  const known = id === "everyone" || !!list || !!segment;
  const from = ends[ends.length - 1];
  const page = useQuery(known ? `people:${ws.id}:${id}:${term}:${from?.id ?? ""}` : null, async () =>
    must(await sb.rpc("contacts_page", { p_ws: ws.id, p_list: list?.id ?? null, p_segment: segment?.id ?? null, p_q: term, p_before: from?.at ?? null, p_before_id: from?.id ?? null, p_limit: SIZE })) as PageOf,
  );
  const [shownFor, setShownFor] = useState(term);
  if (shownFor !== term) {
    setShownFor(term);
    setEnds([]);
    setPicked(new Set());
  }

  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (from) top.current?.scrollIntoView({ block: "start" });
  }, [from]);

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
      setPicked(new Set());
      audienceChanged();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const ids = [...picked];
  const people = (n: number) => `${fmtNum(n)} ${n === 1 ? "person" : "people"}`;
  const putOn = (listId: string, name: string) =>
    run(async () => {
      const n = must(await sb.rpc("list_members_set", { p_ws: ws.id, p_list: listId, p_contacts: ids, p_on: true })) as number;
      toast(n ? `${people(n)} added to ${name}` : `Already on ${name}`);
    });
  const takeOff = () => run(async () => must(await sb.rpc("list_members_set", { p_ws: ws.id, p_list: id, p_contacts: ids, p_on: false })));
  const remove = async () => {
    if (await askConfirm(`Delete ${people(ids.length)}?`, { body: "They leave every list and segment. If they unsubscribed, that is kept.", ok: "Delete", danger: true })) await run(async () => must(await sb.rpc("contacts_delete", { p_ws: ws.id, p_ids: ids })));
  };
  const rename = (name: string) => run(async () => must(await sb.rpc("list_save", { p_ws: ws.id, p_id: id, p_name: name })));

  const rows = page.data?.rows ?? [];
  const total = page.data?.total ?? 0;
  const start = ends.length * SIZE;
  const title = list?.name ?? segment?.name ?? "Everyone";
  const back = { label: "Audience", onClick: () => navigate("audience") };
  if (a && !known)
    return (
      <Page title="Not found" back={back}>
        <Empty title="This list or segment was deleted" figure="loupe" action={<Button onClick={() => navigate("audience")}>Open Audience</Button>} />
      </Page>
    );
  return (
    <Page
      title={title}
      count={page.data ? fmtNum(term ? total : id === "everyone" ? a?.people : (list ?? segment)?.people) : undefined}
      back={back}
      onRename={list ? (n) => void rename(n) : undefined}
      flush
      actions={
        segment ? (
          <Button onClick={() => setOpen({ kind: "segment" })}>Edit segment</Button>
        ) : a ? (
          <SplitButton
            onClick={() => setOpen({ kind: "import" })}
            menuLabel="More ways to add"
            menu={
              <MenuItem icon={<UserPlus />} onClick={() => setOpen({ kind: "person", id: null })}>
                One person
              </MenuItem>
            }
          >
            Import people
          </SplitButton>
        ) : undefined
      }
      toolbar={
        picked.size ? (
          <>
            <span className="font-mono text-[13px] tabular-nums">{fmtNum(picked.size)} picked</span>
            {a?.lists.some((l) => l.id !== id) ? (
              <MenuButton label="Add to a list" text="Add to list" icon={<ListPlus />}>
                {a.lists
                  .filter((l) => l.id !== id)
                  .map((l) => (
                    <MenuItem key={l.id} onClick={() => void putOn(l.id, l.name)}>
                      {l.name}
                    </MenuItem>
                  ))}
              </MenuButton>
            ) : null}
            {list ? (
              <Button size="sm" variant="ghost" onClick={() => void takeOff()}>
                <ListMinus />
                Take off this list
              </Button>
            ) : null}
            <Button size="sm" variant="danger" onClick={() => void remove()}>
              <Trash2 />
              Delete
            </Button>
            <Button size="sm" variant="plain" className="ml-auto" onClick={() => setPicked(new Set())}>
              Clear
            </Button>
          </>
        ) : (
          <>
            <Search value={q} onChange={setQ} placeholder="Search by name, email or company" className="h-8 w-72" />
            {segment && a ? <span className="min-w-0 flex-1 truncate text-[13px] text-muted">{ruleWords(segment.rule, a.lists)}</span> : null}
          </>
        )
      }
    >
      {error || page.error || audience.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || page.error || audience.error} />
        </div>
      ) : null}
      {!page.data ? (
        page.error || audience.error ? null : (
          <Loading />
        )
      ) : rows.length ? (
        <>
          <div ref={top} className="relative overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="border-b border-line">
                  <th className="h-10 w-10 pl-4 text-left md:pl-6">
                    <Checkbox checked={rows.every((r) => picked.has(r.id))} indeterminate={picked.size > 0 && !rows.every((r) => picked.has(r.id))} onChange={(on) => setPicked(on ? new Set(rows.map((r) => r.id)) : new Set())} label="Pick everyone on this page" className="block" />
                  </th>
                  <th className={TH}>Email</th>
                  <th className={TH}>Name</th>
                  <th className={TH}>Company</th>
                  <th className={TH}>Came from</th>
                  <th className={TH}>Added</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const off = p.blocked ? (BLOCKED[p.blocked] ?? BLOCKED.manual!) : null;
                  return (
                    <tr key={p.id} onClick={() => setOpen({ kind: "person", id: p.id })} className={`cursor-pointer border-b border-line transition-colors hover:bg-hover ${picked.has(p.id) ? "bg-signal-soft" : ""}`}>
                      <td className="w-10 pl-4 md:pl-6" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={picked.has(p.id)}
                          onChange={(on) =>
                            setPicked((s) => {
                              const n = new Set(s);
                              if (on) n.add(p.id);
                              else n.delete(p.id);
                              return n;
                            })
                          }
                          label={`Pick ${p.email}`}
                          className="block"
                        />
                      </td>
                      <td className={TD}>
                        <span className="flex min-w-0 items-center gap-2">
                          <button type="button" className="min-w-0 text-left font-medium wrap-anywhere text-ink">
                            {p.email}
                          </button>
                          {off ? <Badge tone={off.tone}>{off.label}</Badge> : null}
                        </span>
                      </td>
                      <td className={TD}>{fullName(p)}</td>
                      <td className={TD}>{p.company}</td>
                      <td className={`${TD} whitespace-nowrap text-muted`}>{SOURCE_WORDS[p.source] ?? p.source}</td>
                      <td className={`${TD} whitespace-nowrap text-muted`}>{timeAgo(p.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {total > SIZE ? (
            <div className="flex items-center justify-end gap-2 px-4 py-3 md:px-6">
              <span className={`${NUM} mr-auto text-muted`}>
                {fmtNum(start + 1)}–{fmtNum(start + rows.length)} of {fmtNum(total)}
              </span>
              <Button size="sm" variant="ghost" disabled={!ends.length} onClick={() => setEnds((e) => e.slice(0, -1))}>
                Previous
              </Button>
              <Button size="sm" variant="ghost" disabled={start + rows.length >= total} onClick={() => setEnds((e) => [...e, { at: rows[rows.length - 1]!.created_at, id: rows[rows.length - 1]!.id }])}>
                Next
              </Button>
            </div>
          ) : null}
        </>
      ) : term ? (
        <Empty compact title="No matches" action={<Button variant="ghost" onClick={() => setQ("")}>Clear search</Button>} />
      ) : segment ? (
        <Empty title="Nobody matches yet" figure="dish" />
      ) : (
        <Empty title={list ? "No one is on this list" : "No people yet"} figure="cabinet" action={<Button onClick={() => setOpen({ kind: "import" })}>Import people</Button>} />
      )}
      {open?.kind === "import" && a ? <ImportSheet sb={sb} ws={ws.id} audience={a} list={list?.id} onDone={(to) => (to && to !== id ? navigate("audience", to) : setOpen(null))} onClose={() => setOpen(null)} /> : null}
      {open?.kind === "person" && a ? <PersonSheet key={open.id ?? "new"} sb={sb} ws={ws.id} audience={a} id={open.id} list={list?.id} onOpen={(send) => navigate("emails", `logs/${send}`)} onClose={() => setOpen(null)} /> : null}
      {open?.kind === "segment" && a && segment ? <SegmentSheet sb={sb} ws={ws.id} audience={a} segment={segment} onSaved={() => setOpen(null)} onClose={() => setOpen(null)} /> : null}
    </Page>
  );
}
