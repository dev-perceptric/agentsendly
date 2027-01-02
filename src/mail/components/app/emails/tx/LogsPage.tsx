"use client";

// Logs: every email that went, with the month's use and why sending is paused.

import { useState } from "react";
import { Button, ErrorNote, Page, Section, type ViewProps } from "../../ui";
import { LimitsSheet } from "./LimitsSheet";
import { Logs } from "./Logs";
import { logsNav } from "./logsNav";
import { Notice, UsageTag, useTxEmails, useTxUsage } from "./shared";

export function LogsPage({ sb, session, ws, role, navigate, send }: ViewProps & { send?: string }) {
  const emails = useTxEmails(sb, ws.id);
  const usage = useTxUsage(sb, ws.id);
  const [limits, setLimits] = useState(false);
  const u = usage.data;
  return (
    <Section nav={logsNav("emails", navigate)}>
    <Page title="Logs" flush actions={u ? <UsageTag usage={u} onClick={() => setLimits(true)} /> : undefined}>
      <div className="flex h-full min-h-0 min-w-0 flex-col">
        {u?.paused ? (
          <Notice
            action={
              <Button size="sm" variant="ghost" onClick={() => setLimits(true)}>
                View details
              </Button>
            }
          >
            <b className="font-medium">Sending is paused.</b> New emails are held.
          </Notice>
        ) : null}
        <ErrorNote message={emails.error || usage.error} onRetry={() => (emails.reload(), usage.reload())} className="m-4" />
        <Logs sb={sb} session={session} ws={ws} navigate={navigate} emails={emails.data ?? []} open={send} />
      </div>
      {limits && u ? <LimitsSheet sb={sb} ws={ws} role={role} usage={u} navigate={navigate} onClose={() => setLimits(false)} /> : null}
    </Page>
    </Section>
  );
}
