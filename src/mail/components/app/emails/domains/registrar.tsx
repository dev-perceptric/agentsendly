"use client";

// Who a domain is registered with, looked up as it's typed, so its DNS page is one click away.

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { KNOWN_HOSTS, type Registrar } from "@/mail/lib/pages/siteWords";
import { NetworkLogo } from "../../NetworkLogo";
import { getJson, type ViewProps } from "../../ui";

/** The registrar is looked up once typing stops for this long. */
const LOOKUP_PAUSE_MS = 500;
const LOGO = 20;
type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === "object" && !Array.isArray(v) ? (v as Rec) : {});
const text = (v: unknown): string => (typeof v === "string" ? v : "");

/** GET /api/email/registrar: who the domain is registered with, or null (the lookup fails quietly). */
export async function fetchRegistrar(session: Session, ws: string, domain: string): Promise<Registrar | null> {
  try {
    const r = rec(await getJson<Rec>(session, `/api/email/registrar?workspaceId=${ws}&domain=${encodeURIComponent(domain)}`));
    const g = rec(r.registrar);
    const name = text(g.name);
    if (!name) return null;
    const known = (v: unknown) => KNOWN_HOSTS.find((k) => k === v) ?? null;
    return { name, zone: text(g.zone), key: known(g.key), dnsKey: known(g.dnsKey), dnsUrl: text(g.dnsUrl) || null };
  } catch {
    return null;
  }
}

/** Who `host` is registered with, once typing stops; null while looking or when it can't be told. */
export function useRegistrar(session: ViewProps["session"], ws: string, host: string): Registrar | null {
  const [found, setFound] = useState<{ host: string; registrar: Registrar | null } | null>(null);
  useEffect(() => {
    if (!host) return;
    let current = true;
    const look = async () => {
      const registrar = await fetchRegistrar(session, ws, host);
      if (current) setFound({ host, registrar });
    };
    const timer = setTimeout(() => void look(), LOOKUP_PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [session, ws, host]);
  return found && found.host === host ? found.registrar : null;
}

/** "Registered with GoDaddy", with its logo, on a gray row. */
export function RegistrarRow({ registrar }: { registrar: Registrar }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg bg-paper px-3 py-2.5">
      <NetworkLogo id={registrar.key} name={registrar.name} size={LOGO} />
      <span className="min-w-0 text-[13px] break-words text-body">
        Registered with <b className="font-medium text-ink">{registrar.name}</b>
      </span>
    </div>
  );
}
