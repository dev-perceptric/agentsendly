import type { Metadata } from "next";
import { DomainsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Add domain" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DomainsView open={id} adding />;
}
