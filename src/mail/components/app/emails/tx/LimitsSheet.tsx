"use client";

// Sending limits: this month against the plan, today for a new workspace, and whether emails are sending. A pause is
// lifted here, by the owner.

import { useState } from "react";
import { planById } from "@/mail/lib/plans";
import { dayLine, monthLine, num, type TxUsage } from "@/mail/lib/emails/txWords";
import { Meter } from "../../Chart";
import { askConfirm } from "../../Dialogs";
import { Sheet } from "../../Sheet";
import { Badge, Button, ErrorNote, errorText, invalidate, must, type ViewProps } from "../../ui";
import { CARD, Group, Line } from "./shared";

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return <Meter label={label} value={value} max={max} tone={value >= max ? "warning" : "data"} />;
}

export function LimitsSheet({ sb, ws, role, usage, navigate, onClose }: Pick<ViewProps, "sb" | "ws" | "role" | "navigate"> & { usage: TxUsage; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const owner = role === "owner";
  const resume = async () => {
    if (!(await askConfirm("Resume sending", { ok: "Resume" }))) return;
    setBusy(true);
    setError("");
    try {
      must(await sb.rpc("transactional_resume", { p_ws: ws.id }));
      invalidate(`tx_usage:${ws.id}`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title="Sending limits" onClose={onClose}>
      <div className="flex min-w-0 flex-col gap-6 p-5">
        <ErrorNote message={error} />
        <div className={CARD}>
          <div className="pb-3">
            <Line label="This month" sub={monthLine(usage, planById(usage.plan).price ? `${planById(usage.plan).name} plan` : "Free")}>
              <span className="tabular-nums">
                {num(usage.sends)} / {num(usage.cap)}
              </span>
            </Line>
            <div className="px-4">
              <Bar label="This month" value={usage.sends} max={usage.cap} />
            </div>
          </div>
          {usage.day_cap !== null ? (
            <div className="pb-3">
              <Line label="Today" sub={dayLine(usage) || undefined}>
                <span className="tabular-nums">
                  {num(usage.today)} / {num(usage.day_cap)}
                </span>
              </Line>
              <div className="px-4">
                <Bar label="Today" value={usage.today} max={usage.day_cap} />
              </div>
            </div>
          ) : null}
        </div>
        {usage.sends >= usage.cap ? (
          <div>
            <Button size="sm" variant="ghost" onClick={() => navigate("settings", "billing")}>
              Open Billing
            </Button>
          </div>
        ) : null}
        <Group title="Sending">
          <div className={CARD}>
            <Line label="Emails" sub={usage.paused ? (usage.paused_reason ?? undefined) : undefined}>
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                {usage.paused ? <Badge tone="red">Paused</Badge> : <Badge tone="green">On</Badge>}
                {usage.paused && owner ? (
                  <Button size="sm" variant="ghost" busy={busy} onClick={() => void resume()}>
                    Resume
                  </Button>
                ) : null}
              </span>
            </Line>
          </div>
        </Group>
      </div>
    </Sheet>
  );
}
