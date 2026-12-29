// What AgentSendly keeps and for how long, and the order a workspace is deleted in. Free of Supabase so tests run it.
// - Finished jobs and server errors are kept 2 days. Backups hold a copy up to 7 days longer (ops/backup.sh). The
//   privacy policy (src/app/privacy) shows these times. The hourly upkeep deletes what's older (prune.ts). What emails
//   keep is in the mail schema's own daily job (transactional_daily).
// - Deleting a workspace cancels its subscription first (a failure retries the job, so nobody is billed for a workspace
//   that's gone), then takes its sending domains off Amazon SES, then deletes its files, and only then its rows, which
//   takes everything else with them.

const DAY = 24 * 3600000;

export const RETENTION = {
  jobsDoneDays: 2,
  errorsDays: 2,
  /** A workspace deletion still not finished after this long is queued again. */
  deleteRetryMs: DAY,
};

/** Everything older than these times is deleted. */
export function cutoffs(now = new Date()) {
  const t = now.getTime();
  return {
    jobsDone: new Date(t - RETENTION.jobsDoneDays * DAY),
    stuckDelete: new Date(t - RETENTION.deleteRetryMs),
  };
}

const before = (at: string | Date | null | undefined, cut: Date) => at != null && new Date(at).getTime() < cut.getTime();

/** The same rules as the deletes in prune.ts, one row at a time. */
export const expired = {
  /** Waiting or running jobs never go. */
  job: (r: { done_at: string | Date | null }, now = new Date()) => before(r.done_at, cutoffs(now).jobsDone),
};

export type DeleteSteps = {
  /** False once the workspace is gone (a repeat of a finished job). */
  exists: () => Promise<boolean>;
  /** Cancels the Stripe subscription. Throws to retry. */
  cancelBilling: () => Promise<void>;
  /** Queues taking its sending domains off Amazon SES. */
  domains: () => Promise<number>;
  /** Every stored file of the workspace. */
  files: () => Promise<string[]>;
  removeFiles: (paths: string[]) => Promise<void>;
  /** Deletes the workspace row; the rest goes with it. */
  deleteRows: () => Promise<void>;
};

export const FILE_BATCH = 100;

/** Deletes a workspace in the order above. Safe to run again after a failure part way. */
export async function deleteWorkspaceWith(s: DeleteSteps): Promise<{ deleted: boolean; domains: number; files: number }> {
  if (!(await s.exists())) return { deleted: false, domains: 0, files: 0 };
  await s.cancelBilling();
  const domains = await s.domains();
  const paths = [...new Set(await s.files())];
  for (let i = 0; i < paths.length; i += FILE_BATCH) await s.removeFiles(paths.slice(i, i + FILE_BATCH));
  await s.deleteRows();
  return { deleted: true, domains, files: paths.length };
}

export type AccountWorkspace = { workspaceId: string; name: string; role: string; members: number; owners: number };

/**
 * Deleting an account: refused while the person owns a workspace that others still use and no other owner would be
 * left to run it. Workspaces where they're the only member are deleted with the account.
 */
export function accountPlan(ws: AccountWorkspace[]): { blockedBy: string[]; deleteWorkspaces: string[]; leave: string[] } {
  const blockedBy = ws.filter((w) => w.role === "owner" && w.members > 1 && w.owners <= 1).map((w) => w.name);
  const deleteWorkspaces = ws.filter((w) => w.members <= 1).map((w) => w.workspaceId);
  const leave = ws.filter((w) => w.members > 1).map((w) => w.workspaceId);
  return { blockedBy, deleteWorkspaces, leave };
}
