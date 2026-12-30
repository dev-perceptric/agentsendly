import type { Metadata } from "next";
import { InboxView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Inbox" };

// The screen is here and the pages are empty, so opening another conversation keeps the list where it was.
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <InboxView />
      {children}
    </>
  );
}
