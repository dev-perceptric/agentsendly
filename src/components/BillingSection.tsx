"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { Badge, Button, Meter } from "./ui";
import { PlanSlider } from "./PlanSlider";
import { PixelField } from "./PixelField";
import { Hairline } from "./Hairline";
import { Loader } from "./Loader";
import { tell } from "./Dialogs";
import { FIRST_PICK, PLANS, type PlanId } from "@/lib/plans";
import { readPick } from "@/lib/planPick";
import { fmtDate, fmtNum } from "@/lib/format";

export type BillingInfo = {
  plan: PlanId;
  status: string | null;
  interval: "month" | "year" | null;
  periodEnd: string | null;
  paying: boolean;
  ready: boolean;
  /** Emails this month against the plan's, or null when it couldn't be read. */
  usage: { used: number; limit: number } | null;
};

type Figure = React.ComponentProps<typeof Hairline>["name"];
const FIGURE: Record<PlanId, Figure> = { free: "loupe", "10k": "laptop", "25k": "laptop", "50k": "hub", "100k": "hub", "250k": "lockers", "500k": "lockers", "1m": "lockers" };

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
  const [picked, setPicked] = useState<PlanId>(info.plan === "free" ? FIRST_PICK : info.plan);
  useEffect(() => {
    const p = readPick();
    if (!p || info.paying) return;
    // Read after the first draw, so the server's page and the browser's match.
    /* eslint-disable react-hooks/set-state-in-effect */
    setPicked(p.plan);
    if (!info.interval) setBillingInterval(p.interval);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [info.interval, info.paying]);
  const run = async (key: string, path: string, body?: object) => {
    setBusy(key);
    await toStripe(path, body);
    setBusy(null);
  };
  return (
    <div className="flex flex-col gap-10">
      <Hero info={info} busy={busy} manage={() => run("portal", "/api/stripe/portal")} />
      <section aria-labelledby="plans-title" id="plans" className="flex scroll-mt-6 flex-col gap-5">
        <h3 id="plans-title" className="text-[27px] leading-tight">
          Plans
        </h3>
        <PlanSlider plan={picked} onPlan={setPicked} every={interval} onEvery={setBillingInterval} badge={picked === info.plan ? <Badge>Your plan</Badge> : undefined}>
          {/* Already paying: Stripe's billing page changes the plan they have, so nobody ends up with two. */}
          {picked === info.plan ? null : !info.ready ? (
            <p className="text-[14px] text-muted">You can’t change plans here yet.</p>
          ) : info.paying ? (
            <Button className="w-full" disabled={!!busy} onClick={() => void run("change", "/api/stripe/portal")}>
              {busy === "change" ? <Loader /> : null}
              Change plan
            </Button>
          ) : (
            <Button className="w-full" disabled={!!busy} onClick={() => void run("get", "/api/stripe/checkout", { plan: picked, interval })}>
              {busy === "get" ? <Loader /> : null}
              Get this plan
            </Button>
          )}
        </PlanSlider>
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
          <span className="text-muted">You&apos;re on</span> {info.plan === "free" ? "Free" : `${fmtNum(PLANS[info.plan].emails)} emails a month`}.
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
