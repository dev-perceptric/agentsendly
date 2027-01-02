// The email that says someone answered: one for everything since the last one (mail.inbox_note_take in
// 012_log_inbox_topics.sql), sent by the worker's inbox_note job. What people wrote is a stranger's: it's shown as text,
// short, and without its links, since the email comes from us.

import { card, esc, first, FONT, INK, MUTED, systemMail, TEXT } from "../mail/kit.ts";
import type { MailParts } from "../mail/parts.ts";

export type NoteTalk = { id: string; who: string; subject: string; text: string; /** New answers in it. */ count: number };
export type NotePerson = { email: string; /** Conversations, the ones not listed too. */ total: number; conversations: NoteTalk[] };
export type NoteBatch = { workspace: string; ids: string[]; people: NotePerson[] };

const NAME = 60;
// A web address in what someone wrote. Matches "https://x.co/a" and "www.x.co"; rejects "x.co" alone, which many names have.
const LINK = /\b(?:https?:\/\/|www\.)\S+/gi;
const short = (s: string, max: number) => {
  const t = s.replace(LINK, "[link]").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
};
const n = (x: number) => x.toLocaleString("en-US");

export function noteEmail(p: NotePerson, workspace: string, base: string): MailParts {
  const root = base.replace(/\/$/, "");
  const one = p.total === 1 ? p.conversations[0] : undefined;
  const more = p.total - p.conversations.length;
  const list = p.conversations.map((c) => ({ who: short(c.who, NAME), line: short(c.text, one ? 400 : 140) || "No text", side: c.count > 1 ? `${n(c.count)} new` : "" }));
  const who = list[0]?.who ?? "";
  const talk = (x: (typeof list)[number]) =>
    card(
      `<div style="font-family:${FONT};font-size:14px;line-height:20px;font-weight:600;color:${INK};overflow-wrap:anywhere">${esc(x.who)}${x.side ? ` <span style="font-weight:400;color:${MUTED}">${esc(x.side)}</span>` : ""}</div><div style="margin-top:4px;font-family:${FONT};font-size:14px;line-height:21px;color:${TEXT};overflow-wrap:anywhere">${esc(x.line)}</div>`,
      "14px 16px",
    );
  const rest = more > 0 ? `And ${n(more)} more` : "";
  return systemMail({
    subject: one ? `${who} wrote back${one.subject ? `: ${short(one.subject, 80)}` : ""}` : `${n(p.total)} people wrote back`,
    preheader: one ? list[0]!.line : list.map((x) => x.who).join(", "),
    kicker: "Inbox",
    title: one ? `${first(who) || who} is waiting for an answer` : `${n(p.total)} conversations are waiting for an answer`,
    sub: `In the Inbox of ${workspace}.`,
    panel: "sky",
    visual: list.map(talk).join('<div style="height:8px;font-size:0;line-height:0">&nbsp;</div>') + (rest ? `<div style="padding-top:12px;font-family:${FONT};font-size:13px;line-height:19px;color:${MUTED}">${rest}</div>` : ""),
    body: "",
    button: one ? { label: "Open the conversation", url: `${root}/inbox/${one.id}` } : { label: "Open the Inbox", url: `${root}/inbox` },
    text: [...list.map((x) => `${x.who}: ${x.line}`), ...(rest ? [rest] : [])],
    foot: `You're receiving this email because you look after the Inbox of ${workspace} on AgentSendly. You can turn it off in the Inbox menu.`,
  });
}
