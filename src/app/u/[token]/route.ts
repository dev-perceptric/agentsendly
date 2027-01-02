import { textLimited } from "@/mail/lib/readLimited";
import { esc, readChoice, signedOff, type Info } from "@/mail/lib/email/choices";
import { readToken } from "@/mail/lib/email/track";
import { serviceClient } from "@/mail/lib/serviceClient";

// What someone wants to get: the page behind the unsubscribe and preferences links of an email.
//   POST with "List-Unsubscribe=One-Click": the mail app's one-click button (RFC 8058). Unsubscribes at once.
//   GET: a page with the choices. Opening it changes nothing, because mail filters open every link.
//   POST from that page: what the person pressed (readChoice). Unsubscribe is what a form with nothing else in it means.
// Coming back is here alone, for the person who has the email. Nothing for members, imports or the API does it.

function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>
:root{color-scheme:light dark;--paper:#faf9f6;--card:#ffffff;--ink:#17171a;--muted:#6b6b6b;--line:#e4e2dc;--line-strong:#d4d2cb;--hover:rgb(10 10 10/.04)}
@media (prefers-color-scheme:dark){:root{--paper:#0a0a0a;--card:#161616;--ink:#fafafa;--muted:#a3a3a3;--line:rgb(242 241 237/.1);--line-strong:rgb(242 241 237/.18);--hover:rgb(242 241 237/.06)}}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 "Hanken Grotesk",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:440px;margin:12vh auto 0;padding:0 16px 48px}
section{background:var(--card);border:1px solid var(--line);border-radius:4px;padding:28px}
h1{font:300 28px/1.15 ui-serif,Georgia,"Times New Roman",serif;margin:0 0 10px;letter-spacing:-.02em;overflow-wrap:anywhere}
p{margin:0 0 20px;color:var(--muted);overflow-wrap:anywhere}
form{display:flex;flex-wrap:wrap;gap:8px}
form+form{margin-top:20px;padding-top:20px;border-top:1px solid var(--line)}
fieldset{flex-basis:100%;border:0;margin:0 0 12px;padding:0}
legend{padding:0;margin-bottom:4px;font-weight:500}
label{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);cursor:pointer;overflow-wrap:anywhere}
label span span{display:block;color:var(--muted);font-size:14px}
input{width:18px;height:18px;margin:2px 0 0;flex:none;accent-color:#266df0}
button{font:inherit;font-size:13.5px;font-weight:500;min-height:36px;border-radius:999px;padding:0 16px;cursor:pointer;border:1px solid var(--line-strong);background:var(--card);color:var(--ink);transition:transform 140ms cubic-bezier(.2,.8,.2,1),opacity 140ms}
button:hover{background:var(--hover)}
button:active{transform:scale(.98)}
button.primary{background:var(--ink);border-color:var(--ink);color:var(--paper)}
button.primary:hover{background:#266df0;border-color:#266df0;color:#fff}
</style></head><body><main><section>${body}</section></main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
}

async function load(params: Promise<{ token: string }>) {
  const { token } = await params;
  let t: ReturnType<typeof readToken> = null;
  try {
    t = readToken(token);
  } catch {
    t = null;
  }
  return { token, message: t?.kind === "unsub" ? t.message : null };
}

const gone = () => page("Link not valid", `<h1>This link isn't valid</h1><p>Use the link in the newest email.</p>`, 404);
const failed = () => page("Something went wrong", `<h1>That didn't work</h1><p>Try again in a minute.</p>`, 500);

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token, message } = await load(params);
  const db = serviceClient();
  if (!message || !db) return gone();
  const { data } = await db.rpc("email_unsubscribe_info", { p_message: message });
  if (!data) return gone();
  const p = signedOff(data as Info, token);
  return page(p.title, p.body);
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token, message } = await load(params);
  const db = serviceClient();
  const body = (await textLimited(request, 20_000).catch(() => null)) ?? "";
  const form = new URLSearchParams(body);
  const oneClick = form.get("List-Unsubscribe") === "One-Click";
  if (!message || !db) return oneClick ? new Response("Not found", { status: 404 }) : gone();
  const c = oneClick ? ({ kind: "unsubscribe" } as const) : readChoice(form);
  const { data, error } =
    c.kind === "topics"
      ? await db.rpc("email_topics_set", { p_message: message, p_shown: c.shown, p_on: c.on })
      : c.kind === "back"
        ? await db.rpc("email_resubscribe", { p_message: message, p_sure: c.sure })
        : await db.rpc("email_unsubscribe", { p_message: message });
  if (error || !data) return oneClick ? new Response("Try again", { status: 500 }) : failed();
  if (oneClick) return new Response("Unsubscribed", { status: 200, headers: { "Content-Type": "text/plain" } });
  const { data: info } = await db.rpc("email_unsubscribe_info", { p_message: message });
  if (!info) return failed();
  const p = signedOff(info as Info, token, c.kind === "unsubscribe" ? "left" : c.kind === "topics" ? "saved" : data === "confirm" ? "confirm" : data === "blocked" ? "blocked" : "back");
  return page(p.title, p.body);
}
