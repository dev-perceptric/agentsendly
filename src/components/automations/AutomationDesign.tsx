"use client";

import { EmailCanvasPage } from "@/mail/components/app/emails/canvas/EmailCanvasPage";
import { must, type ViewProps } from "@/mail/components/app/ui";
import { campaignsChanged } from "../campaigns/shared";
import { Button } from "../ui";

/** One of an automation's emails on the email canvas. What it changes goes out once the automation is published. */
export function AutomationDesign({ email, ...props }: ViewProps & { email: string }) {
  const { sb, ws, navigate, id } = props;
  const back = () => {
    campaignsChanged();
    navigate("automations", id, `email=${email}`);
  };
  return (
    <EmailCanvasPage
      {...props}
      groupId={`tx:${email}`}
      pick={email}
      tx={{
        marketing: true,
        notice: null,
        actions: <Button onClick={back}>Done</Button>,
        campaign: { label: "Automation", back, rename: async (name) => (must(await sb.rpc("campaign_save", { p_ws: ws.id, p_id: email, p_values: { name } })), campaignsChanged()) },
      }}
    />
  );
}
