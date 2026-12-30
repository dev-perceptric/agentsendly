"use client";

import { useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { FileSpreadsheet, Upload } from "lucide-react";
import { errorText, must } from "@/mail/components/app/ui";
import { contactOf, guessTargets, headless, ownField, pasted, SOURCES, TARGETS, type ContactIn, type Source, type Target } from "@/mail/lib/contacts/columns";
import { csvRows, fileBytes } from "@/mail/lib/contacts/csv";
import { fmtNum } from "@/lib/format";
import { Sheet } from "../Overlay";
import { Select } from "../Select";
import { Button, Checkbox, ErrorNote, Field, Input, Meter, TextArea } from "../ui";
import { audienceChanged, type Overview } from "./shared";

// Import people from a CSV or pasted text: the file, what each column is, where they came from, and a list to put them
// on. The file is read here in the browser and sent on in pieces, so its size doesn't matter; sending one again is
// safe, because an address that's already there is updated.

const BATCH = 1000;
const SAMPLE = 5;
type Sample = { header: string[]; rows: string[][]; headless: boolean };
type Done = { added: number; updated: number; invalid: number; unsubscribed: number };
const NEW = "+new";

async function sampleOf(file: File): Promise<Sample> {
  const rows: string[][] = [];
  for await (const r of csvRows(fileBytes(file))) {
    rows.push(r);
    if (rows.length > SAMPLE) break;
  }
  const first = rows[0] ?? [];
  const bare = headless(first);
  return { header: bare ? first.map(() => "") : first, rows: bare ? rows.slice(0, SAMPLE) : rows.slice(1), headless: bare };
}

export function ImportSheet({ sb, ws, audience, list, onDone, onClose }: { sb: SupabaseClient; ws: string; audience: Overview; /** The list it was opened from. */ list?: string; onDone: (list?: string) => void; onClose: () => void }) {
  const pick = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sample, setSample] = useState<Sample | null>(null);
  const [targets, setTargets] = useState<Target[]>([]);
  const [text, setText] = useState("");
  const [over, setOver] = useState(false);
  const [source, setSource] = useState<Source | "">("");
  const [to, setTo] = useState(list ?? "");
  const [name, setName] = useState("");
  const [allLeft, setAllLeft] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [error, setError] = useState("");
  const stop = useRef(false);

  const open = async (f: File | undefined) => {
    if (!f) return;
    setError("");
    if (/\.(xlsx?|numbers|ods)$/i.test(f.name)) return setError("Save the spreadsheet as a CSV first, then choose that file.");
    try {
      const s = await sampleOf(f);
      if (!s.rows.length) return setError("This file has no people in it.");
      setFile(f);
      setSample(s);
      setTargets(guessTargets(s.header, s.rows));
      setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80));
    } catch {
      setError("This file couldn't be read. Save it as a CSV and try again.");
    }
  };

  const typed = pasted(text);
  const has = !!file || typed.length > 0;
  const gap = file && !targets.includes("email") ? "Choose which column has the email address." : !source && !allLeft ? "Choose where these people came from." : source === "bought" && !allLeft ? null : to === NEW && !name.trim() ? "Name the list." : null;
  const bought = source === "bought" && !allLeft;

  const start = async () => {
    setError("");
    if (gap) return setError(gap);
    stop.current = false;
    const sum: Done = { added: 0, updated: 0, invalid: 0, unsubscribed: 0 };
    setAt(0);
    try {
      const listId = to === NEW ? (audience.lists.find((l) => l.name.toLowerCase() === name.trim().toLowerCase())?.id ?? (must(await sb.rpc("list_save", { p_ws: ws, p_id: null, p_name: name.trim() })) as string)) : to || null;
      if (to === NEW) setTo(listId!);
      const send = async (rows: ContactIn[]) => {
        const r = must(await sb.rpc("contacts_import", { p_ws: ws, p_source: source || "crm", p_list: listId, p_rows: allLeft ? rows.map((c) => ({ ...c, unsubscribed: true })) : rows })) as Done;
        for (const k of Object.keys(sum) as (keyof Done)[]) sum[k] += r[k];
      };
      if (file) {
        let batch: ContactIn[] = [];
        let first = !sample!.headless;
        for await (const row of csvRows(fileBytes(file, (n) => setAt(n / Math.max(1, file.size))))) {
          if (stop.current) return;
          if (first) {
            first = false;
            continue;
          }
          batch.push(contactOf(row, targets));
          if (batch.length === BATCH) {
            await send(batch);
            batch = [];
          }
        }
        if (batch.length) await send(batch);
      } else for (let i = 0; i < typed.length && !stop.current; i += BATCH) await send(typed.slice(i, i + BATCH));
      setTo(listId ?? "");
      setDone(sum);
    } catch (e) {
      const so = sum.added + sum.updated;
      setError(`${errorText(e)}${so ? ` ${fmtNum(so)} people are in. Import the file again to add the rest; nobody is added twice.` : ""}`);
    } finally {
      setAt(null);
      audienceChanged();
    }
  };
  const close = () => {
    stop.current = true;
    onClose();
  };

  const options = (i: number): { value: Target; label: string }[] => {
    const own = targets[i]!.startsWith("f.") ? targets[i]! : ownField(sample!.header[i]!, i, targets);
    return [...TARGETS, { value: own, label: `Own field: ${own.slice(2)}` }];
  };

  return (
    <Sheet open over wide label="Import people" title="Import people" onClose={close}>
      {done ? (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
            <dl className="divide-y divide-line border-y border-line">
              {(
                [
                  ["Added", done.added],
                  ["Already here, updated", done.updated],
                  ["Unsubscribed", done.unsubscribed],
                  ["Skipped, no valid email address", done.invalid],
                ] as const
              ).map(([label, n], i) =>
                n || i === 0 ? (
                  <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-[14px] text-muted">{label}</dt>
                    <dd className="font-title text-[27px] leading-none tabular-nums">{fmtNum(n)}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            <Button onClick={() => onDone(to || undefined)}>Done</Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-5">
            {file && sample ? (
              <>
                <div className="flex items-center gap-3 rounded-md px-3 py-2.5 shadow-outline">
                  <FileSpreadsheet size={16} className="shrink-0 text-muted" />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{file.name}</span>
                  <Button size="sm" variant="plain" disabled={at !== null} onClick={() => setFile(null)}>
                    Choose another
                  </Button>
                </div>
                <div className="-mx-1 shrink-0 overflow-x-auto px-1">
                  <table className="w-full min-w-[460px] border-collapse">
                    <thead>
                      <tr className="border-b border-line">
                        <th className="h-9 pr-3 text-left text-[13px] font-medium text-muted">Column in the file</th>
                        <th className="h-9 w-[250px] text-left text-[13px] font-medium text-muted">Goes in</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sample.header.map((h, i) => (
                        <tr key={i} className="border-b border-line">
                          <td className="max-w-0 py-2 pr-3">
                            <span className="block truncate text-[14px]">{h || `Column ${i + 1}`}</span>
                            <span className="block truncate font-mono text-[12px] text-faint">{sample.rows.map((r) => r[i]?.trim()).filter(Boolean).slice(0, 3).join(", ")}</span>
                          </td>
                          <td className="py-2">
                            <Select
                              value={targets[i]!}
                              options={options(i)}
                              ariaLabel={`What ${h || `column ${i + 1}`} is`}
                              // One column is the email address: picking it here frees the column that had it.
                              onChange={(t) => setTargets((all) => all.map((x, j) => (j === i ? t : t !== "skip" && t !== "left" && x === t ? "skip" : x)))}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => pick.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    void open(e.dataTransfer.files[0]);
                  }}
                  className={`flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-9 text-center transition-colors ${over ? "border-signal bg-signal-soft" : "border-line-strong hover:border-ink/40 hover:bg-hover"}`}
                >
                  <Upload size={18} className="text-muted" />
                  <span className="text-[14px] font-medium">Choose a CSV, or drop it here</span>
                </button>
                <input ref={pick} type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" className="hidden" onChange={(e) => {
                  void open(e.target.files?.[0]);
                  e.target.value = "";
                }} />
                <Field label="Or paste addresses, one on each line" aside={typed.length ? <span className="font-mono text-[12px] text-faint">{fmtNum(typed.length)}</span> : undefined}>
                  <TextArea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={"ana@example.com\nBen Ode <ben@example.com>"} aria-label="Addresses" spellCheck={false} />
                </Field>
              </>
            )}
            {has ? (
              <>
                {!allLeft ? (
                  <Field label="Where did these people come from?">
                    <Select value={source} options={SOURCES as unknown as { value: Source | ""; label: string }[]} onChange={setSource} placeholder="Choose one" ariaLabel="Where did these people come from?" />
                  </Field>
                ) : null}
                {bought ? <ErrorNote message="These people didn't ask to hear from you, so they can't be imported. Emails to bought lists get marked as spam, and then your receipts and sign-in codes land in spam too." /> : null}
                <Field label="Put them on a list">
                  <div className="flex flex-col gap-2">
                    <Select
                      value={to}
                      options={[{ value: "", label: "No list" }, ...audience.lists.map((l) => ({ value: l.id, label: l.name })), { value: NEW, label: "New list" }]}
                      onChange={setTo}
                      ariaLabel="Put them on a list"
                    />
                    {to === NEW ? <Input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="List name" aria-label="List name" /> : null}
                  </div>
                </Field>
                <label className="flex cursor-pointer items-center gap-2.5 text-[14px]">
                  <Checkbox checked={allLeft} onChange={setAllLeft} />
                  Everyone here has unsubscribed
                </label>
              </>
            ) : null}
            <ErrorNote message={error} />
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3">
            {at !== null ? <Meter value={at} label="Imported so far" className="mr-auto w-40" /> : null}
            <Button variant="plain" onClick={close}>
              {at !== null ? "Stop" : "Cancel"}
            </Button>
            <Button disabled={!has || bought || at !== null} onClick={() => void start()}>
              {at !== null ? "Importing" : allLeft ? "Import as unsubscribed" : "Import people"}
            </Button>
          </div>
        </>
      )}
    </Sheet>
  );
}
