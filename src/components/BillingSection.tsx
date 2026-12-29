"use client";

import { useEffect, useState } from "react";
import { Ban, ChartColumn, Check, CreditCard, Gauge, Globe, Users, Webhook } from "lucide-react";
import { Badge, Button, Meter, Segmented } from "./ui";
import { PixelField } from "./PixelField";
import { Hairline } from "./Hairline";
import { Loader } from "./Loader";
import { tell } from "./Dialogs";
import type { Plan, PlanId } from "@/lib/plans";
import { readPick } from "@/lib/planPick";
import { fmtDate, fmtNum } from "@/lib/format";

export type PlanCard = Plan & { id: PlanId };

export type BillingInfo = {
  plan: PlanId;
  status: string | null;
  interval: "month" | "year" | null;
  periodEnd: string | null;
  paying: boolean;
  ready: boolean;
  /** Emails this month against the plan's, or null when it couldn't be read. */
  usage: { used: number; limit: number } | null;
  plans: PlanCard[];
};

const FIGURE: Record<PlanId, React.ComponentProps<typeof Hairline>["name"]> = { free: "loupe", growth: "laptop", pro: "hub", scale: "lockers" };
const NAMES: Record<PlanId, string> = { free: "Free", growth: "Growth", pro: "Pro", scale: "Scale" };
const ORDER: PlanId[] = ["free", "growth", "pro", "scale"];

/** Starts something on Stripe and goes there. */
async function toStripe(path: string, body?: object) {
  try {
    const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (data.url) window.location.assign(data.url);
    else await tell(data.error ?? "Something went wrong");
  } catch {
    await tell("Couldn't open Stripe", "Check your connection and try again.");
  }
}

export function BillingSection({ info }: { info: BillingInfo }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [interval, setBillingInterval] = useState<"month" | "year">(info.interval ?? "month");
  const [picked, setPicked] = useState<PlanId>("pro");
  useEffect(() => {
    const p = readPick();
    if (!p) return;
    // Read after the first draw, so the server's page and the browser's match.
    /* eslint-disable react-hooks/set-state-in-effect */
    setPicked(p.plan);
    if (!info.interval) setBillingInterval(p.interval);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [info.interval]);
  const run = async (key: string, path: string, body?: object) => {
    setBusy(key);
    await toStripe(path, body);
    setBusy(null);
  };
  return (
    <div className="flex flex-col gap-10">
      <Hero info={info} busy={busy} manage={() => run("portal", "/api/stripe/portal")} />
      <section aria-labelledby="plans-title" id="plans" className="flex scroll-mt-6 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="plans-title" className="text-[27px] leading-tight">
            Plans
          </h3>
          <div className="flex items-center gap-2.5">
            <Badge tone="brand">Save 20% yearly</Badge>
            <Segmented
              size="sm"
              label="Billing period"
              value={interval}
              onChange={setBillingInterval}
              options={[
                { value: "month", label: "Monthly" },
                { value: "year", label: "Yearly" },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-px overflow-hidden rounded-lg bg-line shadow-card lg:grid-cols-3">
          {info.plans.map((p) => (
            <PlanBox key={p.id} info={info} p={p} star={!info.paying && p.id === picked} interval={interval} busy={busy} run={run} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** Where they stand: the plan, this month's emails, when it renews, and the way to change the card. */
function Hero({ info, busy, manage }: { info: BillingInfo; busy: string | null; manage: () => void }) {
  const u = info.usage;
  return (
    <header data-field="" className="rise relative flex flex-col items-center gap-x-8 overflow-hidden rounded-lg bg-panel px-6 py-6 shadow-card sm:flex-row sm:py-3 sm:pr-6 sm:pl-9 [&>*]:relative">
      <span aria-hidden="true" className="absolute! inset-0 max-sm:hidden">
        <PixelField />
      </span>
      <div className="min-w-0 flex-1 max-sm:order-2 max-sm:text-center">
        {info.status === "past_due" ? (
          <div className="mb-3 flex max-sm:justify-center">
            <Badge tone="red">Payment due</Badge>
          </div>
        ) : null}
        <h2 className="text-[38px] leading-[1.1] text-balance">
          <span className="text-muted">You&apos;re on</span> {NAMES[info.plan]}.
        </h2>
        {u ? (
          <div className="mt-4 flex max-w-[320px] flex-col gap-2 max-sm:mx-auto">
            <Meter value={u.limit ? u.used / u.limit : 0} label="Emails this month" />
            <p className="font-mono text-[12px] text-muted">
              {fmtNum(u.used)} of {fmtNum(u.limit)} emails this month
            </p>
          </div>
        ) : null}
        {info.paying && info.periodEnd ? (
          <p className="mt-2.5 text-[14px] text-muted">
            {info.interval === "year" ? "Yearly" : "Monthly"}, renews {fmtDate(info.periodEnd, { year: true })}
          </p>
        ) : null}
        {info.ready && info.paying ? (
          <Button variant="ghost" className="mt-5" disabled={!!busy} onClick={manage}>
            {busy === "portal" ? <Loader /> : <CreditCard />}
            Card and invoices
          </Button>
        ) : null}
      </div>
      <Hairline name={FIGURE[info.plan]} walk="once" className="max-w-[170px] shrink-0 sm:max-w-[220px]" />
    </header>
  );
}

/** What every plan comes with; the plans differ in how many emails and how fast. */
const EVERY = [
  { icon: <Globe />, text: "Unlimited domains" },
  { icon: <Users />, text: "Unlimited teammates" },
  { icon: <ChartColumn />, text: "Opens, clicks and logs" },
  { icon: <Webhook />, text: "Webhooks" },
  { icon: <Ban />, text: "Bounces blocked for you" },
];

function PlanBox({ info, p, star, interval, busy, run }: { info: BillingInfo; p: PlanCard; star: boolean; interval: "month" | "year"; busy: string | null; run: (key: string, path: string, body?: object) => Promise<void> }) {
  const current = p.id === info.plan && info.paying;
  const higher = ORDER.indexOf(p.id) > ORDER.indexOf(info.plan);
  const get = info.ready && !current && higher;
  const year = interval === "year";
  return (
    <div className={`flex flex-col bg-panel p-6 ${star ? "dash-l" : ""}`}>
      <div className="flex min-h-5 items-center justify-between gap-2">
        <span className="text-[15px]">{p.name}</span>
        {current ? <Badge>Current</Badge> : star ? <Badge tone="brand">{p.id === "pro" ? "Recommended" : "Your pick"}</Badge> : null}
      </div>
      <div className="mt-3 font-serif text-[46px] leading-none font-light tracking-[-0.03em] tabular-nums">
        ${fmtNum(year ? p.yearly / 12 : p.price)}
        <span className="font-sans text-[14px] font-normal tracking-normal text-muted"> / month</span>
      </div>
      <p className="mt-2 font-mono text-[12px] text-muted">{year ? `$${fmtNum(p.yearly)} billed yearly` : "Billed monthly"}</p>
      {/* Already paying: Stripe's billing page changes the plan they have, so nobody ends up with two. */}
      {get ? (
        <Button
          variant={star ? "primary" : "ghost"}
          className="mt-4 w-full"
          disabled={!!busy}
          onClick={() => void (info.paying ? run(p.id, "/api/stripe/portal") : run(p.id, "/api/stripe/checkout", { plan: p.id, interval }))}
        >
          {busy === p.id ? <Loader /> : null}
          {info.paying ? "Upgrade" : `Get ${p.name}`}
        </Button>
      ) : null}
      <p className="mt-5 border-b border-line pb-4 font-serif text-[21px] font-light tracking-[-0.02em]">{fmtNum(p.emails)} emails a month</p>
      <ul className="mt-4 flex flex-col gap-3 text-[14px] text-body">
        <Has icon={<Gauge />}>{p.perSecond} API calls a second</Has>
        {EVERY.map((x) => (
          <Has key={x.text} icon={x.icon}>
            {x.text}
          </Has>
        ))}
      </ul>
    </div>
  );
}

/** One thing a plan has: its icon, a few words and a check. */
function Has({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[14px_minmax(0,1fr)_14px] gap-2.5 [&>svg]:mt-[3px] [&>svg]:size-3.5 [&>svg]:text-muted">
      {icon}
      <span className="min-w-0">{children}</span>
      <Check className="text-ink!" />
    </li>
  );
}
