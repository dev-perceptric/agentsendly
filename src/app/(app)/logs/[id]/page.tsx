import type { Metadata } from "next";
import { LogsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Logs" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LogsView send={id} />;
}
