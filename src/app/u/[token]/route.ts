import { textLimited } from "@/mail/lib/readLimited";
import { readToken } from "@/mail/lib/email/track";
import { serviceClient } from "@/mail/lib/serviceClient";

// Unsubscribe.
//   POST with "List-Unsubscribe=One-Click": the mail app's one-click button (RFC 8058). Unsubscribes at once.
//   GET: a page with the button. Opening it changes nothing, because mail filters open every link.
//   POST from that page: unsubscribes.

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(title: string, body: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>
:root{color-scheme:light dark;--paper:#faf9f6;--card:#ffffff;--ink:#17171a;--muted:#6b6b6b;--line:#e4e2dc;--line-strong:#d4d2cb;--hover:rgb(10 10 10/.04)}
@media (prefers-color-scheme:dark){:root{--paper:#0a0a0a;--card:#161616;--ink:#fafafa;--muted:#a3a3a3;--line:rgb(242 241 237/.1);--line-strong:rgb(242 241 237/.18);--hover:rgb(242 241 237/.06)}}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 "Hanken Grotesk",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:440px;margin:12vh auto 0;padding:0 16px}
section{background:var(--card);border:1px solid var(--line);border-radius:4px;padding:28px}
h1{font:300 28px/1.15 ui-serif,Georgia,"Times New Roman",serif;margin:0 0 10px;letter-spacing:-.02em}
p{margin:0 0 20px;color:var(--muted)}
form{display:flex;flex-wrap:wrap;gap:8px}
button{font:inherit;font-size:13.5px;font-weight:500;height:36px;border-radius:999px;padding:0 16px;cursor:pointer;border:1px solid var(--line-strong);background:var(--card);color:var(--ink);transition:transform 140ms cubic-bezier(.2,.8,.2,1),opacity 140ms}
button:hover{background:var(--hover)}
button:active{transform:scale(.98)}
button.primary{background:var(--ink);border-color:var(--ink);color:var(--paper)}
button.primary:hover{background:#266df0;border-color:#266df0;color:#fff}
</style></head><body><main><section>${body}</section></main></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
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

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token, message } = await load(params);
  const db = serviceClient();
  if (!message || !db) return gone();
  const { data } = await db.rpc("email_unsubscribe_info", { p_message: message });
  const info = data as { from: string | null; done: boolean } | null;
  if (!info) return gone();
  if (info.done) return page("Unsubscribed", `<h1>You're unsubscribed</h1><p>You won't get these emails anymore.</p>`);
  const from = info.from ? ` from ${esc(info.from)}` : "";
  return page("Unsubscribe", `<h1>Unsubscribe${from}</h1><p>You'll still get emails you need, like receipts and sign-in codes.</p><form method="post" action="/u/${esc(token)}"><button class="primary">Unsubscribe</button></form>`);
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { message } = await load(params);
  const db = serviceClient();
  const body = (await textLimited(request, 20_000).catch(() => null)) ?? "";
  const form = new URLSearchParams(body);
  const oneClick = form.get("List-Unsubscribe") === "One-Click";
  if (!message || !db) return oneClick ? new Response("Not found", { status: 404 }) : gone();
  const { data, error } = await db.rpc("email_unsubscribe", { p_message: message });
  if (error || !data) return oneClick ? new Response("Try again", { status: 500 }) : page("Something went wrong", `<h1>That didn't work</h1><p>Try again in a minute.</p>`, 500);
  if (oneClick) return new Response("Unsubscribed", { status: 200, headers: { "Content-Type": "text/plain" } });
  return page("Unsubscribed", `<h1>You're unsubscribed</h1><p>You won't get these emails anymore.</p>`);
}
