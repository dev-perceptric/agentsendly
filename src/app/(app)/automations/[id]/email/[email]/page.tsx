import type { Metadata } from "next";
import { AutomationDesignView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Automation email" };

export default async function Page({ params }: { params: Promise<{ id: string; email: string }> }) {
  const { id, email } = await params;
  return <AutomationDesignView id={id} email={email} />;
}
