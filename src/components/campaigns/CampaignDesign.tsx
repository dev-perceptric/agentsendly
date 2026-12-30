"use client";

import { useEffect } from "react";
import { EmailCanvasPage } from "@/mail/components/app/emails/canvas/EmailCanvasPage";
import { must, type ViewProps } from "@/mail/components/app/ui";
import { Button, Loading } from "../ui";
import { campaignsChanged, useCampaign } from "./shared";

/** A campaign's design on the email canvas. One that's scheduled or sent can't change, so it opens the campaign. */
export function CampaignDesign(props: ViewProps) {
  const { sb, ws, navigate, id } = props;
  const c = useCampaign(sb, ws.id, id);
  const locked = !!c.data && c.data.status !== "draft";
  const back = () => {
    campaignsChanged();
    navigate("campaigns", id);
  };
  useEffect(() => {
    if (locked) navigate("campaigns", id);
  }, [locked, id, navigate]);
  if (locked) return null;
  if (!c.data && !c.error && !c.gone) return <Loading />;
  return (
    <EmailCanvasPage
      {...props}
      groupId={`tx:${id}`}
      pick={id}
      tx={{
        marketing: true,
        notice: null,
        actions: <Button onClick={back}>Done</Button>,
        campaign: { back, rename: async (name) => (must(await sb.rpc("campaign_save", { p_ws: ws.id, p_id: id, p_values: { name } })), campaignsChanged()) },
      }}
    />
  );
}
