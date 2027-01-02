"use client";

import { useState } from "react";
import { CalendarClock, CircleStop, Copy, FlaskConical, Pause, Play, Undo2 } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { Mail, useKits } from "@/mail/components/app/emails/tx/shared";
import { errorText, must, usePoll, type ViewProps } from "@/mail/components/app/ui";
import { abWords } from "@/mail/lib/campaigns/ab";
import { goalWords } from "@/mail/lib/campaigns/goal";
import { audienceWords, campaignParts, campaignState, people, type PartKey } from "@/mail/lib/campaigns/ready";
import { readEmailDoc } from "@/mail/lib/design/email/doc";
import { fillData } from "@/mail/lib/emails/merge";
import { fmtDateTime } from "@/lib/format";
import { useAudience, useTopics } from "../audience/shared";
import { MenuButton, MenuItem, SplitButton } from "../Menu";
import { Badge, Button, Empty, ErrorNote, Loading, Page, Segmented, TabNav } from "../ui";
import { Parts } from "./Parts";
import { PausedNote } from "./PausedNote";
import { Numbers, Recipients, Versions } from "./Results";
import { SendDialog, TestDialog } from "./SendDialogs";
import { campaignsChanged, useCampaign, usePreview, useSetup, type Campaign } from "./shared";

// One campaign. A draft shows its settings, which are the checklist, beside the email; once it's sending, its results.

type Tab = "results" | "people" | "email";
type Ask = "send" | "later" | "test" | "testB" | null;

export function CampaignPage({ sb, session, ws, role, navigate, id }: ViewProps) {
  const campaign = useCampaign(sb, ws.id, id);
  const setup = useSetup(sb, ws.id);
  const audience = useAudience(sb, ws.id);
  const topics = useTopics(sb, ws.id);
  const kits = useKits(sb, ws);
  const c = campaign.data;
  const preview = usePreview(sb, ws.id, c?.status === "draft" || c?.status === "scheduled" ? c.audience : undefined);
  const [open, setOpen] = useState<PartKey | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [tab, setTab] = useState<Tab>("results");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const live = !!c && (c.status === "sending" || c.status === "scheduled") && !c.paused;
  usePoll(campaign.reload, live, { every: c?.status === "scheduled" ? 30_000 : 3000, backoff: 1.15, max: 30_000 });

  const back = { label: "Campaigns", onClick: () => navigate("campaigns") };
  const problem = campaign.error || setup.error || audience.error;
  if (campaign.gone)
    return (
      <Page title="Not found" back={back}>
        <Empty title="This campaign was deleted" figure="loupe" action={<Button onClick={() => navigate("campaigns")}>Open Campaigns</Button>} />
      </Page>
    );
  if (!c || !setup.data || !audience.data) return problem ? <div className="p-6"><ErrorNote message={problem} /></div> : <Loading />;
  const [s, a] = [setup.data, audience.data];

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      campaignsChanged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const rename = (name: string) => void run(async () => must(await sb.rpc("campaign_save", { p_ws: ws.id, p_id: id, p_values: { name } })));
  const pause = (on: boolean) => void run(async () => must(await sb.rpc("campaign_pause", { p_ws: ws.id, p_id: id, p_on: on })));
  const cancel = async () => {
    const started = c.status === "sending";
    const sure = await askConfirm(started ? "Stop this campaign for good?" : "Cancel the schedule?", {
      body: started ? "Everyone still waiting won't get it. People who already have it keep it." : "It becomes a draft again.",
      ok: started ? "Stop it" : "Back to draft",
      cancel: "Keep it",
      danger: started,
    });
    if (sure) await run(async () => must(await sb.rpc("campaign_cancel", { p_ws: ws.id, p_id: id })));
  };
  const pick = async (v: "a" | "b") => {
    const sure = await askConfirm(`Send version ${v.toUpperCase()} to everyone else?`, { body: "The test ends now.", ok: `Send ${v.toUpperCase()}` });
    if (sure) await run(async () => must(await sb.rpc("campaign_pick", { p_ws: ws.id, p_id: id, p_version: v })));
  };
  const copy = () =>
    void run(async () => {
      const made = must(await sb.rpc("campaign_new", { p_ws: ws.id, p_name: `${c.name} copy`.slice(0, 200), p_copy: id })) as string;
      navigate("campaigns", made);
    });

  const st = campaignState(c);
  const who = audienceWords(c.audience, a);
  const topic = topics.data?.find((t) => t.id === c.audience.topic)?.name;
  const from = { name: c.from_name || s.from_name || "", email: c.from_email || s.from_email || "" };
  const doc = c.doc ? readEmailDoc(c.doc) : null;
  const parts = campaignParts({ subject: c.subject, preheader: c.preheader ?? "", doc, from, domainReady: c.domain_ready, audience: who, topic, preview: preview.data, previewError: preview.error, fields: a.fields, setup: s, goal: c.goal, ab: c.ab, b: c.b && { subject: c.b.subject, preheader: c.b.preheader ?? "", doc: c.b.doc ? readEmailDoc(c.b.doc) : null } });
  const left = parts.filter((p) => !p.ok).length;
  const draft = c.status === "draft";
  const started = c.status === "sending" || c.status === "sent";
  const ready = draft && !left && s.paid && !s.paused && !!preview.data;
  const why = !s.paid ? "Campaigns need a paid plan" : s.paused ? "Campaigns are paused" : left ? `${left} left to do` : undefined;

  const actions = draft ? (
    <SplitButton
      disabled={busy || !ready}
      title={why}
      onClick={() => setAsk("send")}
      menuLabel="Schedule or test"
      menu={
        <>
          <MenuItem icon={<CalendarClock />} disabled={!ready} onClick={() => setAsk("later")}>
            Schedule
          </MenuItem>
          <MenuItem icon={<FlaskConical />} disabled={!doc || !c.domain_ready} onClick={() => setAsk("test")}>
            {c.b ? "Send a test of A" : "Send a test"}
          </MenuItem>
          {c.b ? (
            <MenuItem icon={<FlaskConical />} disabled={!c.b.doc || !c.domain_ready} onClick={() => setAsk("testB")}>
              Send a test of B
            </MenuItem>
          ) : null}
        </>
      }
    >
      Send now
    </SplitButton>
  ) : (
    <>
      {started && c.status === "sent" ? (
        <Button variant="ghost" disabled={busy} onClick={copy}>
          <Copy />
          Duplicate
        </Button>
      ) : null}
      {c.status !== "sent" && !c.stopped_at ? (
        <>
          <Button disabled={busy} variant={c.paused ? "primary" : "ghost"} onClick={() => pause(!c.paused)}>
            {c.paused ? <Play /> : <Pause />}
            {c.paused ? "Resume" : "Pause"}
          </Button>
          <MenuButton label="More" disabled={busy}>
            <MenuItem icon={<Copy />} onClick={copy}>
              Duplicate
            </MenuItem>
            <MenuItem icon={started ? <CircleStop /> : <Undo2 />} danger={started} onClick={() => void cancel()}>
              {started ? "Stop for good" : "Back to draft"}
            </MenuItem>
          </MenuButton>
        </>
      ) : null}
    </>
  );
  const email = <EmailLook c={c} from={from} kits={kits.data ?? []} onOpen={draft ? (b) => navigate("campaigns", `${id}/design`, b ? "version=b" : undefined) : undefined} />;
  return (
    <Page
      title={c.name}
      back={back}
      onRename={rename}
      flush
      tabs={
        started ? (
          <TabNav
            value={tab}
            onChange={setTab}
            label="Campaign"
            tabs={[
              { value: "results", label: "Results" },
              { value: "people", label: "People" },
              { value: "email", label: "Email" },
            ]}
          />
        ) : undefined
      }
      actions={
        <>
          <Badge tone={st.tone} dot>
            {st.label}
          </Badge>
          {actions}
        </>
      }
    >
      <PausedNote sb={sb} ws={ws} role={role} setup={s} />
      {error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error} />
        </div>
      ) : null}
      {c.paused && c.paused_why ? (
        <div role="status" className="border-b border-line bg-warning-soft px-4 py-2.5 text-[14px] md:px-6">
          {c.paused_why}. Fix that, then press Resume.
        </div>
      ) : null}
      {draft && !s.paid ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 text-[14px] md:px-6">
          <span className="min-w-0 flex-1 basis-60">Get it ready and test it on Free. Sending it needs a paid plan.</span>
          <Button size="sm" variant="ghost" onClick={() => navigate("settings", "billing")}>
            See plans
          </Button>
        </div>
      ) : null}
      {started ? (
        tab === "people" ? (
          <Recipients sb={sb} ws={ws} c={c} />
        ) : tab === "email" ? (
          <div className="mx-auto max-w-[680px] p-4 md:p-6">{email}</div>
        ) : (
          <div className="mx-auto flex max-w-[960px] flex-col gap-6 p-4 md:p-6">
            <p className="text-[14px] text-muted">
              {who ? `To ${who}. ` : ""}{topic ? `Topic: ${topic}. ` : ""}Started {fmtDateTime(c.started_at)}
              {c.finished_at ? `, ${c.stopped_at ? "stopped" : "finished"} ${fmtDateTime(c.finished_at)}` : ""}.
            </p>
            <Numbers c={c} />
            {c.b ? <Versions c={c} busy={busy} onPick={(v) => void pick(v)} /> : null}
          </div>
        )
      ) : (
        <div className="grid min-h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:divide-x lg:divide-line">
          <div className="min-w-0">
            {draft ? (
              <Parts parts={parts} open={open} onOpen={setOpen} sb={sb} ws={ws} navigate={navigate} c={c} setup={s} audience={a} />
            ) : (
              <Scheduled c={c} who={who} topic={topic} count={preview.data?.people ?? c.recipients} from={from} />
            )}
          </div>
          <div className="min-w-0 border-t border-line p-4 md:p-6 lg:border-t-0">{email}</div>
        </div>
      )}
      {(ask === "send" || ask === "later") && preview.data ? <SendDialog sb={sb} session={session} ws={ws} c={c} setup={s} preview={preview.data} later={ask === "later"} onClose={() => setAsk(null)} /> : null}
      {ask === "testB" && c.b ? <TestDialog sb={sb} session={session} ws={ws} c={c.b} title="Send a test of version B" onClose={() => setAsk(null)} /> : null}
      {ask === "test" ? <TestDialog sb={sb} session={session} ws={ws} c={c} onClose={() => setAsk(null)} /> : null}
    </Page>
  );
}

function Scheduled({ c, who, topic, count, from }: { c: Campaign; who: string; topic?: string; count: number; from: { name: string; email: string } }) {
  const rows: [string, string][] = [
    ["Goes out", fmtDateTime(c.send_at)],
    ["To", `${who}, ${people(count)}`],
    ...(topic ? [["Topic", topic] as [string, string]] : []),
    ["Subject", c.subject],
    ["From", from.name ? `${from.name} <${from.email}>` : from.email],
    ...(c.goal ? [["Goal", goalWords(c.goal)] as [string, string]] : []),
    ...(c.ab && c.b ? [["A/B test", abWords(c.ab)] as [string, string], ["Version B", c.b.subject] as [string, string]] : []),
  ];
  return (
    <dl className="divide-y divide-line border-b border-line text-[14px]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[110px_1fr] gap-3 px-4 py-4 md:pl-6">
          <dt className="text-muted">{k}</dt>
          <dd className="min-w-0 wrap-anywhere">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The email as it lands, either version: who it's from, its subject and preview text as an inbox shows them, then its design. */
function EmailLook({ c: both, from, kits, onOpen }: { c: Campaign; from: { name: string; email: string }; kits: React.ComponentProps<typeof Mail>["kits"]; onOpen?: (b: boolean) => void }) {
  const [which, setWhich] = useState<"a" | "b">("a");
  const b = which === "b" ? both.b : null;
  const c = b ? { ...both, ...b } : both;
  const words = Object.fromEntries(Object.entries(c.sample_data ?? {}).map(([k, v]) => [k, String(v ?? "")]));
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-4">
      {both.b ? <Segmented size="sm" label="Version" value={which} onChange={setWhich} options={[{ value: "a", label: "Version A" }, { value: "b", label: "Version B" }]} /> : null}
      <div className="flex min-w-0 flex-col gap-0.5 text-[14px]">
        <span className="truncate font-medium">{from.name || from.email || "No sender yet"}</span>
        <span className="truncate">{c.subject ? fillData(c.subject, words) : <span className="text-muted">No subject yet</span>}</span>
        {c.preheader ? <span className="truncate text-muted">{fillData(c.preheader, words)}</span> : null}
      </div>
      {c.doc || c.html ? (
        <>
          <Mail row={{ doc: c.doc, status: c.status, html: c.html ?? "" }} kits={kits} data={c.sample_data} title={c.name} />
          <p className="text-[13px] text-muted">Your postal address and an unsubscribe link go at the bottom.</p>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 border border-dashed border-line-strong px-6 py-16 text-center text-[14px]">
          <span className="text-muted">No design yet</span>
          {onOpen ? (
            <Button variant="ghost" onClick={() => onOpen(!!b)}>
              Design the email
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
