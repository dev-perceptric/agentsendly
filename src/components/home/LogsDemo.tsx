"use client";

import { useState } from "react";
import { Chip, Sample } from "./parts";

// The real Logs screen (Logs in the app) with made-up emails, to try before signing up: filter it, open an email, see
// what happened to it. Nothing here is sent.

type State = "Clicked" | "Opened" | "Delivered" | "Bounced" | "Scheduled";
type Event = [time: string, text: string, tone: "" | "b" | "g" | "r"];
type Row = { id: string; state: State; to: string; name: string; time: string; mail: { subject: string; text: string; button?: string }; events: Event[] };
const TONE: Record<State, "" | "b" | "g" | "r"> = { Clicked: "b", Opened: "b", Delivered: "g", Bounced: "r", Scheduled: "" };

const ROWS: Row[] = [
  {
    id: "receipt", state: "Clicked", to: "ana@example.com", name: "Order receipt", time: "09:14",
    mail: { subject: "Your receipt for order 1042", text: "Thanks, Ana. We’re packing it now.\n\nTotal: $18.00", button: "View your order" },
    events: [["09:14:02", "Sent", ""], ["09:14:03", "Delivered", "g"], ["09:20:41", "Opened", "b"], ["09:20:55", "Clicked: View your order", "b"]],
  },
  {
    id: "code", state: "Delivered", to: "sam@example.com", name: "Sign-in code", time: "09:11",
    mail: { subject: "482913 is your code", text: "It works for 10 minutes. If you didn’t ask for it, you can ignore this email." },
    events: [["09:11:20", "Sent", ""], ["09:11:21", "Delivered", "g"]],
  },
  {
    id: "typo", state: "Bounced", to: "leo@nothwind.example", name: "Sign-in code", time: "09:02",
    mail: { subject: "771046 is your code", text: "It works for 10 minutes. If you didn’t ask for it, you can ignore this email." },
    events: [["09:02:10", "Sent", ""], ["09:02:12", "Bounced: no such mailbox", "r"], ["09:02:12", "Address blocked", ""]],
  },
  {
    id: "parcel", state: "Opened", to: "mia@example.com", name: "Parcel on its way", time: "08:47",
    mail: { subject: "Your parcel comes on Friday", text: "Sorry for the wait, Mia. It’s on its way again.", button: "Follow your parcel" },
    events: [["08:47:31", "Sent", ""], ["08:47:33", "Delivered", "g"], ["08:52:07", "Opened", "b"]],
  },
  {
    id: "invoice", state: "Delivered", to: "books@example.com", name: "Monthly invoice", time: "08:30",
    mail: { subject: "Your invoice for December", text: "It’s attached as a PDF. There’s nothing to pay by hand: we charge the card you saved." },
    events: [["08:30:00", "Sent with 1 file", ""], ["08:30:02", "Delivered", "g"]],
  },
  {
    id: "reminder", state: "Scheduled", to: "noor@example.com", name: "Booking reminder", time: "17:00",
    mail: { subject: "See you tomorrow at 10", text: "Can’t make it after all? Pick another time with the button.", button: "Change your booking" },
    events: [["08:12:44", "Set for 17:00 today", ""]],
  },
];
const FILTERS = ["All", "Delivered", "Opened", "Bounced", "Scheduled"] as const;
type Filter = (typeof FILTERS)[number];
// An opened email was delivered, and a clicked one was opened.
const IN: Record<Filter, State[]> = { All: [], Delivered: ["Delivered", "Opened", "Clicked"], Opened: ["Opened", "Clicked"], Bounced: ["Bounced"], Scheduled: ["Scheduled"] };

export function LogsDemo() {
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState(ROWS[0]!.id);
  const rows = ROWS.filter((r) => filter === "All" || IN[filter].includes(r.state));
  const cur = rows.find((r) => r.id === open) ?? rows[0]!;
  return (
    <div className="lgs">
      <div>
        <div className="lgf" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        {rows.map((r) => (
          <button key={r.id} type="button" className="lgr" aria-pressed={r.id === cur.id} onClick={() => setOpen(r.id)}>
            <span className={`stt ${TONE[r.state]}`}>{r.state}</span>
            <span>{r.to}</span>
            <span className="mut">{r.name}</span>
            <time>{r.time}</time>
          </button>
        ))}
      </div>
      <div className="cs" aria-live="polite">
        <div className="when">{cur.name}</div>
        <ol className="evs">
          {cur.events.map(([time, text, tone]) => (
            <li key={text}>
              <span className={`stt ${tone}`}>{text}</span>
              <time>{time}</time>
            </li>
          ))}
        </ol>
        <Sample {...cur.mail} />
        {cur.state === "Bounced" ? <Chip icon="block">Gets no more email until you unblock it</Chip> : null}
      </div>
    </div>
  );
}
