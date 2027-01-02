import { createHash, timingSafeEqual } from "node:crypto";
import { adminClient } from "@/lib/supabase/server";
import { MACHINE, VERSION } from "@/lib/opsdb";
import { healthOf, sendingOf, type WorkerHealth } from "@/lib/ops";

export const dynamic = "force-dynamic";

// Same switch as src/instrumentation.ts: does this server run the publisher?
const runs = () => process.env.RUN_JOBS !== "0" && !!process.env.SUPABASE_SERVICE_ROLE_KEY && !!process.env.TOKEN_KEY;

/**
 * For an outside uptime monitor: the database, this server's runner, and whether email goes out (the worker is alive,
 * nothing waits long, Amazon lets us send). `?for=web` leaves email out. Docker asks that one: the site stays up while
 * the worker is down.
 */
async function check(req: Request) {
  const web = new URL(req.url).searchParams.get("for") === "web";
  const db = adminClient();
  const [runner, mail] = await Promise.all([
    db.from("runner_beats").select("beat_at").eq("machine", MACHINE).abortSignal(AbortSignal.timeout(2000)).maybeSingle().then((r) => r, (error: Error) => ({ data: null, error })),
    web ? null : db.schema("mail").rpc("worker_health").abortSignal(AbortSignal.timeout(2000)).then((r) => r, (error: Error) => ({ data: null, error })),
  ]);
  const beatAt = runner.data?.beat_at ? new Date(runner.data.beat_at as string) : null;
  const h = healthOf({ db: !runner.error, runs: runs(), beatAt, version: VERSION });
  if (web) return h;
  const sending = sendingOf(mail?.error ? null : (mail?.data as WorkerHealth | null));
  const ok = h.body.ok && sending.ok;
  return { status: ok ? 200 : 503, body: { ...h.body, ok, sending } };
}

// Everyone sees only { ok }; the database, runner and version need `Authorization: Bearer <HEALTH_TOKEN>`.
const digest = (v: string) => createHash("sha256").update(v).digest();
function detailed(req: Request) {
  const token = process.env.HEALTH_TOKEN;
  const m = /^Bearer\s+(\S+)$/i.exec((req.headers.get("authorization") ?? "").trim());
  return !!token && !!m && timingSafeEqual(digest(m[1]), digest(token));
}

export async function GET(req: Request) {
  const h = await check(req);
  return Response.json(detailed(req) ? h.body : { ok: h.body.ok }, { status: h.status, headers: { "Cache-Control": "no-store" } });
}

export async function HEAD(req: Request) {
  const h = await check(req);
  return new Response(null, { status: h.status, headers: { "Cache-Control": "no-store" } });
}
