"use client";

import { useId } from "react";
import { Check } from "lucide-react";
import { Badge, Segmented } from "./ui";
import { FIRST_PICK, PAID, PLANS, type PlanId } from "@/lib/plans";
import { fmtNum } from "@/lib/format";

// Pricing as one slider: how many emails a month on the left, what that costs on the right. The homepage and Billing
// show the same card; each puts its own button in it.

export type Every = "month" | "year";
export const STOPS: PlanId[] = ["free", ...PAID];
const EVERY_PLAN = ["Visual email editor and templates", "API, SMTP and MCP", "Unlimited domains", "Unlimited teammates", "Logs, opens and clicks", "Signed webhooks", "Bounces and complaints blocked", "Scheduling and batch sends"];
const short = (id: PlanId) => (id === "free" ? "100" : PLANS[id].name);
/** The labels a phone has room for. */
const ON_PHONE: PlanId[] = ["free", "25k", "100k", "1m"];

export function PlanSlider({ plan, onPlan, every, onEvery, badge, children }: { plan: PlanId; onPlan: (p: PlanId) => void; every: Every; onEvery: (v: Every) => void; badge?: React.ReactNode; children: React.ReactNode }) {
  const label = useId();
  const p = PLANS[plan];
  const at = STOPS.indexOf(plan);
  const year = every === "year";
  const month = year ? p.yearly / 12 : p.price;
  // The middle of the handle: it stops half its width from each end, like the browser's own.
  const left = (i: number) => `calc(11px + (100% - 22px) * ${i / (STOPS.length - 1)})`;
  return (
    <div className="grid overflow-hidden rounded-lg bg-panel text-left shadow-card lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="flex flex-col p-6 sm:p-9">
        <div className="flex items-end justify-between gap-4">
          <span id={label} className="pb-1 text-[15px] text-muted">
            Emails<span className="max-sm:hidden"> you send</span> a month
          </span>
          <output className="font-title text-[40px] leading-none font-normal tracking-[-0.03em] tabular-nums sm:text-[46px]">{fmtNum(p.emails)}</output>
        </div>
        <div className="relative mt-7 h-[22px]">
          <span aria-hidden="true" className="absolute inset-x-[11px] top-2 h-1.5 bg-[repeating-linear-gradient(90deg,var(--border-medium)_0_4px,transparent_4px_6px)]" />
          <span aria-hidden="true" className="absolute top-2 left-[11px] h-1.5 bg-[repeating-linear-gradient(90deg,var(--color-signal)_0_4px,transparent_4px_6px)]" style={{ width: `calc((100% - 22px) * ${at / (STOPS.length - 1)})` }} />
          <input
            type="range"
            min={0}
            max={STOPS.length - 1}
            step={1}
            value={at}
            aria-labelledby={label}
            aria-valuetext={`${fmtNum(p.emails)} emails, ${p.price ? `$${fmtNum(month)} a month` : "free"}`}
            onChange={(e) => onPlan(STOPS[Number(e.target.value)] ?? FIRST_PICK)}
            className="peer absolute -inset-y-2.5 inset-x-0 m-0 w-full cursor-pointer appearance-none opacity-0 [&::-moz-range-thumb]:size-[22px] [&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:appearance-none"
          />
          <span aria-hidden="true" className="pointer-events-none absolute top-0 size-[22px] -translate-x-1/2 rounded-full border-2 border-signal bg-panel shadow-chip peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal" style={{ left: left(at) }} />
        </div>
        <div aria-hidden="true" className="relative mt-2.5 h-4 font-mono text-[11px] text-muted">
          {STOPS.map((id, i) => (
            <span key={id} className={`absolute whitespace-nowrap ${i === 0 ? "" : i === STOPS.length - 1 ? "-translate-x-full" : "-translate-x-1/2"} ${id === plan ? "text-ink" : ""} ${ON_PHONE.includes(id) ? "" : "max-sm:hidden"}`} style={{ left: i === 0 ? 0 : i === STOPS.length - 1 ? "100%" : left(i) }}>
              {short(id)}
            </span>
          ))}
        </div>
        <ul className="mt-7 grid list-none gap-x-6 gap-y-3 border-t border-line p-0 pt-7 text-[14px] text-body sm:grid-cols-2">
          {EVERY_PLAN.map((x) => (
            <li key={x} className="flex gap-2.5">
              <Check aria-hidden="true" className="mt-[3px] size-3.5 shrink-0 text-signal" />
              {x}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col border-line bg-hover p-6 max-lg:border-t sm:p-9 lg:border-l">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-2.5">
          <Segmented
            size="sm"
            label="Billing period"
            value={every}
            onChange={onEvery}
            options={[
              { value: "month", label: "Monthly" },
              { value: "year", label: "Yearly" },
            ]}
          />
          {badge ?? <Badge tone="brand">Save 20% yearly</Badge>}
        </div>
        <div className="mt-8 font-title text-[62px] leading-none font-normal tracking-[-0.03em] tabular-nums" aria-live="polite">
          ${fmtNum(month)}
          <span className="font-sans text-[14px] font-normal tracking-normal text-muted"> / month</span>
        </div>
        <p className="mt-3 text-[14px] text-muted">{p.price ? (year ? `$${fmtNum(p.yearly)} billed yearly.` : "Billed monthly. Cancel any time.") : "Free for as long as you like. No card needed."}</p>
        <dl className="mt-6 mb-7 flex flex-col gap-2 border-t border-line pt-5 text-[14px]">
          <Line what="Per 1,000 emails">{p.price ? `$${((month / p.emails) * 1000).toFixed(2)}` : "$0"}</Line>
          <Line what="API calls a second">{p.perSecond}</Line>
        </dl>
        <div className="mt-auto flex flex-col gap-2">{children}</div>
      </div>
    </div>
  );
}

const Line = ({ what, children }: { what: string; children: React.ReactNode }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="text-muted">{what}</dt>
    <dd className="m-0 font-mono text-[13px] text-ink">{children}</dd>
  </div>
);
