"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { BrandLookProvider } from "@/mail/components/app/BrandLook";
import { DialogHost } from "@/mail/components/app/Dialogs";
import { ToastHost } from "@/mail/components/app/Toaster";
import { NAVIGATE_EVENT } from "@/mail/components/app/wizardStack";
import { setCollabUrl } from "@/mail/lib/collab/client";
import { mayLeave, type ViewProps } from "@/mail/components/app/ui";
import { mailHref } from "@/lib/mailRoutes";
import { browserClient } from "@/lib/supabase/browser";
import { ErrorNote, Loading } from "./ui";

// What the email screens (src/mail) need from the app: the browser's Supabase client, the session, the workspace and
// a way to open each other. The app's layout puts MailHost around every page; a screen reads it with useMail.

type Who = { ws: ViewProps["ws"]; role: ViewProps["role"] };
const Ctx = createContext<(Who & { session: Session | null; failed: boolean }) | null>(null);

export function MailHost({ ws, role, collab, children }: Who & { collab: string | null; children: React.ReactNode }) {
  // The relay for live editing, before any screen under this one opens.
  useState(() => setCollabUrl(collab));
  const [session, setSession] = useState<Session | null>(null);
  const [failed, setFailed] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const sb = browserClient();
    let live = true;
    void sb.auth.getSession().then(({ data }) => {
      if (!live) return;
      setSession(data.session);
      setFailed(!data.session);
    });
    // A refreshed token arrives here, so a tab left open keeps working.
    const { data } = sb.auth.onAuthStateChange((_, s) => {
      if (live && s) setSession(s);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }, [path]);
  return (
    <Ctx.Provider value={{ ws, role, session, failed }}>
      <BrandLookProvider sb={browserClient()} ws={ws.id} name={ws.name}>
        {children}
        <DialogHost />
        <ToastHost />
      </BrandLookProvider>
    </Ctx.Provider>
  );
}

/** Draws an email screen once the session is read. */
export function MailScreen({ id = "", children }: { id?: string; children: (p: ViewProps) => React.ReactNode }) {
  const host = useContext(Ctx);
  const router = useRouter();
  const navigate = useCallback<ViewProps["navigate"]>(
    (route, to, query) => {
      void mayLeave().then((ok) => {
        if (ok) router.push(mailHref(route, to, query));
      });
    },
    [router],
  );
  if (!host) throw new Error("MailScreen needs MailHost");
  if (!host.session) return host.failed ? <div className="p-6"><ErrorNote message="Sign in again to open this." /></div> : <Loading />;
  return children({ sb: browserClient(), session: host.session, ws: host.ws, role: host.role, navigate, id });
}
