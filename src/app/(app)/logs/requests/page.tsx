import type { Metadata } from "next";
import { RequestsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "API requests" };

export default function Page() {
  return <RequestsView />;
}
