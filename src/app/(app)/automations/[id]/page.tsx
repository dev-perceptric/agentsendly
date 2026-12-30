import type { Metadata } from "next";
import { AutomationView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Automation" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AutomationView id={id} />;
}
