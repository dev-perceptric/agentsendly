"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { dissolve, still, type Field } from "@/lib/pixels";
import { Hairline, type FigureName } from "../Hairline";
import { PixelField } from "../PixelField";
import { ToolLogo } from "../ToolLogo";
import { Chip, Drawn, Icon, Pan, Sample, useSteps, type IconName } from "./parts";

// The parts of the homepage that answer the pointer or play once: tabs, DNS records, a retry, the use cases, the code
// samples, the plans and the last button. Everything reads the same without JavaScript.

const FEATURES: { title: string; line: string; show: React.ReactNode }[] = [
  {
    title: "Design it like a page, not like code",
    line: "Drag in text, pictures, buttons and tables. Change a word later and the next email has it, with no release of your app.",
    show: (
      <>
        <div className="fig">
          <Hairline name="stack" walk="loop" />
        </div>
        <div className="chips">
          <Chip icon="pen">Text</Chip>
          <Chip icon="pic">Picture</Chip>
          <Chip icon="send" tone="b">
            Button
          </Chip>
          <Chip icon="list">Table</Chip>
        </div>
      </>
    ),
  },
  {
    title: "Put your own data in it",
    line: "Write {{name}} or {{total}} where it goes, and send the values with the call. If one is missing, you hear which one and nothing goes out.",
    show: (
      <>
        <div className="fig" style={{ width: "min(100%, 300px)" }}>
          <Hairline name="riffle" walk="loop" />
        </div>
        <div className="voice">
          <s>{"Thanks, {{name}}. Your total is {{total}}."}</s>
          <Chip icon="pen" tone="b">
            What Ana gets
          </Chip>
          <Sample subject="Your receipt for order 1042" text="Thanks, Ana. Your total is $18.00." />
        </div>
      </>
    ),
  },
  {
    title: "Or bring the HTML you have",
    line: "Already make your emails in code? Send the finished HTML with the call. It goes out exactly as you wrote it and shows in the same Logs.",
    show: (
      <>
        <div className="fig">
          <Hairline name="laptop" walk="loop" />
        </div>
        <div className="chips">
          {(["Node", "Python", "PHP", "WordPress"] as const).map((x) => (
            <Chip key={x} icon={<ToolLogo name={x} />}>
              {x}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
];

export function Features() {
  const [on, setOn] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const pick = (i: number) => {
    if (i === on) return;
    setOn(i);
    const el = view.current?.querySelector<HTMLElement>(".pan");
    if (el) requestAnimationFrame(() => dissolve(el, { time: 380 }));
  };
  return (
    <div className="tabs">
      <div
        ref={tabs}
        role="tablist"
        aria-label="Product"
        aria-orientation="vertical"
        onKeyDown={(e) => {
          const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          const next = (on + by + FEATURES.length) % FEATURES.length;
          pick(next);
          tabs.current?.querySelectorAll("button")[next]?.focus();
        }}
      >
        {FEATURES.map((f, i) => (
          <button key={f.title} type="button" role="tab" id={`feature-${i}`} aria-controls="feature" aria-selected={i === on} tabIndex={i === on ? 0 : -1} onClick={() => pick(i)}>
            <h3>{f.title}</h3>
            <p>{f.line}</p>
          </button>
        ))}
        <span className="mk" style={{ transform: `translateY(${on * 100}%)` }} />
      </div>
      <div ref={view} role="tabpanel" id="feature" aria-labelledby={`feature-${on}`} className="grid">
        <Pan>
          <Fragment key={on}>{FEATURES[on]!.show}</Fragment>
        </Pan>
      </div>
    </div>
  );
}

const RECORDS = [
  ["DKIM", "3 records that sign your email"],
  ["SPF", "says we may send for you"],
  ["MX", "takes bounces back to us"],
  ["DMARC", "tells inboxes to check"],
] as const;
const RECORD_AT = [400, 800, 1200, 1600];
/** The DNS records of a domain, found one by one. */
export function Records() {
  const row = useRef<HTMLUListElement>(null);
  const [lit] = useSteps(row, RECORD_AT);
  return (
    <Pan className="wide fst">
      <ul className="dns" ref={row}>
        {RECORDS.map(([type, line], i) => (
          <li key={type}>
            <span>{type}</span>
            <span>{line}</span>
            <span className={`stt ${i < lit ? "g" : ""}`}>{i < lit ? "Found" : "Looking"}</span>
          </li>
        ))}
      </ul>
      <Chip icon="check" tone="g" off={lit < RECORDS.length}>
        Ready to send
      </Chip>
    </Pan>
  );
}

const STOPPED: [to: string, why: string][] = [
  ["leo@nothwind.example", "Bounced"],
  ["info@old-shop.example", "Marked as spam"],
  ["test@test.example", "Blocked by you"],
];
export function Blocked() {
  return (
    <Pan className="fst">
      <div className="fig">
        <Hairline name="sieve" walk="loop" />
      </div>
      <ul className="dns">
        {STOPPED.map(([to, why]) => (
          <li key={to} style={{ gridTemplateColumns: "minmax(0, 1fr) auto" }}>
            <span className="truncate">{to}</span>
            <span className="stt r" style={{ color: "var(--ink)" }}>
              {why}
            </span>
          </li>
        ))}
      </ul>
    </Pan>
  );
}

const TRIES: [IconName, string, "" | "r" | "g"][] = [
  ["send", "Your app asks once", ""],
  ["x", "The answer gets lost", "r"],
  ["retry", "Your app asks again", ""],
  ["key", "Same key, same email", ""],
  ["check", "One email sent", "g"],
];
const TRY_AT = [250, 900, 1500, 2000, 2700];
export function Retry() {
  const row = useRef<HTMLDivElement>(null);
  const [lit] = useSteps(row, TRY_AT);
  return (
    <Pan className="fst">
      <div className="retry">
        <div className="tl" ref={row}>
          {TRIES.map(([icon, text, tone], i) => (
            <div key={text} className="contents">
              {i ? <u className="on" /> : null}
              <Chip icon={icon} tone={tone} off={i >= lit}>
                {text}
              </Chip>
            </div>
          ))}
        </div>
        <div className="fig">
          <Hairline name="padlock" walk="loop" />
        </div>
      </div>
    </Pan>
  );
}

type Use = { title: string; line: string; figure: FigureName; icon: IconName; tag: string; mail: { subject: string; text: string; button?: string } };
const USES: Use[] = [
  { title: "Someone buys something", line: "Send the receipt the moment they pay. Attach the invoice, or link to it.", figure: "drawer", icon: "check", tag: "Order paid", mail: { subject: "Your receipt for order 1042", text: "Thanks, Ana. We’re packing it now.\n\nTotal: $18.00", button: "View your order" } },
  { title: "Someone signs in", line: "Codes and links go first. If the mail service never confirms one, you can have it tried again.", figure: "vault", icon: "key", tag: "Code asked for", mail: { subject: "482913 is your code", text: "It works for 10 minutes. If you didn’t ask for it, you can ignore this email." } },
  { title: "Something needs a person", line: "Tell your team or your customer that a payment failed, a server is down or a booking changed.", figure: "dish", icon: "clock", tag: "Card declined", mail: { subject: "Your card didn’t work", text: "We’ll try again on Thursday. To fix it now, add another card.", button: "Update your card" } },
  { title: "And they write back", line: "Turn on replies and each answer comes to your app as a webhook, tied to the email it’s about.", figure: "branches", icon: "reply", tag: "Reply received", mail: { subject: "Re: Your parcel comes on Friday", text: "Could you leave it with my neighbor at number 12? Thank you!" } },
];
export function UseCases() {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    // The one crossing the middle of the screen is the one you're reading.
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(items.indexOf(e.target))), { rootMargin: "-45% 0px -50% 0px" });
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);
  return (
    <div className="use">
      <div className="stk">
        <h2>For every moment your app has news.</h2>
        <ol>
          {USES.map((u, i) => (
            <li key={u.title} className={i === on ? "on" : ""}>
              <a href={`#use-${i}`}>{u.title}</a>
            </li>
          ))}
        </ol>
      </div>
      <div ref={list}>
        {USES.map((u, i) => (
          <article key={u.title} id={`use-${i}`}>
            <h3>{u.title}</h3>
            <p>{u.line}</p>
            <Pan>
              <div className="fig">
                <Hairline name={u.figure} walk="loop" />
              </div>
              <div className="out">
                <Chip icon={u.icon} tone="b">
                  {u.tag}
                </Chip>
                <Sample {...u.mail} {...(i === 3 ? { from: "Mia", address: "mia@example.com" } : {})} />
              </div>
            </Pan>
          </article>
        ))}
      </div>
    </div>
  );
}

const samples = (app: string, host: string): [name: string, code: string][] => [
  ["curl", `curl ${app}/api/v1/emails/send \\\n  -H "Authorization: Bearer $AGENTSENDLY_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "email": "order-receipt",\n    "to": "ana@example.com",\n    "data": { "order": "1042", "total": "$18" },\n    "idempotency_key": "order-1042"\n  }'`],
  ["Your HTML", `curl ${app}/api/v1/emails/send \\\n  -H "Authorization: Bearer $AGENTSENDLY_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "email": "sign-in",\n    "to": "ana@example.com",\n    "subject": "482913 is your code",\n    "html": "<p>Your code is <b>482913</b>.</p>"\n  }'`],
  ["SMTP", `Host      smtp.${host}\nPort      465, with SSL\nUsername  sign-in\nPassword  as_...\n\n# The username names the email in Logs.\n# The password is an API key.`],
  ["Claude Code", `claude mcp add --transport http agentsendly \\\n  ${app}/api/mcp \\\n  --header "Authorization: Bearer $AGENTSENDLY_KEY"\n\n# then just ask\nclaude "Email me when the tests pass"`],
];
const DONE = ["Request accepted", "Address checked", "Sent", "Webhook: delivered"];
const DONE_AT = [300, 700, 1300, 1700];
export function Code({ app, host }: { app: string; host: string }) {
  const [on, setOn] = useState(0);
  const done = useRef<HTMLDivElement>(null);
  const [lit, again] = useSteps(done, DONE_AT);
  const all = samples(app, host);
  const code = all[on]![1];
  return (
    <div className="ide">
      <div className="lt" role="tablist" aria-label="Ways to connect">
        {all.map(([name], i) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={i === on}
            onClick={() => {
              setOn(i);
              again();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <pre tabIndex={0}>
        <span aria-hidden="true">
          {code
            .split("\n")
            .map((_, i) => i + 1)
            .join("\n")}
        </span>
        <code>
          {code.split(/("[^"\n]*")/).map((s, i) =>
            i % 2 ? (
              <span key={i} className="sr">
                {s}
              </span>
            ) : (
              s.split(/\b(curl|claude)\b/).map((w, k) => (k % 2 ? <span key={k} className="kw">{w}</span> : w))
            ),
          )}
        </code>
      </pre>
      <div className="done" ref={done}>
        {DONE.map((t, i) => (
          <span key={t} className={i >= lit ? "off" : ""}>
            <i>
              <Icon name="check" />
            </i>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export type PlanView = { id: string; name: string; month: number; year: number; line: string; cubes: 1 | 3 | 10; has: string[] };
export function Plans({ plans, free }: { plans: PlanView[]; free: number }) {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <div className="two one">
        <h2>One price a month. No surprise bill.</h2>
        <div className="per" role="radiogroup" aria-label="Billing period">
          {["Monthly", "Yearly, 20% off"].map((t, i) => (
            <button key={t} type="button" role="radio" aria-checked={yearly === !!i} onClick={() => setYearly(!!i)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="pr">
        {plans.map((p) => (
          <PlanCell key={p.id} p={p} yearly={yearly} star={p.id === "pro"} />
        ))}
      </div>
      <p className="mut" style={{ padding: "20px 0 28px" }}>
        Not sure yet? Send {free} emails a month for free, for as long as you like.
      </p>
    </>
  );
}

function PlanCell({ p, yearly, star }: { p: PlanView; yearly: boolean; star: boolean }) {
  const cubes = useRef<{ hover(on: boolean): void }>(null);
  return (
    <div onPointerEnter={() => cubes.current?.hover(true)} onPointerLeave={() => cubes.current?.hover(false)}>
      <div className="fig" data-n={p.cubes}>
        <Drawn
          draw={(m, el) => {
            const f = m.blocks(el, { count: p.cubes, intensity: 0.75 });
            cubes.current = f.engine;
            return f;
          }}
        />
      </div>
      <h3>{p.name}</h3>
      <div className="n">${yearly ? p.year / 12 : p.month}</div>
      <p className="mut">
        a month{yearly ? `, $${p.year} billed yearly` : ""}. {p.line}
      </p>
      <ul>
        {p.has.map((l) => (
          <li key={l}>
            <Icon name="check" />
            {l}
          </li>
        ))}
      </ul>
      <a className={`btn ${star ? "k" : ""}`} href={`/signup?plan=${p.id}&billing=${yearly ? "year" : "month"}`}>
        Start with {p.name}
      </a>
    </div>
  );
}

/** The last step: a ring goes out over the field, then sign-up opens. */
export function Final() {
  const router = useRouter();
  const sky = useRef<Field>(null);
  const area = useRef<HTMLElement>(null);
  const go = () => {
    if (still()) return router.push("/signup");
    const a = area.current!.querySelector(".fig")!.getBoundingClientRect();
    const b = area.current!.getBoundingClientRect();
    sky.current?.pulse(a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, 1100);
    setTimeout(() => router.push("/signup"), 500);
  };
  return (
    <section ref={area} className="fin" data-field="">
      <PixelField kind="white" onReady={(f) => { sky.current = f; }} />
      <div className="in">
        <div>
          <h2>Send your first email in a few minutes.</h2>
          <p>Make an account, copy a key and send one to yourself. Add your domain when you’re ready.</p>
          <a
            className="btn w"
            href="/signup"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
              e.preventDefault();
              go();
            }}
          >
            Start free
          </a>
        </div>
        <div className="fig">
          <Drawn white draw={(m, el) => m.FIGURES.dish(el, { intensity: 1 })} />
        </div>
      </div>
    </section>
  );
}
