"use client";

import { useState } from "react";
import { toast } from "@/mail/components/app/Toaster";
import { errorText, must, postJson, useQuery, type ViewProps } from "@/mail/components/app/ui";
import { abLine } from "@/mail/lib/campaigns/ab";
import { people, sendLines, type Preview, type Setup } from "@/mail/lib/campaigns/ready";
import { fmtDateTime } from "@/lib/format";
import { Modal } from "../Overlay";
import { MultiSelect } from "../Select";
import { Button, ErrorNote, Field, Input } from "../ui";
import { campaignsChanged, type Campaign } from "./shared";

type Props = Pick<ViewProps, "sb" | "session" | "ws"> & { c: Campaign; onClose: () => void };
const two = (x: number) => String(x).padStart(2, "0");
const dayOf = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const DAY = 86_400_000;

/** The last look before it goes, now or at a time: who, what it uses, and one button. */
export function SendDialog({ session, ws, c, setup, preview, later, onClose }: Props & { setup: Setup; preview: Preview; later: boolean }) {
  const [now] = useState(() => Date.now());
  const [day, setDay] = useState(dayOf(new Date(now + DAY)));
  const [time, setTime] = useState("09:00");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // In the time zone of whoever schedules it.
  const at = later ? new Date(`${day}T${time}`) : null;
  const bad = !!at && Number.isNaN(at.getTime());
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");
  const send = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await postJson<{ status: string; people: number }>(session, "/api/campaigns", { workspaceId: ws.id, id: c.id, action: "send", rev: c.draft_rev, revB: c.b?.draft_rev, ...(at ? { at: at.toISOString() } : {}) });
      campaignsChanged();
      toast(r.status === "scheduled" ? `Scheduled for ${fmtDateTime(at)}` : `Sending to ${people(r.people)}`);
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
      campaignsChanged();
    }
  };
  return (
    <Modal
      title={later ? `Schedule ${c.name}` : `Send ${c.name}?`}
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy || bad} onClick={() => void send()}>
            {busy ? "Checking…" : later ? "Schedule" : `Send to ${people(preview.people)}`}
          </Button>
        </>
      }
    >
      {later ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Day">
              <Input type="date" value={day} min={dayOf(new Date(now))} max={dayOf(new Date(now + 30 * DAY))} onChange={(e) => setDay(e.target.value)} aria-label="Day" />
            </Field>
            <Field label="Time">
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time" />
            </Field>
          </div>
          <p className="text-[13px] text-muted">{zone} time. That&apos;s {people(preview.people)} right now. It goes to whoever is in the audience when it leaves.</p>
        </>
      ) : null}
      <ul className="flex flex-col gap-2 text-[14px]">
        {sendLines(preview, setup).map((l) => (
          <li key={l}>{l}</li>
        ))}
        {c.ab && c.b ? <li>{abLine(c.ab, preview.people)}</li> : null}
        {later ? null : <li>Once an email has gone out, it can&apos;t be taken back.</li>}
      </ul>
      <ErrorNote message={error} />
    </Modal>
  );
}

/** A test to people in the workspace. */
export function TestDialog({ sb, session, ws, c, title = "Send a test", onClose }: Omit<Props, "c"> & { c: Pick<Campaign, "id">; title?: string }) {
  const team = useQuery(`campaign_team:${ws.id}`, async () => must(await sb.rpc("workspace_people", { p_ws: ws.id })) as { id: string; email: string }[]);
  const me = session.user?.email?.toLowerCase() ?? "";
  const [to, setTo] = useState([me]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await postJson(session, "/api/campaigns", { workspaceId: ws.id, id: c.id, action: "test", to });
      toast(`Test sent to ${to.length === 1 ? to[0] : people(to.length)}`);
      onClose();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy || !to.length || to.length > 5} onClick={() => void send()}>
            Send test
          </Button>
        </>
      }
    >
      <Field label="To people in your workspace">
        <MultiSelect values={to} options={(team.data ?? [{ id: me, email: me }]).map((x) => ({ value: x.email.toLowerCase(), label: x.email }))} onChange={setTo} noun={["person", "people"]} ariaLabel="To" allowAll={false} />
      </Field>
      <ErrorNote message={error || team.error} />
    </Modal>
  );
}
