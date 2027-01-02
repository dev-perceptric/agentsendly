// Whether this worker is doing its work. It writes a beat to the database every 15 seconds (mail.worker_beat), which
// /api/health reads. Its own /health, which Docker and a deploy look at, is true only while those beats get through.
import { createServer, type Server } from "node:http";

export const BEAT_MS = 15_000;
const STALE_MS = 90_000;
/** With no beat this long something is stuck for good, so the worker stops and Docker starts it again. */
export const GIVE_UP_MS = 300_000;

export class Beat {
  private last: number | null = null;
  private readonly since: number;
  private readonly now: () => number;
  constructor(now: () => number = Date.now) {
    this.now = now;
    this.since = now();
  }
  ok() {
    this.last = this.now();
  }
  state(): { ok: boolean; giveUp: boolean; lastBeatSecondsAgo: number | null } {
    const t = this.now();
    return {
      ok: this.last !== null && t - this.last <= STALE_MS,
      giveUp: t - (this.last ?? this.since) > GIVE_UP_MS,
      lastBeatSecondsAgo: this.last === null ? null : Math.round((t - this.last) / 1000),
    };
  }
}

/** Answers /health with what `say` says: 200 when ok, else 503. */
export function healthServer(port: number, say: () => { ok: boolean } & Record<string, unknown>): Server {
  return createServer((_req, res) => {
    const body = say();
    res.writeHead(body.ok ? 200 : 503, { "content-type": "application/json" }).end(JSON.stringify(body));
  }).listen(port, "0.0.0.0");
}
