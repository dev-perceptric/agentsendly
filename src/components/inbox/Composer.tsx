"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { errorText, must, postJson, type ViewProps } from "@/mail/components/app/ui";
import { MenuItem, SplitButton } from "../Menu";
import { bareArea, boxClass, Button, ErrorNote, Segmented } from "../ui";

type Mode = "answer" | "note";
/** `key` stays the same until the answer is in, so pressing Send again after a lost connection sends nothing twice. */
type Draft = { text: string; mode: Mode; key: string };
// What someone was writing stays while they look at another conversation.
const drafts = new Map<string, Draft>();
const fresh = (mode: Mode = "answer"): Draft => ({ text: "", mode, key: crypto.randomUUID() });
const ANSWER_MAX = 50_000;
const NOTE_MAX = 10_000;

export function Composer({ sb, session, ws, id, to, from, stop, onDone }: Pick<ViewProps, "sb" | "session" | "ws"> & { id: string; to: string; from: string; /** Why an answer can't go. */ stop: string | null; onDone: (left: boolean) => void }) {
  const [draft, setDraft] = useState<Draft>(() => drafts.get(id) ?? fresh());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const note = draft.mode === "note";
  const put = (d: Draft) => (drafts.set(id, d), setDraft(d));
  const go = async (done: boolean) => {
    if (busy || !draft.text.trim() || (!note && stop)) return;
    setError("");
    setBusy(true);
    try {
      if (note) must(await sb.rpc("inbox_note", { p_ws: ws.id, p_id: id, p_text: draft.text }));
      else await postJson(session, "/api/inbox/answer", { workspaceId: ws.id, id, to, text: draft.text, key: draft.key, done });
      drafts.delete(id);
      setDraft(fresh());
      onDone(done);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      className="flex shrink-0 flex-col gap-2 border-t border-line px-4 py-3 md:px-6"
      onSubmit={(e) => {
        e.preventDefault();
        void go(false);
      }}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
        <Segmented
          size="sm"
          label="Write"
          value={draft.mode}
          onChange={(mode) => put({ ...draft, mode })}
          options={[
            { value: "answer", label: "Answer" },
            { value: "note", label: "Note" },
          ]}
        />
        <p className="min-w-0 truncate text-[13px] text-muted">{note ? "Only your team sees it" : `To ${to}, from ${from}`}</p>
      </div>
      {error || (!note && stop) ? <ErrorNote message={error || stop!} /> : null}
      <div className={boxClass}>
        <textarea
          rows={4}
          value={draft.text}
          maxLength={note ? NOTE_MAX : ANSWER_MAX}
          disabled={busy || (!note && !!stop)}
          onChange={(e) => put({ ...draft, text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void go(false);
            }
          }}
          aria-label={note ? "Note" : "Answer"}
          placeholder={note ? "Write a note" : "Write your answer"}
          className={bareArea}
        />
      </div>
      <div className="flex justify-end">
        {note ? (
          <Button type="submit" disabled={busy || !draft.text.trim()}>
            Add note
          </Button>
        ) : (
          <SplitButton
            disabled={busy || !draft.text.trim() || !!stop}
            menuDisabled={busy || !draft.text.trim() || !!stop}
            onClick={() => void go(false)}
            menuLabel="More ways to send"
            menu={
              <MenuItem icon={<Check />} onClick={() => void go(true)}>
                Send and mark done
              </MenuItem>
            }
          >
            Send
          </SplitButton>
        )}
      </div>
    </form>
  );
}
