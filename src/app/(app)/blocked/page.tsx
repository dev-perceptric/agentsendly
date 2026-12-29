import type { Metadata } from "next";
import { BlockedView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Blocked" };

export default function Page() {
  return <BlockedView />;
}
