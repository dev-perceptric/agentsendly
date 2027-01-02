import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicUrl } from "./lib/publicUrl";
import { sessionClaims } from "./lib/jwt";
import { SEEN_COOKIE, SEEN_SECONDS } from "./lib/welcomeRules";

// Keeps the Supabase session fresh and sends signed-out people to /login. Invites, the docs, the blog, the feature pages, pricing, and the links in emails
// (/u unsubscribes, /o counts an open, /c follows a link) open signed out. /mfa and /mfa/setup need a session at any level; getCtx (src/lib/session.ts)
// decides who has to go there. The privacy policy and the terms open for everyone. The homepage is for people who are signed out; everyone else lands on their emails.
const OPEN = ["/login", "/signup", "/reset", "/auth/", "/secure/", "/l/", "/invite/", "/docs", "/blog", "/features", "/pricing", "/u/", "/o/", "/c/", "/.well-known/"];

// The pages that need an account. Anything that's neither here nor open doesn't exist, so it gets a real 404 and not a
// sign-in form (tests/welcome.test.ts checks both lists against src/app).
const PRIVATE = ["/audience", "/automations", "/blocked", "/campaigns", "/devices", "/domains", "/emails", "/inbox", "/keys", "/logs", "/mfa", "/oauth", "/settings", "/webhooks", "/welcome"];
/** Whether a path is part of the app behind the sign-in. */
export const isPrivate = (path: string) => PRIVATE.some((p) => path === p || path.startsWith(`${p}/`));

const HOME = "/emails";
const site = () => process.env.APP_URL || "http://localhost:3000";

/** Only paths on this site, so a link can't send someone elsewhere after signing in. Browsers drop tabs and line
 * breaks from addresses and read "\\" as "/", so "/\t/evil.com" would leave: anything with those is refused, and
 * what's left must resolve to this site's own origin. */
export function safeNext(v: string | null | undefined): string {
  if (!v || v.length > 2000 || !v.startsWith("/") || /[\u0000-\u0020\u007f-\u009f\\]/.test(v) || /^\/[/\\]/.test(v)) return HOME;
  // Encoded slashes and backslashes right after the first one ("/%2F/evil.com") read as another site in some places.
  if (/^\/%(2f|5c)/i.test(v)) return HOME;
  try {
    const base = new URL(site());
    const u = new URL(v, base);
    if (u.origin !== base.origin) return HOME;
    return u.pathname + u.search + u.hash;
  } catch {
    return HOME;
  }
}

/** The `?next=` that brings someone back to the page they opened, with its parameters, once they're signed in (an app's
 *  OAuth request too). Empty for the page everyone lands on, and for a path safeNext wouldn't follow. */
export function nextOf(path: string, search: string): string {
  const q = new URLSearchParams(search);
  // Next.js adds this to its own requests for a page.
  q.delete("_rsc");
  const to = search && q.size ? `${path}?${q}` : path;
  return to === HOME || safeNext(to) === HOME ? "" : `?next=${encodeURIComponent(to)}`;
}

/** Set on every request the proxy sees (PATH_HEADER in src/lib/session.ts), replacing any a visitor sent: the path
 *  being opened, so the two-factor step in getCtx can bring people back to it. */
const PATH_HEADER = "x-agentsendly-path";

export async function proxy(request: NextRequest) {
  request.headers.set(PATH_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  let response = NextResponse.next({ request });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Refreshes the session when it has expired, then checks the token here with SUPABASE_JWT_SECRET (src/lib/jwt.ts),
  // so a page doesn't wait on a round trip to Supabase Auth.
  const user = await sessionClaims(sb);
  const path = request.nextUrl.pathname;
  const open = path === "/" || path === "/privacy" || path === "/terms" || OPEN.some((p) => path === p || path.startsWith(p));
  if (!user && !open && isPrivate(path)) {
    const url = publicUrl("/login", request.headers);
    url.search = nextOf(path, request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (user && (path === "/" || path === "/login" || path === "/signup")) {
    const url = publicUrl(safeNext(request.nextUrl.searchParams.get("next")), request.headers);
    return NextResponse.redirect(url);
  }
  // The first steps were seen: Emails opens as usual for a while (src/lib/welcome.ts).
  if (user && path === "/welcome") response.cookies.set(SEEN_COOKIE, "1", { path: "/", maxAge: SEEN_SECONDS, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return response;
}

// OAuth returns, API routes for jobs and static files skip the check.
export const config = {
  matcher: ["/((?!api/|integrations/|_next/|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
