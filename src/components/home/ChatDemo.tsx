"use client";

import { useEffect, useRef, useState } from "react";
import { onView, run, still } from "@/lib/pixels";
import { ToolLogo } from "../ToolLogo";
import { Chip, Icon, Sample, type IconName } from "./parts";

// The demo at the top of the homepage: someone asks Claude or ChatGPT, and the email shows beside it. Every ask is one the
// MCP server takes today (src/lib/api/mcpTools.ts). The page opens on a finished chat, so it reads at once and without
// JavaScript; then the others play, one round, until someone picks one or pauses it.

const APPS = ["Claude", "ChatGPT"] as const;
type App = (typeof APPS)[number];

type Ask = { name: string; ask: string; calls: string[]; answer: string; where: string; land: number; show: (lit: number) => React.ReactNode };
const off = (on: boolean) => (on ? "" : "off");
const BOUNCED: [time: string, text: string, tone: "" | "b" | "g" | "r", icon: IconName][] = [
  ["9:02 AM", "Sent", "", "send"],
  ["9:02 AM", "Bounced: no such mailbox", "r", "x"],
  ["9:02 AM", "Address blocked", "", "block"],
];

const ASKS: Ask[] = [
  {
    name: "Send an email",
    ask: "Send Ana the receipt for order 1042. It came to $18.",
    calls: ["List emails", "Send an email"],
    answer: "Sent. I used your order receipt with number 1042 and a total of $18. It was delivered a second later.",
    where: "In Ana’s inbox",
    land: 3,
    show: (lit) => (
      <>
        <div className={off(lit > 0)}>
          <Sample subject="Your receipt for order 1042" text={"Thanks, Ana. We’re packing it now.\n\nTotal: $18.00"} button="View your order" />
        </div>
        <div className="steps">
          {(
            [
              ["check", "Every field filled in", ""],
              ["send", "Sent from your domain", "b"],
              ["mail", "Delivered", "g"],
            ] as [IconName, string, "" | "b" | "g"][]
          ).map(([icon, text, tone], i) => (
            <Chip key={text} icon={icon} tone={tone} off={lit <= i}>
              {text}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
  {
    name: "Find out what happened",
    ask: "Leo says his sign-in code never came. What happened?",
    calls: ["List sends", "Get a send"],
    answer: "It bounced. The address has a typo, so that mailbox doesn’t exist: leo@nothwind.example. Fix it in his account and send a new code.",
    where: "What happened",
    land: 3,
    show: (lit) => (
      <>
        <p className="mut">Sign-in code to leo@nothwind.example</p>
        <div className="steps">
          {BOUNCED.map(([time, text, tone, icon], i) => (
            <Chip key={text} icon={icon} tone={tone} off={lit <= i}>
              {time} {text}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
  {
    name: "Send a few at once",
    ask: "Tell the 3 people with a delayed parcel that it now comes on Friday.",
    calls: ["List emails", "Send several emails"],
    answer: "Done: 3 emails, each with that person’s name and the new day. All of them were delivered.",
    where: "Your last sends",
    land: 4,
    show: (lit) => (
      <>
        <Sample subject="Your parcel comes on Friday" text={"Sorry for the wait, Mia. It’s on its way again."} button="Follow your parcel" />
        <div className="steps">
          {["mia@example.com", "sam@example.com", "noor@example.com"].map((to, i) => (
            <Chip key={to} icon="mail" tone="g" off={lit <= i + 1}>
              {to}
            </Chip>
          ))}
        </div>
      </>
    ),
  },
];

// When each part of a chat happens, in milliseconds. The ask is typed first, whatever its length.
const TYPED = 1700;
const SENT = TYPED + 350;
const CALL = 700;
const LAND = 260;
const REST = 5200;
const callAt = (i: number) => SENT + 500 + i * CALL;
const landAt = (a: Ask) => callAt(a.calls.length);
const answerAt = (a: Ask) => landAt(a) + a.land * LAND + 200;
const ENDED = 1e9;

export function ChatDemo() {
  const [app, setApp] = useState<App>("Claude");
  const [on, setOn] = useState(0);
  const [t, setT] = useState(ENDED);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const clock = useRef(0);
  // How many more chats play by themselves. Picking one yourself ends the round.
  const more = useRef(ASKS.length);
  const at = useRef(0);

  useEffect(() => {
    const stop = onView(box.current!, (v) => {
      seen.current = v;
    });
    // Time to read the finished chat before the next one starts.
    const wait = still() ? undefined : setTimeout(() => {
      clock.current = answerAt(ASKS[0]!) + 1500;
      setPlaying(true);
    }, 1500);
    return () => {
      stop();
      clearTimeout(wait);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    return run((_, dt) => {
      if (!seen.current) return;
      clock.current += dt;
      const end = answerAt(ASKS[at.current]!);
      if (clock.current > end + REST) {
        if (more.current <= 0) {
          setPlaying(false);
          return;
        }
        more.current--;
        at.current = (at.current + 1) % ASKS.length;
        clock.current = 0;
        setOn(at.current);
      }
      // Nothing changes while a finished chat rests, so nothing is drawn.
      setT(clock.current > end ? ENDED : clock.current);
    });
  }, [playing]);

  const play = (i: number) => {
    at.current = i;
    more.current = 0;
    setOn(i);
    if (still()) return setT(ENDED);
    clock.current = 0;
    setT(0);
    setPlaying(true);
  };
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (t === ENDED) return play(on);
    setPlaying(true);
  };

  const a = ASKS[on]!;
  const typing = t < SENT;
  const chars = [...a.ask];
  const typed = typing ? chars.slice(0, Math.ceil((Math.min(t, TYPED) / TYPED) * chars.length)).join("") : "";
  const lit = Math.max(0, Math.min(a.land, Math.floor((t - landAt(a)) / LAND) + 1));
  return (
    <div className="demo" ref={box}>
      <div className="dbar">
        <div className="per" role="group" aria-label="App">
          {APPS.map((x) => (
            <button key={x} type="button" aria-pressed={x === app} onClick={() => setApp(x)}>
              <ToolLogo name={x} />
              {x}
            </button>
          ))}
        </div>
        <div className="asks" role="group" aria-label="What to ask">
          {ASKS.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === on} onClick={() => play(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <button type="button" className="cp" aria-label={playing ? "Pause the demo" : "Play the demo"} title={playing ? "Pause" : "Play"} onClick={toggle}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
      </div>
      <div className="dwin">
        <div className={`chat ${app === "Claude" ? "cl" : ""}`}>
          <div className="msgs">
            <p className={`me ${off(!typing)}`}>{a.ask}</p>
            <div className="ai">
              <span className={`face ${off(t >= SENT + 200)}`}>
                <ToolLogo name={app} />
              </span>
              <div>
                {a.calls.map((c, i) => (
                  <div key={c} className={`call ${off(t >= callAt(i))}`}>
                    <Icon name={t >= callAt(i + 1) ? "check" : "clock"} />
                    <b>AgentSendly</b>
                    {c}
                  </div>
                ))}
                <p className={off(t >= answerAt(a))}>{a.answer}</p>
              </div>
            </div>
          </div>
          <div className="box" aria-hidden="true">
            {typing ? (
              <span>
                {typed}
                <i />
              </span>
            ) : (
              <span className="mut">Message {app}</span>
            )}
            <b className={typed ? "on" : ""}>
              <Icon name="up" />
            </b>
          </div>
        </div>
        <div className="lands">
          <div className="lh">
            <span>{a.where}</span>
            <span className="mut">in AgentSendly</span>
          </div>
          <div className="lb">{a.show(lit)}</div>
        </div>
      </div>
    </div>
  );
}
