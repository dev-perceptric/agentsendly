import type { Metadata } from "next";
import { DomainsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Domains" };

export default function Page() {
  return <DomainsView />;
}
