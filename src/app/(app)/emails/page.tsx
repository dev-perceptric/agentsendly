import type { Metadata } from "next";
import { EmailsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Emails" };

export default function Page() {
  return <EmailsView />;
}
