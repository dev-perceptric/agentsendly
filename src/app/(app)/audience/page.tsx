import type { Metadata } from "next";
import { AudienceView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Audience" };

export default function Page() {
  return <AudienceView />;
}
