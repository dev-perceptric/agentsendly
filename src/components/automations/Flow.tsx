"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Clock, Copy, Flag, GitBranch, ListChecks, Mail, MousePointerClick, Plus, Split, Trash2, Webhook, Zap } from "lucide-react";
import { pathWords, STEP_LINE, STEP_NAME, stepWords, triggerWords, type AutoEmail, type Names } from "@/mail/lib/automations/ready";
import { canMove, find, fits, isFork, MAX_DEPTH, newStep, type At, type Body, type ForkStep, type PathName, type Step, type StepKind } from "@/mail/lib/automations/steps";
import { pct } from "@/mail/lib/emails/txWords";
import { fmtNum } from "@/lib/format";
import { MenuButton, MenuItem } from "../Menu";
import type { Stats, StepStats } from "./shared";

// The steps, top to bottom: what starts it, then a card for each step joined by hairlines, with a + wherever one can
// go. A fork's two paths run side by side and meet again below. A card can be dragged onto any + it fits.

export const STEP_ICON: Record<StepKind, React.ReactNode> = { email: <Mail />, wait: <Clock />, click: <MousePointerClick />, branch: <GitBranch />, split: <Split />, list: <ListChecks />, webhook: <Webhook />, end: <Flag /> };
const KINDS: StepKind[] = ["email", "wait", "click", "branch", "split", "list", "webhook", "end"];
const CARD_W = "w-[272px]";

export type FlowActions = { onOpen: (id: string) => void; onAdd: (kind: StepKind, at: At) => void; onMove: (id: string, at: At) => void; onNudge: (id: string, by: -1 | 1) => void; onCopy: (id: string) => void; onRemove: (id: string) => void };
type Shared = FlowActions & { body: Body; names: Names; emails: AutoEmail[]; gaps: Record<string, string>; stats: Stats | null; /** Whether to show who reached the goal. */ goal: boolean; open: string | null; busy: boolean; drag: string | null; setDrag: (id: string | null) => void };

export function Flow(props: Omit<Shared, "drag" | "setDrag">) {
  const [drag, setDrag] = useState<string | null>(null);
  const p = { ...props, drag, setDrag };
  const { body, gaps, stats } = p;
  return (
    <div className="flex w-max min-w-full flex-col items-center px-4 py-8 md:px-10">
      <Card icon={<Zap />} name="Starts when" words={triggerWords(body.trigger, p.names)} gap={gaps.trigger} on={p.open === "trigger"} onOpen={() => p.onOpen("trigger")} note={stats ? `${fmtNum(stats.entered)} started` : undefined} />
      <Steps p={p} steps={body.steps} parent={null} />
      <span className="border border-line-strong bg-paper px-3 py-1 font-mono text-[12px] text-muted">Done</span>
    </div>
  );
}

function Steps({ p, steps, parent, path }: { p: Shared; steps: Step[]; parent: string | null; path?: PathName }) {
  return (
    <>
      <Add p={p} at={{ parent, path, index: 0 }} />
      {steps.map((s, i) => (
        <div key={s.id} className="flex flex-col items-center">
          <StepCard p={p} step={s} first={!i} last={i === steps.length - 1} />
          {isFork(s) ? <Paths p={p} step={s} /> : null}
          <Add p={p} at={{ parent, path, index: i + 1 }} />
        </div>
      ))}
    </>
  );
}

/** The line between two steps, with its +. */
function Add({ p, at }: { p: Shared; at: At }) {
  const can = !!p.drag && canMove(p.body.steps, p.drag, at);
  const [over, setOver] = useState(false);
  return (
    <div
      className="relative flex h-14 w-24 items-center justify-center before:absolute before:inset-y-0 before:left-1/2 before:w-px before:bg-line-strong"
      onDragOver={(e) => {
        if (!can) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (can) p.onMove(p.drag!, at);
        p.setDrag(null);
      }}
    >
      <span className={`relative rounded-md bg-paper ${over ? "shadow-picked" : can ? "shadow-outline" : ""}`}>
        <MenuButton label="Add a step" icon={<Plus />} variant="ghost" placement="bottom-start" disabled={p.busy} className="max-h-[70vh] overflow-y-auto">
          {KINDS.map((k) => {
            const fit = fits(p.body.steps, at, newStep(k, "new0"));
            return (
              <MenuItem key={k} icon={STEP_ICON[k]} title={fit ? STEP_LINE[k] : `Paths go ${MAX_DEPTH} deep`} disabled={!fit} onClick={() => p.onAdd(k, at)}>
                {STEP_NAME[k]}
              </MenuItem>
            );
          })}
        </MenuButton>
      </span>
    </div>
  );
}

function Paths({ p, step }: { p: Shared; step: ForkStep }) {
  const words = pathWords(step);
  const st = p.stats?.steps[step.id];
  return (
    <>
      <span aria-hidden className="h-4 w-px bg-line-strong" />
      {/* Each path is half of the frame, so the lines across meet in the middle however wide the other side is. */}
      <div className="grid grid-cols-2">
        {(["yes", "no"] as const).map((path, i) => (
          <div key={path} className="relative flex flex-col items-center px-3">
            <span aria-hidden className={`absolute top-0 h-px bg-line-strong ${i ? "right-1/2 left-0" : "right-0 left-1/2"}`} />
            <span aria-hidden className={`absolute bottom-0 h-px bg-line-strong ${i ? "right-1/2 left-0" : "right-0 left-1/2"}`} />
            <span aria-hidden className="h-4 w-px bg-line-strong" />
            <span className="border border-line-strong bg-paper px-2 py-0.5 text-[13px]">
              {words[i]}
              {st ? (
                <span className="ml-2 font-mono text-[12px] text-muted tabular-nums">
                  {fmtNum(st[path])}
                  {p.goal && st[path] ? `, ${pct(st[`${path}_converted`], st[path])} reached the goal` : ""}
                </span>
              ) : null}
            </span>
            <Steps p={p} steps={step[path]} parent={step.id} path={path} />
            <span aria-hidden className="w-px flex-1 bg-line-strong" />
          </div>
        ))}
      </div>
    </>
  );
}

function StepCard({ p, step: s, first, last }: { p: Shared; step: Step; first: boolean; last: boolean }) {
  const st = p.stats?.steps[s.id];
  const note = st ? counts(s, st, p.goal) : undefined;
  return (
    <div
      draggable={!p.busy}
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", s.id);
        p.setDrag(s.id);
      }}
      onDragEnd={() => p.setDrag(null)}
      className={`transition-opacity duration-[var(--duration-instant)] ${p.drag && find(p.body.steps, p.drag)?.step.id === s.id ? "opacity-40" : ""}`}
    >
      <Card
        icon={STEP_ICON[s.kind]}
        name={STEP_NAME[s.kind]}
        words={stepWords(s, p.names, p.emails)}
        gap={p.gaps[s.id]}
        on={p.open === s.id}
        onOpen={() => p.onOpen(s.id)}
        note={note}
        menu={
          <MenuButton label={`More for ${STEP_NAME[s.kind]}`} disabled={p.busy}>
            <MenuItem icon={<ArrowUp />} disabled={first} onClick={() => p.onNudge(s.id, -1)}>
              Move up
            </MenuItem>
            <MenuItem icon={<ArrowDown />} disabled={last} onClick={() => p.onNudge(s.id, 1)}>
              Move down
            </MenuItem>
            <MenuItem icon={<Copy />} onClick={() => p.onCopy(s.id)}>
              Duplicate
            </MenuItem>
            <MenuItem icon={<Trash2 />} danger onClick={() => p.onRemove(s.id)}>
              Delete
            </MenuItem>
          </MenuButton>
        }
      />
    </div>
  );
}

function counts(s: Step, st: StepStats, goal: boolean): string {
  const here = st.here ? `${fmtNum(st.here)} here now` : "";
  if (s.kind !== "email") return [`${fmtNum(st.reached)} reached it`, here].filter(Boolean).join(", ");
  return [`${fmtNum(st.sent)} sent`, st.delivered ? `${pct(st.opened, st.delivered)} opened` : "", st.delivered ? `${pct(st.clicked, st.delivered)} clicked` : "", goal && st.sent ? `${fmtNum(st.converted)} reached the goal` : ""].filter(Boolean).join(", ");
}

function Card({ icon, name, words, gap, note, on, onOpen, menu }: { icon: React.ReactNode; name: string; words: string; gap?: string; note?: string; on: boolean; onOpen: () => void; menu?: React.ReactNode }) {
  return (
    <div className={`relative ${CARD_W} bg-panel ${on ? "dash-l shadow-picked" : "shadow-outline"}`}>
      <button type="button" aria-pressed={on} onClick={onOpen} className="grid w-full grid-cols-[26px_1fr] gap-x-3 p-3 pr-11 text-left text-[14px] transition-colors hover:bg-hover">
        <span className="row-span-2 flex size-[26px] items-center justify-center rounded-[3px] bg-paper text-muted shadow-chip [&_svg]:size-[15px]">{icon}</span>
        <span className="text-[13px] text-muted">{name}</span>
        <span className="line-clamp-3 wrap-anywhere">{words}</span>
        {gap ? <span className="col-start-2 mt-1 text-[13px] wrap-anywhere text-warning">{gap}</span> : null}
        {note ? <span className="col-start-2 mt-1 font-mono text-[12px] text-muted tabular-nums">{note}</span> : null}
      </button>
      {menu ? <span className="absolute top-2 right-2">{menu}</span> : null}
    </div>
  );
}
