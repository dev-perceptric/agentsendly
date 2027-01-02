import type { Metadata } from "next";
import { EventsView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Events" };

export default function Page() {
  return <EventsView />;
}
