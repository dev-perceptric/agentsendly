import "server-only";
import { adminClient } from "./supabase/server";

/** The app's own slow work (runner.ts). Emails have a queue of their own (mail.jobs, run by worker/). */
export type JobKind = "workspace_delete" | "data_export";

export async function enqueue(kind: JobKind, payload: Record<string, unknown>, runAfter = new Date()) {
  const { error } = await adminClient().from("jobs").insert({ kind, payload, run_after: runAfter.toISOString() });
  if (error) throw new Error(error.message);
}
