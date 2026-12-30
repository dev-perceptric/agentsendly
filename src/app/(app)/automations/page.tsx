import type { Metadata } from "next";
import { AutomationsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Automations" };

export default function Page() {
  return <AutomationsView />;
}
