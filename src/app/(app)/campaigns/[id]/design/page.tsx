import type { Metadata } from "next";
import { CampaignDesignView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Campaign design" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CampaignDesignView id={id} />;
}
