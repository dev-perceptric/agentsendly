"use client";

import { useState } from "react";
import { ArrowLeft, Check, Download, FileText, RotateCcw, ShieldAlert, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { MailFrame } from "@/mail/components/app/emails/tx/shared";
import { errorText, must, postJson, usePoll, type ViewProps } from "@/mail/components/app/ui";
import { originalHtml } from "@/mail/lib/inbox/original";
import { splitQuote } from "@/mail/lib/inbox/quote";
import { fmtDateTime, fmtNum } from "@/lib/format";
import { PersonSheet } from "../audience/PersonSheet";
import { BLOCKED, fullName, useAudience } from "../audience/shared";
import { MenuButton, MenuItem, MenuLine } from "../Menu";
import { Modal } from "../Overlay";
import { Badge, Button, Empty, ErrorNote, IconButton, Loading, type Tone } from "../ui";
import { Composer } from "./Composer";
import { inboxChanged, mateName, useConversation, type Conversation, type InboxFile, type Item, type Mate } from "./shared";

// One conversation: who it is, the email they answered, everything since, and the box to write back in.

const OPEN_EVERY = 10_000;
/** How an answer of ours is doing, when it isn't simply sent. */
const GOING: Record<string, { label: string; tone: Tone }> = {
  queued: { label: "Sending", tone: "gray" },
  sending: { label: "Sending", tone: "gray" },
  bounced: { label: "Bounced", tone: "red" },
  rejected: { label: "Not sent", tone: "red" },
  failed: { label: "Not sent", tone: "red" },
  skipped: { label: "Not sent", tone: "red" },
  unknown: { label: "May not have gone out", tone: "amber" },
  complained: { label: "Marked as spam", tone: "red" },
};

export function ConversationPane({ sb, session, ws, id, navigate, team }: ViewProps & { team: Mate[] | null }) {
  const me = session.user.id;
  const read = useConversation(sb, ws.id, id);
  const audience = useAudience(sb, ws.id);
  const [person, setPerson] = useState(false);
  const [original, setOriginal] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  usePoll(read.reload, true, { every: OPEN_EVERY });
  const c = read.data?.got;
  if (!c) return read.data ? <Empty title="This conversation was deleted" figure="drawer" action={<Button variant="ghost" onClick={() => navigate("inbox")}>All conversations</Button>} /> : read.error ? <ErrorNote message={read.error} className="m-6" /> : <Loading />;

  const talk = c.conversation;
  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    setBusy(true);
    try {
      await fn();
      inboxChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const state = (to: "open" | "done" | "spam") =>
    run(async () => {
      must(await sb.rpc("inbox_state", { p_ws: ws.id, p_id: id, p_state: to }));
      if (to !== "open") navigate("inbox");
    });
  const give = (user: string | null) => run(async () => must(await sb.rpc("inbox_assign", { p_ws: ws.id, p_id: id, p_user: user })));
  const remove = () =>
    run(async () => {
      if (!(await askConfirm("Delete this conversation?", { body: "Its messages, notes and files are deleted for good.", ok: "Delete", danger: true }))) return;
      const res = await fetch(`/api/inbox?workspace=${ws.id}&id=${id}`, { method: "DELETE", headers: { authorization: `Bearer ${session.access_token}` } });
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? "Couldn't delete it. Try again.");
      navigate("inbox");
    });
  const download = (f: InboxFile) =>
    run(async () => {
      const { url } = await postJson<{ url: string }>(session, "/api/inbox/file", { workspaceId: ws.id, id: f.id });
      window.location.assign(url);
    });

  // The newest person who wrote: that's who an answer goes to.
  const last = c.items.filter((i) => i.kind === "in" && !i.auto).at(-1);
  const to = last?.from_email ?? talk.email;
  const blocked = c.blocked ? BLOCKED[c.blocked] : null;
  const holder = mateName(talk.assignee, team, me);
  return (
    <section aria-label={`Conversation with ${talk.name || talk.email}`} className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-2.5 md:px-6">
        <span className="md:hidden">
          <IconButton label="All conversations" align="start" onClick={() => navigate("inbox")}>
            <ArrowLeft />
          </IconButton>
        </span>
        <div className="min-w-0 flex-1 max-md:basis-3/5">
          <h2 className="truncate font-sans text-[15px] font-medium">{talk.subject || "No subject"}</h2>
          <p className="truncate text-[13px] text-muted">
            {[talk.name, talk.email].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 max-md:ml-auto">
          <MenuButton label="Who looks after it" text={holder || "Nobody"} icon={<UserRound />} disabled={busy}>
            {(team ?? []).map((m) => (
              <MenuItem key={m.id} checked={m.id === talk.assignee} onClick={() => void give(m.id)}>
                {m.id === me ? "You" : m.email}
              </MenuItem>
            ))}
            <MenuLine />
            <MenuItem checked={!talk.assignee} onClick={() => void give(null)}>
              Nobody
            </MenuItem>
          </MenuButton>
          {talk.state === "open" ? (
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => void state("done")}>
              <Check /> Done
            </Button>
          ) : (
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => void state("open")}>
              <RotateCcw /> {talk.state === "spam" ? "Not spam" : "Open again"}
            </Button>
          )}
          <MenuButton label="More" disabled={busy}>
            {talk.state !== "spam" ? (
              <MenuItem icon={<ShieldAlert />} onClick={() => void state("spam")}>
                Spam
              </MenuItem>
            ) : null}
            <MenuItem icon={<Trash2 />} danger onClick={() => void remove()}>
              Delete
            </MenuItem>
          </MenuButton>
        </div>
      </header>
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-line px-4 py-2 text-[13px] text-muted md:px-6">
        {c.contact ? (
          <>
            <button type="button" onClick={() => setPerson(true)} className="min-w-0 truncate text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              {[fullName(c.contact) || c.contact.email, c.contact.title, c.contact.company].filter(Boolean).join(", ")}
            </button>
            {c.contact.lists.slice(0, 3).map((l) => (
              <Badge key={l}>{l}</Badge>
            ))}
            {c.contact.lists.length > 3 ? <span className="font-mono text-[12px]">+{c.contact.lists.length - 3}</span> : null}
          </>
        ) : (
          <span>Not in Audience</span>
        )}
        {blocked ? <Badge tone={blocked.tone}>{blocked.label}</Badge> : null}
      </div>
      {error || read.error ? <ErrorNote message={error || read.error} className="mx-4 mt-4 md:mx-6" /> : null}
      <Thread c={c} team={team} me={me} navigate={navigate} onFile={download} onOriginal={setOriginal} />
      <Composer key={id} sb={sb} session={session} ws={ws} id={id} to={to} from={talk.from_email} stop={blocked && c.blocked !== "unsubscribed" && to === talk.email ? `${to} is in Blocked, so it can't be written to.` : null} onDone={(left) => (inboxChanged(), left && navigate("inbox"))} />
      {person && c.contact && audience.data ? <PersonSheet sb={sb} ws={ws.id} audience={audience.data} id={c.contact.id} onOpen={(send) => navigate("emails", `logs/${send}`)} onClose={() => setPerson(false)} /> : null}
      {original ? (
        <Modal title={original.subject || "No subject"} wide onClose={() => setOriginal(null)}>
          <p className="text-[13px] text-muted">Pictures from the web and links are off.</p>
          <div className="max-h-[60vh] overflow-y-auto">
            <MailFrame html={originalHtml(original.html ?? "")} title="The email as it came" />
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

function Thread({ c, team, me, navigate, onFile, onOriginal }: { c: Conversation; team: Mate[] | null; me: string; navigate: ViewProps["navigate"]; onFile: (f: InboxFile) => void; onOriginal: (i: Item) => void }) {
  const f = c.first;
  const newest = c.items.at(-1)?.id;
  // It opens at the newest message, and goes there again when one comes in.
  const toEnd = (el: HTMLDivElement | null) => {
    if (!el || el.dataset.at === newest) return;
    el.dataset.at = newest ?? "";
    el.scrollTop = el.scrollHeight;
  };
  const see = () => {
    if (f?.campaign) navigate("campaigns", f.campaign);
    else if (f?.automation) navigate("automations", f.automation);
    else if (f) navigate("emails", `logs/${f.id}`);
  };
  return (
    <div ref={toEnd} className="min-h-0 flex-1 overflow-y-auto" tabIndex={0} aria-label="Messages" role="log">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-3 text-[13px] text-muted md:px-6">
        <span className="min-w-0 flex-1">
          You sent <span className="text-ink">{f?.subject ?? "an email that's gone from Logs"}</span> to {c.conversation.to_email}
        </span>
        {f ? (
          <>
            <Time at={f.at} />
            <Button variant="plain" size="sm" onClick={see}>
              {f.campaign ? "Campaign" : f.automation ? "Automation" : "In Logs"}
            </Button>
          </>
        ) : null}
      </div>
      {c.items.map((i) => (i.kind === "note" ? <Note key={i.id} i={i} who={mateName(i.author, team, me)} /> : i.kind === "out" ? <Ours key={i.id} i={i} who={mateName(i.author, team, me)} /> : <Theirs key={i.id} i={i} to={c.conversation.to_email} onFile={onFile} onOriginal={onOriginal} />))}
    </div>
  );
}

const ROW = "flex flex-col gap-2 border-b border-line px-4 py-4 md:px-6";
const Time = ({ at }: { at: string }) => (
  <time dateTime={at} className="shrink-0 font-mono text-[12px] text-faint">
    {fmtDateTime(at)}
  </time>
);

function Theirs({ i, to, onFile, onOriginal }: { i: Item; to: string; onFile: (f: InboxFile) => void; onOriginal: (i: Item) => void }) {
  const [all, setAll] = useState(false);
  const { body, quoted } = splitQuote(i.text);
  const from = i.from_email ?? "an unknown address";
  return (
    <article className={ROW}>
      <header className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
        <span className="min-w-0 truncate font-medium text-ink">{i.from_name || from}</span>
        {i.from_name ? <span className="min-w-0 truncate text-muted">{from}</span> : null}
        {i.verified ? <ShieldCheck size={14} className="shrink-0 text-muted" role="img" aria-label="Sender checked" /> : null}
        {i.auto ? <Badge>Automatic</Badge> : null}
        <span className="ml-auto">
          <Time at={i.created_at} />
        </span>
      </header>
      {!i.verified ? (
        <p role="note" className="border-l-2 border-warning bg-warning-soft px-3 py-2 text-[13px] text-ink">
          We couldn&apos;t check that this really came from {from}. Don&apos;t share private details, and don&apos;t trust links in it.
        </p>
      ) : i.from_email && i.from_email !== to ? (
        <p className="text-[13px] text-muted">Written from another address than the one you emailed ({to}).</p>
      ) : null}
      <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{body || <span className="text-muted">No text</span>}</p>
      {all && quoted ? <p className="border-l border-line-strong pl-3 text-[13px] leading-relaxed whitespace-pre-wrap text-muted [overflow-wrap:anywhere]">{quoted}</p> : null}
      {i.files.length ? (
        <ul className="flex flex-wrap gap-2">
          {i.files.map((f) => (
            <li key={f.id}>
              {f.kept ? (
                <Button variant="ghost" size="sm" onClick={() => onFile(f)} aria-label={`Download ${f.name}`}>
                  <Download /> <span className="max-w-52 truncate leading-normal">{f.name}</span> <span className="font-mono text-[12px] text-faint">{size(f.size)}</span>
                </Button>
              ) : (
                <span className="inline-flex h-[30px] items-center gap-2 px-1 text-[13px] text-muted">
                  <FileText size={14} /> {f.name}, not kept
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {quoted || i.html ? (
        <div className="-ml-3.5 flex flex-wrap">
          {quoted ? (
            <Button variant="plain" size="sm" aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? "Hide earlier email" : "Earlier email"}
            </Button>
          ) : null}
          {i.html ? (
            <Button variant="plain" size="sm" onClick={() => onOriginal(i)}>
              As it came
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function Ours({ i, who }: { i: Item; who: string }) {
  const state = i.status ? GOING[i.status] : undefined;
  return (
    <article className={`${ROW} bg-panel`}>
      <header className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
        <span className="font-medium text-ink">{who}</span>
        <span className="min-w-0 truncate text-muted">to {i.to_email}</span>
        {state ? (
          <Badge tone={state.tone} dot>
            {state.label}
          </Badge>
        ) : null}
        <span className="ml-auto">
          <Time at={i.created_at} />
        </span>
      </header>
      <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{i.text}</p>
      {state?.tone === "red" && i.error ? <p className="text-[13px] text-danger">{i.error}</p> : null}
    </article>
  );
}

function Note({ i, who }: { i: Item; who: string }) {
  return (
    <article className={`${ROW} bg-yellow-soft`}>
      <header className="flex items-center gap-2 text-[13px]">
        <span className="font-medium text-ink">{who}</span>
        <span className="text-muted">Note, only your team sees it</span>
        <span className="ml-auto">
          <Time at={i.created_at} />
        </span>
      </header>
      <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{i.text}</p>
    </article>
  );
}

const KB = 1024;
const size = (n: number) => (n < KB * KB ? `${fmtNum(Math.max(1, Math.round(n / KB)))} KB` : `${(n / KB / KB).toFixed(1)} MB`);
