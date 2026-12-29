import "server-only";
import { adminClient } from "./supabase/server";
import { appUrl } from "./appUrl";
import { mailReady, sendSystemMail } from "./systemMail";

export { mailReady } from "./systemMail";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** An email in the house style, with the logo on top. It's a picture, hosted with the app: mail apps don't draw SVG. */
function html(title: string, body: string, button: string, href: string) {
  return `<div style="font-family:Inter,Helvetica,Arial,sans-serif;color:#130F0C;max-width:520px">
<p><img src="${appUrl()}/brand/wordmark-light@2x.png" width="148" height="24" alt="AgentSendly" style="display:block;border:0;width:148px;height:auto"></p>
<h1 style="font-family:Commissioner,'Helvetica Neue',Arial,sans-serif;font-size:28px;line-height:1.15;font-weight:600;letter-spacing:-0.03em">${esc(title)}</h1>
<p style="font-size:14px;color:#6B6560;line-height:1.5;white-space:pre-line">${esc(body)}</p>
<p><a href="${href}" style="display:inline-block;background:#130F0C;color:#FFFFFF;border-radius:999px;padding:12px 22px;text-decoration:none;font-size:14px">${esc(button)}</a></p>
</div>`;
}

/** The email addresses of these users (skips anyone without one). */
export async function emailsOf(userIds: string[]) {
  const db = adminClient();
  const emails: string[] = [];
  for (const id of [...new Set(userIds)]) {
    const { data } = await db.auth.admin.getUserById(id);
    if (data.user?.email) emails.push(data.user.email);
  }
  return emails;
}

/** One email in the house style: a title, a line and a button. One for each address, so nobody sees anyone else's.
 *  True when someone got it. Never throws. */
export async function sendEmail(to: string[], subject: string, mail: { title: string; body: string; button: string; href: string }) {
  if (!mailReady() || !to.length) return false;
  const text = [mail.title, mail.body, `${mail.button}: ${mail.href}`].join("\n\n");
  const built = html(mail.title, mail.body, mail.button, mail.href);
  const done = await Promise.allSettled([...new Set(to)].map((one) => sendSystemMail({ to: one, subject, html: built, text })));
  for (const d of done) if (d.status === "rejected") console.error("mail:", d.reason instanceof Error ? d.reason.message : d.reason);
  return done.some((d) => d.status === "fulfilled");
}
