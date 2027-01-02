"use client";

import { useState } from "react";
import { PowerOff } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { errorText, must, postJson, useDebounced, usePoll, useQuery, type ViewProps } from "@/mail/components/app/ui";
import { toast } from "@/mail/components/app/Toaster";
import { fmtDate, fmtTime } from "@/lib/format";
import { MenuButton, MenuItem, MenuLine } from "../Menu";
import { ToolIntro } from "../ToolIntro";
import { Button, Empty, ErrorNote, Loading, Page, Search, TabNav } from "../ui";
import { ConversationPane } from "./ConversationPane";
import { inboxChanged, mateName, PAGE, readList, useInboxNotify, useTeam, WANTS, type Row, type Tab } from "./shared";

// The Inbox: what people answered, on the left, and the open conversation on the right. On a phone, one at a time.

const LIST_EVERY = 15_000;
const NONE: Record<Tab, string> = { open: "Nothing waiting", mine: "Nothing given to you", done: "Nothing done yet", spam: "No spam" };
const today = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

export function InboxPage(p: ViewProps) {
  const { sb, session, ws, id, navigate } = p;
  const me = session.user.id;
  const [tab, setTab] = useState<Tab>("open");
  const [q, setQ] = useState("");
  const [pages, setPages] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const term = useDebounced(q.trim());
  const team = useTeam(sb, ws.id);
  const notify = useInboxNotify(sb, ws.id);
  const list = useQuery(
    `inbox_list:${ws.id}:${tab}:${term}:${pages}`,
    async () => {
      const first = await readList(sb, ws.id, tab, term);
      const rows = [...first.rows];
      for (let i = 1; i < pages && rows.length === i * PAGE; i++) rows.push(...(await readList(sb, ws.id, tab, term, rows.at(-1))).rows);
      // A conversation that got a new answer between two reads is in both.
      return { ...first, rows: rows.filter((r, i) => rows.findIndex((x) => x.id === r.id) === i) };
    },
    { staleMs: 0 },
  );
  usePoll(list.reload, true, { every: LIST_EVERY });
  const d = list.data;

  const turn = async (on: boolean) => {
    if (!on && !(await askConfirm("Turn off the Inbox?", { body: "New emails send their answers to your reply address again. What's here stays, and answers to emails that already went out still come in.", ok: "Turn off" }))) return;
    setError("");
    setBusy(true);
    try {
      await postJson(session, "/api/inbox/switch", { workspaceId: ws.id, on });
      inboxChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const follow = async (w: (typeof WANTS)[number]) => {
    setError("");
    try {
      must(await sb.rpc("inbox_notify_set", { p_ws: ws.id, p_wants: w.value }));
      toast(w.said);
      notify.reload();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const pick = (t: Tab) => (setTab(t), setPages(1));
  const problem = error || list.error;
  const started = !!d && (d.on || d.any);
  return (
    <Page
      title="Inbox"
      flush
      tabs={
        started ? (
          <TabNav
            value={tab}
            onChange={pick}
            label="Inbox"
            tabs={[
              { value: "open", label: "Open", count: d.open || undefined },
              { value: "mine", label: "Mine", count: d.mine || undefined },
              { value: "done", label: "Done" },
              { value: "spam", label: "Spam" },
            ]}
          />
        ) : undefined
      }
      actions={
        started && d.on ? (
          <MenuButton label="Inbox options" disabled={busy}>
            {WANTS.map((w) => (
              <MenuItem key={w.value} checked={notify.data?.wants === w.value} disabled={!notify.data} onClick={() => void follow(w)}>
                {w.label}
              </MenuItem>
            ))}
            <MenuLine />
            <MenuItem icon={<PowerOff />} onClick={() => void turn(false)}>
              Turn off
            </MenuItem>
          </MenuButton>
        ) : started ? (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => void turn(true)}>
            Turn on
          </Button>
        ) : undefined
      }
    >
      {problem ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={problem} />
        </div>
      ) : null}
      {!d ? (
        list.error ? null : (
          <Loading />
        )
      ) : !started ? (
        <ToolIntro
          figure="drawer"
          title={"Every answer to your emails.\nIn one place."}
          lead="When someone answers a campaign or an automation, it lands here for your whole team. Write back from the same address. Each answer you send counts as one email."
          action={
            <Button disabled={busy} onClick={() => void turn(true)}>
              Turn on the Inbox
            </Button>
          }
        />
      ) : !d.any ? (
        <Empty title="No answers yet" figure="drawer" />
      ) : (
        <div className="flex h-full min-h-0">
          <div className={`flex min-h-0 w-full flex-col md:w-[320px] md:shrink-0 md:border-r md:border-line lg:w-[360px] ${id ? "max-md:hidden" : ""}`}>
            <div className="shrink-0 border-b border-line px-4 py-1.5 md:px-6">
              <Search value={q} onChange={(v) => (setQ(v), setPages(1))} placeholder="Search" className="w-full" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {!d.rows.length ? (
                <Empty title={term ? "No matches" : NONE[tab]} compact small />
              ) : (
                <ul>
                  {d.rows.map((r) => (
                    <li key={r.id}>
                      <ListRow row={r} on={r.id === id} who={mateName(r.assignee, team.data, me)} onOpen={() => navigate("inbox", r.id)} />
                    </li>
                  ))}
                </ul>
              )}
              {d.rows.length === pages * PAGE ? (
                <div className="flex justify-center p-4">
                  <Button variant="ghost" size="sm" onClick={() => setPages(pages + 1)}>
                    Show more
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
          <div className={`min-w-0 flex-1 ${id ? "" : "max-md:hidden"}`}>{id ? <ConversationPane key={id} {...p} team={team.data} /> : <Empty title="Pick a conversation" figure="drawer" />}</div>
        </div>
      )}
    </Page>
  );
}

function ListRow({ row, on, who, onOpen }: { row: Row; on: boolean; who: string; onOpen: () => void }) {
  return (
    <button type="button" aria-current={on ? "true" : undefined} onClick={onOpen} className={`flex w-full min-w-0 flex-col gap-0.5 border-b border-line px-4 py-3 text-left transition-colors md:px-6 ${on ? "dash-l bg-panel" : "hover:bg-hover"}`}>
      <span className="flex w-full min-w-0 items-center gap-2">
        {row.waiting && row.state === "open" ? <span className="size-2 shrink-0 bg-brand" aria-label="Waiting for an answer" role="img" /> : null}
        <span className={`min-w-0 flex-1 truncate text-[14px] ${row.waiting && row.state === "open" ? "font-medium text-ink" : "text-body"}`}>{row.name || row.email}</span>
        <time dateTime={row.last_at} className="shrink-0 font-mono text-[12px] text-faint">
          {today(row.last_at) ? fmtTime(row.last_at) : fmtDate(row.last_at)}
        </time>
      </span>
      <span className="truncate text-[13px] text-body">{row.subject || "No subject"}</span>
      <span className="flex min-w-0 items-center gap-2 text-[13px] text-muted">
        <span className="min-w-0 flex-1 truncate">{row.last_text || "No text"}</span>
        {who ? <span className="shrink-0 text-faint">{who}</span> : null}
      </span>
    </button>
  );
}
