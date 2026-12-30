// The email an answer from the Inbox becomes: the person's words, the message it answers quoted under them, and the
// headers that keep both in one thread. Pure, so the tests read it.

import { splitQuote } from "./quote.ts";

export type Last = { from: string; from_name: string | null; subject: string; text: string; at: string; header_id: string | null; refs: string | null };
export type Answer = { subject: string; text: string; html: string; headers: Record<string, string> };

const SUBJECT_MAX = 300;
const QUOTE_MAX = 5000;
/** Mail programs read the last few; the header has to stay under 998 characters. */
const REFS_MAX = 900;
const MESSAGE_ID = /<[^<>\s]{1,300}>/g;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LINK = /https?:\/\/[^\s<>"]+/g;

/** Text as html: links open, line breaks stay. */
export function textHtml(text: string): string {
  let out = "";
  let at = 0;
  for (const m of text.matchAll(LINK)) {
    // A dot or a bracket after the address belongs to the sentence.
    const url = m[0].replace(/[.,;:!?)\]]+$/, "");
    out += `${esc(text.slice(at, m.index))}<a href="${esc(url)}">${esc(url)}</a>`;
    at = m.index + url.length;
  }
  return (out + esc(text.slice(at))).replace(/\r?\n/g, "<br>");
}

/** "Re: " once, whatever came before. */
export const answerSubject = (s: string) => `Re: ${s.replace(/\s+/g, " ").trim().replace(/^((re|aw|sv|antw|tr)\s*:\s*)+/i, "") || "your message"}`.slice(0, SUBJECT_MAX);

export function writeAnswer(words: string, last: Last | null, subject: string): Answer {
  const text = words.trim();
  const box = (inner: string) => `<div style="font:14px/1.6 -apple-system,Segoe UI,Arial,sans-serif;color:#1a1a1a">${inner}</div>`;
  if (!last) return { subject: answerSubject(subject), text, html: box(textHtml(text)), headers: {} };
  const said = splitQuote(last.text).body.slice(0, QUOTE_MAX);
  const day = new Date(last.at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const head = `On ${day}, ${(last.from_name || last.from).replace(/\s+/g, " ")} wrote:`;
  const id = last.header_id?.match(MESSAGE_ID)?.[0];
  const headers: Record<string, string> = {};
  if (id) {
    const refs: string[] = [id];
    for (const r of [...(last.refs?.match(MESSAGE_ID) ?? [])].reverse()) {
      if (r === id) continue;
      if (refs.join(" ").length + r.length + 1 > REFS_MAX) break;
      refs.unshift(r);
    }
    headers["In-Reply-To"] = id;
    headers.References = refs.join(" ");
  }
  return {
    subject: answerSubject(last.subject || subject),
    text: said ? `${text}\n\n${head}\n${said.split("\n").map((l) => `> ${l}`).join("\n")}` : text,
    html: box(textHtml(text) + (said ? `<br><br><div style="color:#6b7280">${esc(head)}<blockquote style="margin:8px 0 0;padding:0 0 0 12px;border-left:2px solid #d1d5db">${textHtml(said)}</blockquote></div>` : "")),
    headers,
  };
}
