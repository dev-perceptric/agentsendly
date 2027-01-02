"use client";

import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { errorText, must } from "@/mail/components/app/ui";
import { MenuButton, MenuItem } from "../Menu";
import { Sheet } from "../Overlay";
import { Button, ErrorNote, Field, Input, Loading } from "../ui";
import { audienceChanged, useTopics, type Topic } from "./shared";

// Topics: what campaigns and automations are about. People see these names on the page behind the unsubscribe link,
// where they can turn one off and keep the rest.

type Form = { id: string | null; name: string; description: string };

export function TopicsSheet({ sb, ws, onClose }: { sb: SupabaseClient; ws: string; onClose: () => void }) {
  const topics = useTopics(sb, ws);
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const all = topics.data;
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      audienceChanged();
      setForm(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const save = () => void run(async () => must(await sb.rpc("topic_save", { p_ws: ws, p_id: form!.id, p_name: form!.name, p_description: form!.description })));
  const remove = async (t: Topic) => {
    const lost = t.off ? ` It also forgets the ${t.off === 1 ? "person" : `${t.off.toLocaleString("en-US")} people`} who turned it off.` : "";
    if (await askConfirm(`Delete ${t.name}?`, { body: `It leaves the page where people pick what they get.${lost}`, ok: "Delete", danger: true })) await run(async () => must(await sb.rpc("topic_delete", { p_ws: ws, p_id: t.id })));
  };
  return (
    <Sheet open over label="Topics" title="Topics" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
        <ErrorNote message={error || topics.error} />
        {form ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Field label="Name">
              <Input autoFocus value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product news" aria-label="Name" />
            </Field>
            <Field label="What people can expect">
              <Input value={form.description} maxLength={200} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="New features, about once a month" aria-label="What people can expect" />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={busy || !form.name.trim()}>
                Save
              </Button>
              <Button type="button" variant="plain" onClick={() => setForm(null)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : !all ? (
          topics.error ? null : <Loading />
        ) : (
          <>
            <p className="text-[14px] text-muted">Pick one for a campaign or an automation. People can turn off a topic and still get the others.</p>
            {all.length ? (
              <ul className="divide-y divide-line border-y border-line">
                {all.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium wrap-anywhere text-ink">{t.name}</span>
                      {t.description ? <span className="block text-[13px] wrap-anywhere text-muted">{t.description}</span> : null}
                    </span>
                    {t.off ? <span className="shrink-0 font-mono text-[12px] text-faint tabular-nums">{t.off.toLocaleString("en-US")} off</span> : null}
                    <MenuButton label={`More for ${t.name}`} disabled={busy}>
                      <MenuItem icon={<Pencil />} onClick={() => setForm({ id: t.id, name: t.name, description: t.description })}>
                        Edit
                      </MenuItem>
                      <MenuItem icon={<Trash2 />} danger onClick={() => void remove(t)}>
                        Delete
                      </MenuItem>
                    </MenuButton>
                  </li>
                ))}
              </ul>
            ) : null}
            <span>
              <Button onClick={() => setForm({ id: null, name: "", description: "" })}>
                <Plus />
                New topic
              </Button>
            </span>
          </>
        )}
      </div>
    </Sheet>
  );
}
