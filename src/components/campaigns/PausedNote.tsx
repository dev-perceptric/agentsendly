"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { askConfirm } from "@/mail/components/app/Dialogs";
import { errorText, must, type ViewProps } from "@/mail/components/app/ui";
import type { Setup } from "@/mail/lib/campaigns/ready";
import { Button, ErrorNote } from "../ui";
import { campaignsChanged } from "./shared";

/** Across the top of the campaign and automation screens while they're held for too many bounces or complaints. */
export function PausedNote({ sb, ws, role, setup }: Pick<ViewProps, "sb" | "ws" | "role"> & { setup: Setup }) {
  const [error, setError] = useState("");
  if (!setup.paused) return null;
  const resume = async () => {
    if (!(await askConfirm("Resume campaigns and automations?", { body: "Take out the people who bounced or complained first, or they'll pause again.", ok: "Resume" }))) return;
    try {
      must(await sb.rpc("campaigns_resume", { p_ws: ws.id }));
      campaignsChanged();
    } catch (e) {
      setError(errorText(e));
    }
  };
  return (
    <div role="status" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-warning-soft px-4 py-2.5 text-[14px] md:px-6">
      <TriangleAlert className="size-4 shrink-0 text-warning" />
      <span className="min-w-0 flex-1 basis-60 wrap-anywhere">Campaigns and automations are paused. {setup.paused_reason ? `${setup.paused_reason}.` : ""} Your app&apos;s emails still go out.</span>
      {role === "owner" ? (
        <Button size="sm" variant="ghost" onClick={() => void resume()}>
          Resume
        </Button>
      ) : null}
      <ErrorNote message={error} />
    </div>
  );
}
