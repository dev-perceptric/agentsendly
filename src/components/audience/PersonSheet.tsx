"use client";

import { useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Plus, X } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { errorText, invalidate, must, useQuery } from "@/mail/components/app/ui";
import { fieldKey, SOURCE_WORDS } from "@/mail/lib/contacts/columns";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { Sheet } from "../Overlay";
import { MultiSelect } from "../Select";
import { Badge, Button, ErrorNote, Field, IconButton, Input, Loading } from "../ui";
import { audienceChanged, BLOCKED, fullName, type Overview, type Person } from "./shared";

// One person: what's known about them, the lists they're on, and the emails they got. With no id, a new one.

type Sent = { id: string; name: string; status: string; skip_reason: string | null; at: string; opened_at: string | null; clicked_at: string | null };
type Activity = { contact: Person; blocked: string | null; lists: { id: string; name: string }[]; emails: Sent[] };
type Form = { email: string; first_name: string; last_name: string; company: string; title: string; fields: { key: string; value: string }[]; lists: string[] };
const PARTS = [["first_name", "First name"], ["last_name", "Last name"], ["company", "Company"], ["title", "Job title"]] as const;

const formOf = (c: Person | null, lists: string[], known: string[]): Form => ({
  email: c?.email ?? "",
  first_name: c?.first_name ?? "",
  last_name: c?.last_name ?? "",
  company: c?.company ?? "",
  title: c?.title ?? "",
  fields: [...new Set([...known.slice(0, 20), ...Object.keys(c?.fields ?? {})])].map((key) => ({ key, value: c?.fields[key] ?? "" })),
  lists,
});

export function PersonSheet({ sb, ws, audience, id, list, onOpen, onClose }: { sb: SupabaseClient; ws: string; audience: Overview; id: string | null; /** Opens one of their emails in Logs. */ onOpen?: (send: string) => void; /** The list it was opened from, for a new person. */ list?: string; onClose: () => void }) {
  const got = useQuery(id ? `person:${ws}:${id}` : null, async () => must(await sb.rpc("contact_activity", { p_ws: ws, p_id: id })) as Activity);
  const who = got.data?.contact;
  return (
    <Sheet open over wide label={who ? fullName(who) || who.email : "Add a person"} title={id ? (who ? fullName(who) || who.email : "Person") : "Add a person"} onClose={onClose}>
      {id && !got.data ? got.error ? <ErrorNote message={got.error} className="m-5" /> : <Loading /> : <Body key={who?.id ?? "new"} sb={sb} ws={ws} audience={audience} data={got.data} start={formOf(who ?? null, got.data ? got.data.lists.map((l) => l.id) : list ? [list] : [], audience.fields)} onOpen={onOpen} onClose={onClose} />}
    </Sheet>
  );
}

function Body({ sb, ws, audience, data, start, onOpen, onClose }: { onOpen?: (send: string) => void; sb: SupabaseClient; ws: string; audience: Overview; data: Activity | null; start: Form; onClose: () => void }) {
  const [form, setForm] = useState(start);
  const [first] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (p: Partial<Form>) => setForm((f) => ({ ...f, ...p }));
  const id = data?.contact.id ?? null;
  const topics = useQuery(data ? `person:${ws}:${id}:topics` : null, async () =>
    ((must(await sb.from("topic_optouts").select("topics(name)").eq("workspace_id", ws).eq("email_clean", data!.contact.email)) ?? []) as unknown as { topics: { name: string } | null }[]).flatMap((t) => t.topics?.name ?? []).sort(),
  );
  const off = data?.blocked ? (BLOCKED[data.blocked] ?? BLOCKED.manual!) : null;

  const save = async () => {
    setError("");
    setBusy(true);
    try {
      const { lists, fields, ...rest } = form;
      const saved = must(await sb.rpc("contact_save", { p_ws: ws, p_id: id, p_values: { ...rest, fields: Object.fromEntries(fields.filter((f) => f.key.trim()).map((f) => [first.fields.some((x) => x.key === f.key) ? f.key : fieldKey(f.key), f.value])), lists } })) as string;
      for (const l of first.lists) if (id && !lists.includes(l)) must(await sb.rpc("list_members_set", { p_ws: ws, p_list: l, p_contacts: [saved], p_on: false }));
      audienceChanged();
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!(await askConfirm(`Delete ${form.email}?`, { body: "They leave every list and segment. If they unsubscribed, that is kept.", ok: "Delete", danger: true }))) return;
    try {
      must(await sb.rpc("contacts_delete", { p_ws: ws, p_ids: [id] }));
      audienceChanged();
      onClose();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const openSend = async (send: string) => {
    if (JSON.stringify(form) === JSON.stringify(first) || (await askConfirm("Leave without saving?", { body: "Your changes to this person aren't saved yet.", ok: "Leave" }))) onOpen?.(send);
  };
  const unblock = async () => {
    if (!(await askConfirm(`Unblock ${form.email}?`, { body: "This address can get emails again.", ok: "Unblock" }))) return;
    try {
      must(await sb.rpc("suppressions_remove", { p_ws: ws, p_email: data!.contact.email }));
      audienceChanged();
      invalidate(`person:${ws}:${id}`);
    } catch (e) {
      setError(errorText(e));
    }
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5">
        {data ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
            <Badge tone={off?.tone ?? "green"}>{off?.label ?? "Subscribed"}</Badge>
            <span>
              {SOURCE_WORDS[data.contact.source] ?? data.contact.source}, {fmtDate(data.contact.created_at, { year: true })}
            </span>
            {off && data.blocked !== "unsubscribed" ? (
              <Button size="sm" variant="plain" className="ml-auto" onClick={() => void unblock()}>
                Unblock
              </Button>
            ) : null}
          </div>
        ) : null}
        {topics.data?.length ? <p className="text-[13px] text-muted">Turned off {topics.data.join(", ")}</p> : null}
        <Field label="Email">
          <Input autoFocus={!id} type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} autoCapitalize="none" spellCheck={false} aria-label="Email" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {PARTS.map(([k, label]) => (
            <Field key={k} label={label}>
              <Input value={form[k]} onChange={(e) => set({ [k]: e.target.value })} aria-label={label} />
            </Field>
          ))}
        </div>
        {audience.lists.length ? (
          <Field label="Lists">
            <MultiSelect values={form.lists} options={audience.lists.map((l) => ({ value: l.id, label: l.name }))} onChange={(lists) => set({ lists })} noun={["list", "lists"]} ariaLabel="Lists" placeholder="No lists" />
          </Field>
        ) : null}
        <Field label="Your own fields">
          <div className="flex flex-col gap-2">
            {form.fields.map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                {first.fields.some((x) => x.key === f.key) && i < first.fields.length ? (
                  <span className="w-40 shrink-0 truncate font-mono text-[13px] text-muted" title={f.key}>
                    {f.key}
                  </span>
                ) : (
                  <Input value={f.key} onChange={(e) => set({ fields: form.fields.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)) })} placeholder="plan" aria-label="Field name" className="w-40! shrink-0 font-mono" />
                )}
                <Input value={f.value} maxLength={500} onChange={(e) => set({ fields: form.fields.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })} aria-label={f.key ? `Value of ${f.key}` : "Value"} />
                {i >= first.fields.length ? (
                  <IconButton label="Remove field" onClick={() => set({ fields: form.fields.filter((_, j) => j !== i) })}>
                    <X />
                  </IconButton>
                ) : null}
              </div>
            ))}
            <span>
              <Button size="sm" variant="ghost" onClick={() => set({ fields: [...form.fields, { key: "", value: "" }] })}>
                <Plus />
                Add a field
              </Button>
            </span>
          </div>
        </Field>
        {data?.emails.length ? (
          <Field label="Emails sent to them">
            <ul className="divide-y divide-line border-y border-line">
              {data.emails.map((m) => (
                <li key={m.id}>
                  <button type="button" disabled={!onOpen} onClick={() => void openSend(m.id)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-left text-[14px] transition-colors enabled:hover:bg-hover">
                  <span className="min-w-0 flex-1 truncate">{m.name}</span>
                  <Badge tone={m.status === "bounced" || m.status === "complained" || m.status === "failed" || m.status === "rejected" ? "red" : m.clicked_at || m.opened_at ? "green" : "gray"}>
                    {m.clicked_at ? "Clicked" : m.opened_at ? "Opened" : STATUS[m.status] ?? m.status}
                  </Badge>
                  <span className="font-mono text-[12px] text-faint tabular-nums">{fmtDateTime(m.at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Field>
        ) : null}
        <ErrorNote message={error} />
      </div>
      <div className="flex items-center gap-2 border-t border-line px-5 py-3">
        {id ? (
          <Button variant="danger" onClick={() => void remove()}>
            Delete
          </Button>
        ) : null}
        <Button variant="plain" className="ml-auto" onClick={onClose}>
          Cancel
        </Button>
        <Button disabled={busy || !form.email.trim()} onClick={() => void save()}>
          {id ? "Save" : "Add person"}
        </Button>
      </div>
    </>
  );
}
const STATUS: Record<string, string> = { queued: "Queued", sending: "Sending", sent: "Sent", delivered: "Delivered", bounced: "Bounced", complained: "Marked as spam", failed: "Failed", rejected: "Failed", skipped: "Not sent" };
