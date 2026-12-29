import "server-only";
import { hostname } from "node:os";
import { adminClient } from "./supabase/server";
import { runDataExport } from "./exports";
import { BEAT_LINE_MS, logLine, runnerLine } from "./logLines";
import { HeldJobs, keepHeld, onePerPeriod } from "./ops";
import { beat, cleanupOps, opsStore, trackError } from "./opsdb";
import { pruneOld } from "./prune";
import { runWorkspaceDelete } from "./workspaceDelete";

// The app's own background work, inside the web server: deleting workspaces, data exports and hourly tidying. Several
// servers can run it: jobs are claimed with a lock in SQL, and the hourly work goes to whichever server takes that
// hour's turn (ops.ts). Emails never go out from here: worker/ sends them.

type Job = { id: number; kind: string; payload: Record<string, string>; attempts: number; max_attempts: number };

const WORKER = `${hostname()}:${process.pid}`;
const RUN: Record<string, (payload: Record<string, string>) => Promise<void>> = { workspace_delete: runWorkspaceDelete, data_export: runDataExport };
const FIRST_WAIT_MS = 60_000;
const MAX_WAIT_MS = 6 * 3600_000;

async function runJob(job: Job) {
  const jobs = adminClient().from("jobs");
  try {
    const run = RUN[job.kind];
    if (!run) throw new Error(`Unknown job: ${job.kind}`);
    await run(job.payload);
    await jobs.update({ done_at: new Date().toISOString(), locked_at: null, last_error: null }).eq("id", job.id);
  } catch (e) {
    const msg = (e instanceof Error ? e.message : String(e)).slice(0, 500);
    void trackError(e, `runner: ${job.kind}`);
    const wait = Math.min(FIRST_WAIT_MS * 2 ** (job.attempts - 1), MAX_WAIT_MS);
    const over = job.attempts >= job.max_attempts;
    await jobs.update(over ? { done_at: new Date().toISOString(), locked_at: null, last_error: msg } : { run_after: new Date(Date.now() + wait).toISOString(), locked_at: null, last_error: msg }).eq("id", job.id);
  }
}

/** One claim, run one after another; a round never starts while the last one is going. */
function loop(claim: "claim_jobs" | "claim_export_jobs", n: number, held: HeldJobs) {
  let busy = false;
  return async () => {
    if (busy) return;
    busy = true;
    try {
      const { data, error } = await adminClient().rpc(claim, { worker: WORKER, n });
      if (error) throw new Error(error.message);
      const jobs = (data ?? []) as Job[];
      held.hold(jobs.map((j) => j.id));
      for (const j of jobs) {
        await runJob(j);
        held.release(j.id);
      }
    } catch (e) {
      console.error(`runner ${claim}:`, e instanceof Error ? e.message : e);
      void trackError(e, `runner: ${claim}`);
    } finally {
      held.clear();
      busy = false;
    }
  };
}

let started = false;

export function startRunner() {
  if (started) return;
  started = true;
  const held = new HeldJobs();
  // Exports run on their own claim, one at a time, so a big one never holds up a deletion.
  const heldExports = new HeldJobs();
  setInterval(loop("claim_jobs", 5, held), 15_000);
  setInterval(loop("claim_export_jobs", 1, heldExports), 20_000);
  const hourly = () =>
    onePerPeriod(opsStore, "upkeep", 3300, 7200, WORKER, async () => {
      await cleanupOps();
      await pruneOld();
    }).catch((e) => {
      console.error("upkeep:", e instanceof Error ? e.message : e);
      void trackError(e, "runner: upkeep");
    });
  setInterval(hourly, 300_000);
  setTimeout(hourly, 30_000);
  setInterval(() => void keepHeld(opsStore, held, WORKER).then(() => keepHeld(opsStore, heldExports, WORKER)), 60_000);
  const bootedAt = new Date();
  const alive = () => beat(bootedAt).catch((e) => console.error("beat:", e instanceof Error ? e.message : e));
  setInterval(alive, 60_000);
  void alive();
  console.log(`runner started on ${WORKER}`);
  logLine(runnerLine("start"));
  setInterval(() => logLine(runnerLine("beat")), BEAT_LINE_MS);
}
