"use client";

import { useIsFullWindow } from "@/mail/components/app/fullWindow";
import { Sidebar, type SidebarProps } from "./Sidebar";

/** The sidebar and the page beside it. The email editor takes the whole window, so the sidebar steps aside for it. */
export function Shell({ side, notice, children }: { side: SidebarProps; notice: React.ReactNode; children: React.ReactNode }) {
  const full = useIsFullWindow();
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper md:flex-row">
      <div className={full ? "hidden" : "contents"}>
        <Sidebar {...side} />
      </div>
      {notice}
      <main data-page className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-paper">
        {children}
      </main>
    </div>
  );
}
