// The page behind an unsubscribe link: what it says and which buttons it has, for someone who gets the emails, has left,
// or just pressed something. Every change is a button in a form, so a mail filter that opens the link changes nothing. Pure.

import { isUuid } from "../uuid.ts";

export type ChoiceTopic = { id: string; name: string; description: string; on: boolean };
/** What mail.email_unsubscribe_info answers. */
export type Info = { from: string | null; /** Half hidden. */ to: string; done: boolean; /** What the email was about. */ topic: string | null; topics: ChoiceTopic[] };
export type Choice = { kind: "unsubscribe" } | { kind: "back"; sure: boolean } | { kind: "topics"; shown: string[]; on: string[] };
/** What just happened; nothing when they only opened the page. */
export type Just = "left" | "back" | "saved" | "confirm" | "blocked";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** What the person pressed. Anything unknown is the unsubscribe the link is for. */
export function readChoice(form: URLSearchParams): Choice {
  const what = form.get("do");
  if (what === "back") return { kind: "back", sure: form.get("sure") === "yes" };
  if (what === "topics") return { kind: "topics", shown: form.getAll("shown").filter(isUuid), on: form.getAll("on").filter(isUuid) };
  return { kind: "unsubscribe" };
}

export function signedOff(i: Info, token: string, just?: Just): { title: string; body: string } {
  const to = `/u/${esc(token)}`;
  const from = i.from ? ` from ${esc(i.from)}` : "";
  const hidden = (k: string, v: string) => `<input type="hidden" name="${k}" value="${esc(v)}">`;
  const form = (inner: string) => `<form method="post" action="${to}">${inner}</form>`;
  const back = (label: string, sure = false) => form(`${hidden("do", "back")}${sure ? hidden("sure", "yes") : ""}<button${sure ? ' class="primary"' : ""}>${label}</button>`);
  const say = (title: string, line: string, rest = "") => ({ title, body: `<h1>${title}</h1><p>${line}</p>${rest}` });
  const topics = () =>
    i.topics.length
      ? form(
          `${hidden("do", "topics")}<fieldset><legend>What you get</legend>${i.topics
            .map(
              (t) =>
                `${hidden("shown", t.id)}<label><input type="checkbox" name="on" value="${esc(t.id)}"${t.on ? " checked" : ""}><span>${esc(t.name)}${t.id === i.topic ? "<span>The email you came from</span>" : ""}${t.description ? `<span>${esc(t.description)}</span>` : ""}</span></label>`,
            )
            .join("")}</fieldset><button class="primary">Save</button>`,
        )
      : "";

  if (just === "confirm") return say(`Get emails${from} again?`, `They'll go to ${esc(i.to)}.`, back("Yes, subscribe me", true));
  if (just === "blocked") return say("This can't be turned on here", `This address is blocked${from}, so ask them to write to you again.`);
  if (i.done) return say("You're unsubscribed", just === "left" ? "You won't get these emails anymore. Pressed it by mistake?" : "You won't get these emails anymore.", back(just === "left" ? "Undo" : "Subscribe again"));
  if (just === "left") return say("You're unsubscribed", "You won't get these emails anymore.");
  const all = (primary: boolean) => form(`<button${primary ? ' class="primary"' : ""}>${i.topics.length ? "Unsubscribe from everything" : "Unsubscribe"}</button>`);
  if (just === "back") return say("You're subscribed", `Emails${from} go to ${esc(i.to)} again.`, topics());
  if (just === "saved") return say("Saved", "This is what you get from now on.", topics() + all(false));
  return i.topics.length
    ? say(`Your emails${from}`, "Keep what you like and turn off the rest. You'll still get emails you need, like receipts and sign-in codes.", topics() + all(false))
    : say(`Unsubscribe${from}`, "You'll still get emails you need, like receipts and sign-in codes.", all(true));
}
