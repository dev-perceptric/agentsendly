import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { errorText, must } from "@/mail/components/app/ui";
import type { Body } from "@/mail/lib/automations/steps";
import { keepSaving } from "@/mail/lib/emails/leaving";
import type { Automation } from "./shared";

const WAIT_MS = 500;
const UNDO_MAX = 50;
const STALE = "Someone else changed this automation, so your last change wasn't kept. This is the newest version.";

type View = { body: Body; past: Body[]; saving: boolean; error: string };

/** What's on the screen, and what the database has of it. One save at a time, each on top of the one before. */
class Draft {
  private saved: Body;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private going: Promise<boolean> | null = null;
  private view: View;
  rev: number;
  /** Set while a screen shows it: draws a change, and reads the newest version from the database. */
  draw: (v: View) => void = () => {};
  reread: () => void = () => {};

  constructor(
    a: Automation,
    private save: (body: Body, rev: number) => Promise<number>,
  ) {
    this.saved = a.draft;
    this.rev = a.draft_rev;
    this.view = { body: a.draft, past: [], saving: false, error: "" };
  }
  get now() {
    return this.view;
  }
  private set(v: Partial<View>) {
    this.view = { ...this.view, ...v };
    this.draw(this.view);
  }
  private put(body: Body, past: Body[]) {
    this.set({ body, past, saving: true });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), WAIT_MS);
  }
  change = (body: Body) => {
    if (body !== this.view.body) this.put(body, [...this.view.past, this.view.body].slice(-UNDO_MAX));
  };
  undo = () => {
    const last = this.view.past.at(-1);
    if (last) this.put(last, this.view.past.slice(0, -1));
  };
  /** Saves everything that isn't yet. True when all of it is in. */
  flush = async (): Promise<boolean> => {
    clearTimeout(this.timer);
    for (;;) {
      if (this.going) await this.going;
      if (this.view.body === this.saved) return true;
      this.going ??= this.send(this.view.body);
      const ok = await this.going;
      this.going = null;
      if (!ok) return false;
    }
  };
  private async send(body: Body): Promise<boolean> {
    try {
      this.rev = await this.save(body, this.rev);
      this.saved = body;
      this.set({ saving: this.view.body !== body, error: "" });
      return true;
    } catch (e) {
      const text = errorText(e);
      const stale = /changed elsewhere/i.test(text);
      this.set({ saving: false, error: stale ? STALE : text, ...(stale ? { body: this.saved, past: [] } : {}) });
      if (stale) this.reread();
      return false;
    }
  }
  /** A newer copy from the database replaces this one, unless something here isn't saved yet. */
  take(a: Automation) {
    if (a.draft_rev <= this.rev || this.view.body !== this.saved) return;
    this.saved = a.draft;
    this.rev = a.draft_rev;
    this.set({ body: a.draft, past: [] });
  }
}

/**
 * The steps as they're being changed, saved half a second after the last change. Each save names the revision it was
 * made on, so a change by someone else is never written over: it says so, and `reread` brings theirs.
 */
export function useDraft(sb: SupabaseClient, ws: string, a: Automation, reread: () => void) {
  const [draft] = useState(() => new Draft(a, async (p_draft, p_rev) => must(await sb.rpc("automation_save", { p_ws: ws, p_id: a.id, p_draft, p_rev })) as number));
  const [view, setView] = useState(draft.now);
  useEffect(() => {
    Object.assign(draft, { draw: setView, reread });
  }, [draft, reread]);
  useEffect(() => draft.take(a), [draft, a]);
  // What's still waiting goes as the screen closes, and the next one waits for it.
  useEffect(() => () => keepSaving(draft.flush()), [draft]);
  return { ...view, change: draft.change, undo: view.past.length ? draft.undo : undefined, flush: draft.flush, rev: () => draft.rev };
}
