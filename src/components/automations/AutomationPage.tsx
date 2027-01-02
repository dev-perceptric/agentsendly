"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, Pause, Play, Trash2, Undo2 } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import type { MadeEmail } from "@/mail/components/app/emails/templates/TemplateGallery";
import { errorText, must, postJson, usePoll, type ViewProps } from "@/mail/components/app/ui";
import { toast } from "@/mail/components/app/Toaster";
import { autoState, changedSince, gapsOf, type Names } from "@/mail/lib/automations/ready";
import { copyOf, emailsIn, find, insert, move, newStep, nudge, remove, replace, walk, type At, type Body, type Step, type StepKind } from "@/mail/lib/automations/steps";
import type { Setup } from "@/mail/lib/campaigns/ready";
import { pct } from "@/mail/lib/emails/txWords";
import { fmtNum } from "@/lib/format";
import { useAudience, useTopics, type Overview } from "../audience/shared";
import { AddressForm } from "../campaigns/Parts";
import { PausedNote } from "../campaigns/PausedNote";
import { campaignsChanged, sampleOf, useSetup } from "../campaigns/shared";
import { MenuButton, MenuItem } from "../Menu";
import { Modal } from "../Overlay";
import { Badge, Button, Empty, ErrorNote, IconButton, Loading, Page, TabNav } from "../ui";
import { askDelete } from "./AutomationList";
import { Flow } from "./Flow";
import { People } from "./People";
import { StepPanel } from "./StepPanel";
import { useAutomation, useHooks, useSeenEvents, useStats, type Automation, type Hook, type SeenEvent } from "./shared";
import { useDraft } from "./useDraft";

// One automation: its steps with what each one still needs or how it did, the picked step's settings beside them, and
// everyone who went in. What's on the screen is the draft; people get what was last published.

export function AutomationPage(props: ViewProps) {
  const { sb, session, ws, navigate, id } = props;
  const automation = useAutomation(sb, ws.id, id);
  const setup = useSetup(sb, ws.id);
  const audience = useAudience(sb, ws.id);
  const hooks = useHooks(session, ws.id);
  const seen = useSeenEvents(sb, ws.id);
  const problem = automation.error || setup.error || audience.error || hooks.error;
  if (automation.gone)
    return (
      <Page title="Not found" back={{ label: "Automations", onClick: () => navigate("automations") }}>
        <Empty title="This automation was deleted" figure="loupe" action={<Button onClick={() => navigate("automations")}>Open Automations</Button>} />
      </Page>
    );
  if (!automation.data || !setup.data || !audience.data || !hooks.data)
    return problem ? (
      <div className="p-6">
        <ErrorNote message={problem} />
      </div>
    ) : (
      <Loading />
    );
  return <Loaded {...props} a={automation.data} reload={automation.reload} setup={setup.data} audience={audience.data} hooks={hooks.data} seen={seen.data ?? []} />;
}

type Tab = "steps" | "people";

function Loaded({ sb, session, ws, role, navigate, id, a, reload, setup, audience, hooks, seen }: ViewProps & { a: Automation; reload: () => void; setup: Setup; audience: Overview; hooks: Hook[]; seen: SeenEvent[] }) {
  const asked = useSearchParams().get("email");
  const d = useDraft(sb, ws.id, a, reload);
  const { body } = d;
  const topics = useTopics(sb, ws.id);
  const stats = useStats(sb, ws.id, id, a.live_version !== null);
  // Back from the editor, the email's step is open again.
  const [open, setOpen] = useState<string | null>(() => (asked ? (walk(a.draft.steps).find((w) => w.step.kind === "email" && w.step.email_id === asked)?.step.id ?? null) : null));
  const [tab, setTab] = useState<Tab>("steps");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [addressing, setAddressing] = useState(false);
  usePoll(stats.reload, a.status === "live", { every: 10_000, backoff: 1.3, max: 60_000 });

  // An email or a condition can use what the event carries as well as the contact's own fields.
  const event = body.trigger.kind === "event" ? body.trigger.name : "";
  const props = seen.find((e) => e.name === event)?.props ?? [];
  const names: Names = { lists: audience.lists, webhooks: hooks, fields: [...new Set([...audience.fields, ...props])], topics: topics.data ?? undefined };
  const gaps = gapsOf(body, names, a.emails);
  const left = Object.keys(gaps).length;
  const live = a.status === "live";
  const changed = changedSince({ draft: body, live_body: a.live_body, live_revs: a.live_revs, emails: a.emails.filter((e) => emailsIn(body.steps).includes(e.id)) });
  const why = !setup.paid ? "Automations need a paid plan" : !setup.address ? "Add your postal address" : left ? `${left} left to do` : undefined;

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    } finally {
      campaignsChanged();
      setBusy(false);
    }
  };
  const steps = (next: Step[]) => d.change({ ...body, steps: next });
  const edit = (patch: Partial<Body>) => d.change({ ...body, ...patch });

  /** A new email of this automation, and its ID. */
  const addEmail = async (m: Partial<MadeEmail> | null, copy?: string): Promise<string> => {
    const sample = { ...sampleOf(audience.fields), ...Object.fromEntries(props.map((k) => [k, ""])) };
    return must(await sb.rpc("automation_email_add", { p_ws: ws.id, p_id: id, p_email: copy ? {} : { name: "Email", ...m, sample }, p_copy: copy ?? null })) as string;
  };
  const add = (kind: StepKind, at: At) =>
    void run(async () => {
      const s = newStep(kind);
      const made: Step = s.kind === "email" ? { ...s, email_id: await addEmail(null) } : s;
      steps(insert(body.steps, at, made));
      setOpen(made.id);
    });
  const copy = (sid: string) =>
    void run(async () => {
      const w = find(body.steps, sid);
      if (!w) return;
      const made: Record<string, string> = {};
      for (const e of emailsIn([w.step])) made[e] = await addEmail(null, e);
      steps(insert(body.steps, { parent: w.parent, path: w.path, index: w.index + 1 }, copyOf(w.step, made)));
    });
  const drop = (sid: string) => {
    steps(remove(body.steps, sid));
    setOpen(null);
  };

  const publish = async () => {
    const t = body.trigger;
    const ok = await askConfirm(live ? "Publish these changes?" : a.live_version ? "Publish and turn it on?" : "Go live?", {
      body: a.live_version
        ? "People already inside finish the version they started. Everyone after them gets this one."
        : t.kind === "list"
          ? "It starts for everyone added to the list from now on. People already on it won't get it."
          : t.kind === "event"
            ? `It starts for each person your app sends ${t.name} for, from now on.`
            : "It starts for each person who clicks from now on.",
      ok: live ? "Publish" : "Go live",
    });
    if (!ok) return;
    await run(async () => {
      if (!(await d.flush())) return;
      await postJson(session, "/api/automations", { workspaceId: ws.id, id, rev: d.rev(), revs: Object.fromEntries(a.emails.map((e) => [e.id, e.draft_rev])) });
      toast(live ? "Published" : "It's live");
    });
  };
  const pause = () => void run(async () => must(await sb.rpc("automation_pause", { p_ws: ws.id, p_id: id })));
  const resume = () => void run(async () => must(await sb.rpc("automation_resume", { p_ws: ws.id, p_id: id })));
  const duplicate = () =>
    void run(async () => {
      await d.flush();
      navigate("automations", must(await sb.rpc("automation_new", { p_ws: ws.id, p_name: `${a.name} copy`.slice(0, 120), p_copy: id })) as string);
    });
  const destroy = async () => {
    if (!(await askDelete(a, stats.data?.inside))) return;
    await run(async () => {
      must(await sb.rpc("automation_delete", { p_ws: ws.id, p_id: id }));
      navigate("automations");
    });
  };

  const st = autoState(a);
  const canResume = a.status === "paused" && !changed;
  const main =
    live && !changed ? (
      <Button variant="ghost" disabled={busy} onClick={pause}>
        <Pause />
        Pause
      </Button>
    ) : canResume ? (
      <Button disabled={busy} onClick={resume}>
        <Play />
        Resume
      </Button>
    ) : (
      <Button disabled={busy || !!why} title={why} onClick={() => void publish()}>
        {live ? "Publish changes" : a.live_version ? "Publish and resume" : "Go live"}
      </Button>
    );
  const step = open && open !== "trigger" ? (find(body.steps, open)?.step ?? null) : null;
  const panel = tab === "steps" && (open === "trigger" || step);
  const n = stats.data;
  const goal = !!a.live_body?.goal || !!n?.converted;
  return (
    <Page
      title={a.name}
      back={{ label: "Automations", onClick: () => navigate("automations") }}
      onRename={(name) => void run(async () => must(await sb.rpc("automation_save", { p_ws: ws.id, p_id: id, p_name: name })))}
      flush
      tabs={
        a.live_version ? (
          <TabNav
            value={tab}
            onChange={setTab}
            label="Automation"
            tabs={[
              { value: "steps", label: "Steps" },
              { value: "people", label: "People", count: n?.entered || undefined },
            ]}
          />
        ) : undefined
      }
      actions={
        <>
          {d.saving ? <span className="text-[13px] text-muted">Saving…</span> : null}
          <Badge tone={st.tone} dot>
            {st.label}
          </Badge>
          {tab === "steps" && d.undo ? (
            <IconButton label="Undo" disabled={busy} onClick={d.undo}>
              <Undo2 />
            </IconButton>
          ) : null}
          {main}
          <MenuButton label="More" disabled={busy}>
            {live && changed ? (
              <MenuItem icon={<Pause />} onClick={pause}>
                Pause
              </MenuItem>
            ) : null}
            <MenuItem icon={<Copy />} onClick={duplicate}>
              Duplicate
            </MenuItem>
            {live ? null : (
              <MenuItem icon={<Trash2 />} danger onClick={() => void destroy()}>
                Delete
              </MenuItem>
            )}
          </MenuButton>
        </>
      }
    >
      <PausedNote sb={sb} ws={ws} role={role} setup={setup} />
      {error || d.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || d.error} />
        </div>
      ) : null}
      {a.status === "paused" ? (
        <Bar warn={!!a.paused_why}>{a.paused_why ? `${a.paused_why.replace(/\.$/, "")}. Fix that, then turn it back on. Everyone inside keeps their place.` : "Nobody new starts it, and everyone inside keeps their place."}</Bar>
      ) : null}
      {!setup.paid ? (
        <Bar action={{ label: "See plans", onClick: () => navigate("settings", "billing") }}>Build it and test its emails on Free. Going live needs a paid plan.</Bar>
      ) : !setup.address ? (
        <Bar action={{ label: "Add address", onClick: () => setAddressing(true) }}>Every email needs your postal address at the bottom.</Bar>
      ) : null}
      {tab === "people" ? (
        <People sb={sb} ws={ws} id={id} names={names} emails={a.emails} />
      ) : (
        <div className="flex min-h-full items-stretch">
          <div className="min-w-0 flex-1">
            {n && n.entered ? (
              <dl className="flex flex-wrap gap-x-8 gap-y-2 border-b border-line px-4 py-3 text-[14px] md:px-6">
                {(
                  [
                    ["Started", n.entered],
                    ["Inside now", n.inside],
                    ["Finished", n.done],
                    ["Left early", n.left],
                    ...(goal ? ([["Reached the goal", n.converted, pct(n.converted, n.entered)]] as const) : []),
                    ...(goal && Number(n.value) ? ([["Added up", Number(n.value)]] as const) : []),
                  ] as const
                ).map(([k, v, rate]) => (
                  <div key={k} className="flex items-baseline gap-2">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-mono text-[13px] tabular-nums">
                      {fmtNum(v, 2)}
                      {rate ? <span className="text-muted">, {rate}</span> : null}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div ref={toMiddle} className="overflow-x-auto">
              <Flow
                body={body}
                names={names}
                emails={a.emails}
                gaps={gaps}
                stats={n?.entered ? n : null}
                goal={goal}
                open={open}
                busy={busy}
                onOpen={(x) => setOpen(x === open ? null : x)}
                onAdd={add}
                onMove={(x, at) => steps(move(body.steps, x, at))}
                onNudge={(x, by) => steps(nudge(body.steps, x, by))}
                onCopy={copy}
                onRemove={drop}
              />
            </div>
          </div>
          {panel ? (
            <div className="contents lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-68px)] lg:shrink-0 lg:self-start">
              <StepPanel
                sb={sb}
                ws={ws}
                session={session}
                navigate={navigate}
                id={id}
                body={body}
                step={step}
                emails={a.emails}
                names={names}
                audience={audience}
                setup={setup}
                seen={seen}
                onBody={edit}
                onStep={(s) => steps(replace(body.steps, s))}
                onEmail={async (m, s) => {
                  const made = await addEmail(m);
                  steps(replace(body.steps, { ...s, email_id: made }));
                  campaignsChanged();
                }}
                onClose={() => setOpen(null)}
              />
            </div>
          ) : null}
        </div>
      )}
      {addressing ? (
        <Modal title="Your postal address" onClose={() => setAddressing(false)}>
          <AddressForm sb={sb} ws={ws} setup={setup} close={() => setAddressing(false)} />
        </Modal>
      ) : null}
    </Page>
  );
}

/** On a narrow screen, wide steps open with their middle in view, where the first one is. */
const toMiddle = (el: HTMLDivElement | null) => {
  if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
};

function Bar({ children, warn = false, action }: { children: React.ReactNode; warn?: boolean; action?: { label: string; onClick: () => void } }) {
  return (
    <div role="status" className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 text-[14px] md:px-6 ${warn ? "bg-warning-soft" : ""}`}>
      <span className="min-w-0 flex-1 basis-60 wrap-anywhere">{children}</span>
      {action ? (
        <Button size="sm" variant="ghost" onClick={action.onClick}>
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
