import type { Metadata } from "next";
import { WebhooksView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Webhooks" };

export default function Page() {
  return <WebhooksView />;
}
