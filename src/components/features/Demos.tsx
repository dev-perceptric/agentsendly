"use client";

import { useRef, useState } from "react";
import type { DemoId } from "@/content/features/types";
import { ChatDemo } from "../home/ChatDemo";
import { LogsDemo } from "../home/LogsDemo";
import { Chip, Icon, Pan, Sample, useSteps, type IconName } from "../home/parts";
import { Blocked, Code, Records, Retry } from "../home/Sections";
import { Hairline } from "../Hairline";

// The drawings of the product on the feature pages. Each one is a small, working copy of a real screen or a real
// message with made-up people in it. Nothing here is sent.

type Tone = "" | "b" | "g" | "r";

/** A row of choices over a demo. */
function Picks<T extends string>({ label, all, on, pick }: { label: string; all: readonly T[]; on: T; pick: (x: T) => void }) {
  return (
    <div className="pk" role="group" aria-label={label}>
      {all.map((x) => (
        <button key={x} type="button" aria-pressed={x === on} onClick={() => pick(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
const Json = ({ code }: { code: string }) => (
  <pre className="js" tabIndex={0}>
    <code>{code.split(/("[^"\n]*")/).map((s, i) => (i % 2 ? <span key={i} className="sr">{s}</span> : s))}</code>
  </pre>
);

const CHECKS: [string, string][] = [["To", "Newsletter, except New this week"], ["Subject", "What’s new in January"], ["From", "Northwind <hello@northwind.example>"], ["Address", "12 Harbor Street, Portland"], ["Design", "Ready"]];
const CHECK_AT = [300, 700, 1100, 1500, 1900, 2500];
function Campaign() {
  const box = useRef<HTMLUListElement>(null);
  const [lit] = useSteps(box, CHECK_AT);
  const ready = lit >= CHECK_AT.length;
  return (
    <Pan className="ft-pan">
      <div className="ft-two">
        <div className="sheet">
          <h3>January news</h3>
          <ul className="ck" ref={box}>
            {CHECKS.map(([k, v], i) => (
              <li key={k} className={i < lit ? "on" : ""}>
                <i>
                  <Icon name="check" />
                </i>
                <span>{k}</span>
                <span className="mut">{v}</span>
              </li>
            ))}
          </ul>
          <span className={`go2 ${ready ? "" : "off"}`}>Send to 1,204 people</span>
        </div>
        <Sample subject="What’s new in January" text={"Hi Ana, the new roast is here, and the shop opens an hour earlier on Saturdays.\n\nNorthwind, 12 Harbor Street, Portland\nUnsubscribe"} button="See the new roast" />
      </div>
    </Pan>
  );
}

const PATHS = {
  Clicked: { note: "Opened your pricing page", mail: { subject: "Not sure which plan fits?", text: "Tell us how you’d use it, and we’ll say which one makes sense.", button: "Compare the plans" } },
  "Didn’t click": { note: "Two days went by", mail: { subject: "Your trial is about to end", text: "One last reminder. Choosing a plan takes about a minute.", button: "Choose a plan" } },
} satisfies Record<string, { note: string; mail: { subject: string; text: string; button: string } }>;
type Way = keyof typeof PATHS;
function FlowDemo() {
  const [on, setOn] = useState<Way>("Clicked");
  const w = PATHS[on];
  return (
    <Pan className="ft-pan">
      <Picks label="Path" all={Object.keys(PATHS) as Way[]} on={on} pick={setOn} />
      <div className="ft-two" aria-live="polite">
        <div className="tl">
          <Chip icon="code" tone="b">
            trial_ending
          </Chip>
          <u className="on" />
          <Chip icon="mail">Your trial ends in 3 days</Chip>
          <u className="on" />
          <Chip icon="cal">Wait for a click, up to 2 days</Chip>
          <u className="on" />
          <Chip icon={on === "Clicked" ? "check" : "x"}>{w.note}</Chip>
          <u className="on" />
          <Chip icon="mail" tone="g">
            Sent
          </Chip>
        </div>
        <Sample {...w.mail} />
      </div>
    </Pan>
  );
}

const EventDemo = ({ app }: { app: string }) => (
  <Pan className="ft-pan">
    <div className="th">
      <Json
        code={`POST ${app.replace(/^https?:\/\//, "")}/api/v1/events
{
  "name": "trial_started",
  "email": "ana@example.com",
  "properties": {
    "plan": "Pro",
    "days_left": 14
  }
}`}
      />
      <Sample subject="Welcome to Pro, Ana" text="You have 14 days to look around. Here’s a good place to start." button="Set up your account" />
    </div>
  </Pan>
);

const MOMENTS = {
  "Order paid": { data: '{ "order": "1042", "total": "$18.00" }', icon: "check", mail: { subject: "Your receipt for order 1042", text: "Thanks, Ana. We’re packing it now.\n\nTotal: $18.00", button: "View your order" } },
  "Code asked for": { data: '{ "code": "482913" }', icon: "key", mail: { subject: "482913 is your code", text: "It works for 10 minutes. If you didn’t ask for it, you can ignore this email." } },
  "Card declined": { data: '{ "retry_on": "Thursday" }', icon: "x", mail: { subject: "Your card didn’t work", text: "We’ll try again on Thursday. To fix it now, add another card.", button: "Update your card" } },
  "Booking tomorrow": { data: '{ "time": "10:00" }', icon: "cal", mail: { subject: "See you tomorrow at 10:00", text: "Can’t make it after all? Pick another time with the button.", button: "Change your booking" } },
} satisfies Record<string, { data: string; icon: IconName; mail: { subject: string; text: string; button?: string } }>;
type Moment = keyof typeof MOMENTS;
function Moments() {
  const [on, setOn] = useState<Moment>("Order paid");
  const m = MOMENTS[on];
  return (
    <Pan className="ft-pan">
      <Picks label="Moment" all={Object.keys(MOMENTS) as Moment[]} on={on} pick={setOn} />
      <div className="ft-two" aria-live="polite">
        <div className="tl">
          <Chip icon={m.icon} tone="b">
            {on}
          </Chip>
          <u className="on" />
          <Chip icon="code">{m.data}</Chip>
          <u className="on" />
          <Chip icon="check">Address checked</Chip>
          <u className="on" />
          <Chip icon="mail" tone="g">
            Delivered
          </Chip>
        </div>
        <Sample {...m.mail} />
      </div>
    </Pan>
  );
}

const PARTS = {
  Logo: [["Width", "120"], ["Align", "Left"], ["Link", "northwind.example"]],
  Heading: [["Size", "28"], ["Color", "Ink"], ["Weight", "Semibold"]],
  Text: [["Size", "16"], ["Line height", "1.5"], ["Uses", "{{first_name}}"]],
  Button: [["Color", "Signal"], ["Corners", "Round"], ["Link", "{{order_url}}"]],
} as const;
type PartName = keyof typeof PARTS;
const VIEWS = ["Desktop", "Phone"] as const;
function Editor() {
  const [part, setPart] = useState<PartName>("Button");
  const [view, setView] = useState<(typeof VIEWS)[number]>("Desktop");
  const block = (name: PartName, body: React.ReactNode) => (
    <button key={name} type="button" className={`bl ${name}`} aria-pressed={part === name} aria-label={`${name} block`} onClick={() => setPart(name)}>
      {body}
    </button>
  );
  return (
    <Pan className="ft-pan">
      <Picks label="View" all={VIEWS} on={view} pick={setView} />
      <div className="ed">
        <div className={`ab ${view}`}>
          {block("Logo", <><span className="av" /> <b>Northwind</b></>)}
          {block("Heading", "It’s on its way")}
          {block("Text", "Hi Ana, your order left our shop this morning. It should reach you on Friday.")}
          {block("Button", <span>Follow your parcel</span>)}
        </div>
        <div className="insp" aria-live="polite">
          <b>{part}</b>
          <dl>
            {PARTS[part].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Pan>
  );
}

const REPLY = `{
  "type": "email.replied",
  "data": {
    "email": "parcel-on-its-way",
    "to": "mia@example.com",
    "tags": [{ "name": "order", "value": "1042" }],
    "reply": {
      "from": "mia@example.com",
      "text": "Could you leave it with…",
      "auto": false,
      "verified": true
    }
  }
}`;
const Reply = () => (
  <Pan className="ft-pan">
    <div className="ft-two">
      <div className="th">
        <Sample subject="Your parcel comes on Friday" text="It’s on its way, Mia. Reply to this email if you need anything." />
        <Sample from="Mia" address="mia@example.com" subject="Re: Your parcel comes on Friday" text="Could you leave it with my neighbor at number 12? Thank you!" />
      </div>
      <Json code={REPLY} />
    </div>
  </Pan>
);

type Said = { kind: "answer" | "note"; text: string };
const WAYS = ["Answer", "Note"] as const;
/** What a click adds, so there's something to see without typing. */
const WORDS: Record<(typeof WAYS)[number], Said> = {
  Answer: { kind: "answer", text: "So sorry about that, Ana! A new mug leaves tomorrow." },
  Note: { kind: "note", text: "That’s the third one from this batch. I’ll ask the workshop." },
};
function InboxDemo() {
  const [way, setWay] = useState<(typeof WAYS)[number]>("Note");
  const [said, setSaid] = useState<Said[]>([]);
  const next = WORDS[way];
  const used = said.some((s) => s.kind === next.kind);
  return (
    <Pan className="ft-pan">
      <div className="ft-two">
        <div className="th">
          <Sample subject="Your order is on its way" text="It should reach you on Friday. Reply to this email if anything’s wrong." />
          <Sample from="Ana" address="ana@example.com" subject="Re: Your order is on its way" text="One mug arrived cracked. Could you send me a new one?" />
        </div>
        <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
          {said.map((s) => (
            <div key={s.kind} className={`border border-line p-4 text-[14px] leading-relaxed text-ink ${s.kind === "note" ? "bg-yellow-soft" : "bg-panel"}`}>
              <span className="mb-1 block font-mono text-[12px] text-muted">{s.kind === "note" ? "Note for your team" : "You, to ana@example.com"}</span>
              {s.text}
            </div>
          ))}
          <Picks label="Write" all={WAYS} on={way} pick={setWay} />
          <div className="border border-line bg-panel p-4 text-[14px] leading-relaxed text-body">{used ? (said.length === WAYS.length ? "All answered." : "Now try the other one.") : next.text}</div>
          <div className="pk">
            <button type="button" aria-pressed={false} disabled={used} onClick={() => setSaid([...said, next])}>
              {way === "Note" ? "Add note" : "Send"}
            </button>
            {said.length ? (
              <button type="button" aria-pressed={false} onClick={() => setSaid([])}>
                Start again
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </Pan>
  );
}

type Person = { name: string; plan: string; opened: number | null; city: string };
const PEOPLE: Person[] = [
  { name: "Ana Ruiz", plan: "Pro", opened: 3, city: "Lisbon" }, { name: "Sam Cole", plan: "Free", opened: 12, city: "Austin" }, { name: "Mia Berg", plan: "Pro", opened: 21, city: "Oslo" },
  { name: "Leo Hart", plan: "Pro", opened: null, city: "Austin" }, { name: "Noor Aziz", plan: "Free", opened: 45, city: "Lisbon" }, { name: "Kai Mori", plan: "Pro", opened: 8, city: "Austin" },
];
const MONTH = 30;
const CONDS: { words: string; fits: (p: Person) => boolean }[] = [
  { words: "Plan is Pro", fits: (p) => p.plan === "Pro" },
  { words: "Opened an email in the last 30 days", fits: (p) => p.opened !== null && p.opened <= MONTH },
  { words: "City is Austin", fits: (p) => p.city === "Austin" },
];
const MATCH = ["All of these", "Any of these"] as const;
function Segment() {
  const [on, setOn] = useState([true, true, false]);
  const [match, setMatch] = useState<(typeof MATCH)[number]>("All of these");
  const used = CONDS.filter((_, i) => on[i]);
  const fits = (p: Person) => (match === "All of these" ? used.every((c) => c.fits(p)) : used.some((c) => c.fits(p)));
  const count = used.length ? PEOPLE.filter(fits).length : 0;
  return (
    <Pan className="ft-pan">
      <div className="ft-two">
        <div className="sheet">
          <h3>People who match</h3>
          <Picks label="Match" all={MATCH} on={match} pick={setMatch} />
          <div className="cds">
            {CONDS.map((c, i) => (
              <button key={c.words} type="button" aria-pressed={on[i]} onClick={() => setOn(on.map((x, k) => (k === i ? !x : x)))}>
                <i>
                  <Icon name="check" />
                </i>
                {c.words}
              </button>
            ))}
          </div>
          <p className="mut" aria-live="polite">
            {used.length ? `${count} of ${PEOPLE.length} people` : "Turn on a condition"}
          </p>
        </div>
        <ul className="dns ppl">
          {PEOPLE.map((p) => (
            <li key={p.name} className={used.length && fits(p) ? "" : "out"}>
              <span>{p.name}</span>
              <span>{`${p.plan}, ${p.city}`}</span>
              <span>{p.opened === null ? "never opened" : `${p.opened} days ago`}</span>
            </li>
          ))}
        </ul>
      </div>
    </Pan>
  );
}

const COLS: [from: string, sample: string, to: string][] = [["Email Address", "ana@example.com", "Email"], ["First", "Ana", "First name"], ["Plan", "Pro", "{{plan}}"], ["Opted out", "No", "Unsubscribed"]];
const COL_AT = [300, 700, 1100, 1500, 2200];
function Import() {
  const box = useRef<HTMLUListElement>(null);
  const [lit] = useSteps(box, COL_AT);
  return (
    <Pan className="ft-pan">
      <div className="ft-two">
        <ul className="dns mp" ref={box}>
          {COLS.map(([from, sample, to], i) => (
            <li key={from}>
              <span>{from}</span>
              <span>{sample}</span>
              <span className={`stt ${i < lit ? "b" : ""}`}>{i < lit ? to : "Matching"}</span>
            </li>
          ))}
        </ul>
        <dl className={`nums ${lit < COL_AT.length ? "off" : ""}`}>
          {[["Added", "1,180"], ["Updated", "24"], ["Unsubscribed", "61"], ["Not an address", "3"]].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Pan>
  );
}

const ASKS = {
  "Thank first-time buyers": { subject: "Thank you for your first order", text: "Hi Ana, welcome to Northwind. We’re a small shop, so your order made our day.\n\nIt ships tomorrow, and we’ll write when it’s on its way.", button: "See your order" },
  "Make it shorter": { subject: "Thank you for your first order", text: "Hi Ana, your first order made our day. It ships tomorrow.", button: "See your order" },
  "Add a gift for next time": { subject: "Thank you, and a little something", text: "Hi Ana, your first order made our day. It ships tomorrow.\n\nNext time, use HELLO10 for 10% off.", button: "Save my code" },
};
type AskName = keyof typeof ASKS;
function Ai() {
  const names = Object.keys(ASKS) as AskName[];
  const [on, setOn] = useState<AskName>(names[0]!);
  const at = names.indexOf(on);
  return (
    <Pan className="ft-pan">
      <div className="ft-two">
        <div className="asks2" role="group" aria-label="Request">
          {names.map((n, i) => (
            <button key={n} type="button" aria-pressed={n === on} onClick={() => setOn(n)}>
              <span className="mut">{`Version ${i + 1}`}</span>
              {n}
            </button>
          ))}
          <Chip icon="retry">{at === names.length - 1 ? "Latest version" : `Version ${at + 1} of ${names.length}`}</Chip>
        </div>
        <div aria-live="polite">
          <Sample {...ASKS[on]} />
        </div>
      </div>
    </Pan>
  );
}

const EVENTS = {
  Delivered: { type: "email.delivered", extra: ['"delivered_at": "2026-12-15T10:00:05Z"'], tone: "g" },
  Clicked: { type: "email.clicked", extra: ['"clicked_at": "2026-12-15T10:06:41Z"'], tone: "b" },
  Bounced: { type: "email.bounced", extra: ['"bounce": "hard"'], tone: "r" },
  Complained: { type: "email.complained", extra: ['"complained_at": "2026-12-15T11:20:00Z"'], tone: "r" },
} satisfies Record<string, { type: string; extra: string[]; tone: Tone }>;
type EventName = keyof typeof EVENTS;
const TRIED: [string, Tone, string][] = [["Your server didn’t answer", "r", "10:00:05"], ["Tried again", "", "10:00:35"], ["Answered 200", "g", "10:00:35"]];
function Webhook() {
  const [on, setOn] = useState<EventName>("Delivered");
  const e = EVENTS[on];
  return (
    <Pan className="ft-pan">
      <Picks label="Event" all={Object.keys(EVENTS) as EventName[]} on={on} pick={setOn} />
      <div className="ft-two">
        <Json code={`{\n  "type": "${e.type}",\n  "data": {\n    "email": "order-receipt",\n    "to": "ana@example.com",\n    ${e.extra.join(",\n    ")},\n    "tags": [\n      { "name": "order", "value": "1042" }\n    ]\n  }\n}`} />
        <div className="sheet">
          <span className={`stt ${e.tone}`}>{e.type}</span>
          <ol className="evs">
            {TRIED.map(([text, tone, time]) => (
              <li key={text}>
                <span className={`stt ${tone}`}>{text}</span>
                <time>{time}</time>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Pan>
  );
}

const Smtp = ({ host }: { host: string }) => (
  <Pan className="ft-pan">
    <div className="ft-two">
      <div className="sheet">
        <h3>Outgoing mail</h3>
        <dl className="fm">
          {[["Host", `smtp.${host}`], ["Port", "465, SSL/TLS"], ["Username", "wordpress"], ["Password", "as_…  (an API key)"]].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="fig">
        <Hairline name="patch" walk="loop" />
      </div>
    </div>
  </Pan>
);

const NUMBERS: [string, string, string][] = [["Delivered", "98.6%", "1,187 of 1,204"], ["Opened", "41.2%", "489"], ["Clicked", "9.8%", "116"], ["Unsubscribed", "0.3%", "4"]];
const LINKS: [string, number][] = [["northwind.example/new-roast", 82], ["northwind.example/hours", 27], ["northwind.example/story", 14]];
const BLOCKS = 24;
const Results = () => (
  <Pan>
    <div className="rs">
      <dl className="nums">
        {NUMBERS.map(([k, v, n]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
            <dd className="mut">{n}</dd>
          </div>
        ))}
      </dl>
      <ul className="lks">
        {LINKS.map(([url, n]) => (
          <li key={url}>
            <span>{url}</span>
            <span>{n}</span>
            <span className="bm" aria-hidden="true">
              {Array.from({ length: BLOCKS }, (_, i) => (
                <i key={i} className={i < Math.round((n / LINKS[0]![1]) * BLOCKS) ? "on" : ""} />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  </Pan>
);

export function Demo({ id, app, host }: { id: DemoId; app: string; host: string }) {
  switch (id) {
    case "campaign": return <Campaign />;
    case "flow": return <FlowDemo />;
    case "event": return <EventDemo app={app} />;
    case "moments": return <Moments />;
    case "editor": return <Editor />;
    case "inbox": return <InboxDemo />;
    case "reply": return <Reply />;
    case "segment": return <Segment />;
    case "import": return <Import />;
    case "ai": return <Ai />;
    case "chat": return <ChatDemo />;
    case "code": return <Code app={app} host={host} />;
    case "webhook": return <Webhook />;
    case "smtp": return <Smtp host={host} />;
    case "logs": return <LogsDemo />;
    case "results": return <Results />;
    case "records": return <Records />;
    case "blocked": return <Blocked />;
    case "retry": return <Retry />;
  }
}
