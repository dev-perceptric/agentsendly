// Retention and deletion tests. They prove: finished jobs go at their keep time and unfinished ones never do; deleting a
// workspace takes its sending domains and files before its rows, and stops before anything else when the subscription
// can't be cancelled; and account deletion is refused while the person alone runs a workspace others use.
// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { accountPlan, deleteWorkspaceWith, expired, type DeleteSteps } from "../src/lib/retention";

const NOW = new Date("2026-11-13T12:00:00Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const DAY = 86400000;

test("finished jobs go after 2 days; waiting or running jobs never do", () => {
  assert.equal(expired.job({ done_at: ago(DAY) }, NOW), false);
  assert.equal(expired.job({ done_at: ago(2 * DAY + 1000) }, NOW), true);
  assert.equal(expired.job({ done_at: null }, NOW), false);
});

/** A fake workspace: records the order steps ran in. */
function fakeSteps(o: { domains: number; files: string[]; failBilling?: number; gone?: boolean }) {
  const log: string[] = [];
  let billingFails = o.failBilling ?? 0;
  let rows = !o.gone;
  const steps: DeleteSteps = {
    exists: async () => rows,
    cancelBilling: async () => {
      log.push("billing");
      if (billingFails-- > 0) throw new Error("Stripe is busy");
    },
    domains: async () => {
      log.push("domains");
      return o.domains;
    },
    files: async () => o.files,
    removeFiles: async (paths) => {
      log.push(`files:${paths.length}`);
    },
    deleteRows: async () => {
      log.push("rows");
      rows = false;
    },
  };
  return { steps, log };
}

test("deleting a workspace takes its domains, then files, then rows", async () => {
  const files = Array.from({ length: 250 }, (_, i) => `w1/${i}.png`);
  const { steps, log } = fakeSteps({ domains: 2, files: [...files, "w1/0.png"] });
  const r = await deleteWorkspaceWith(steps);
  assert.deepEqual(log, ["billing", "domains", "files:100", "files:100", "files:50", "rows"]);
  assert.deepEqual(r, { deleted: true, domains: 2, files: 250 });
});

test("when the subscription can't be cancelled nothing is deleted, and the retry finishes it", async () => {
  const { steps, log } = fakeSteps({ domains: 1, files: ["w1/a.png"], failBilling: 1 });
  await assert.rejects(deleteWorkspaceWith(steps), /Stripe is busy/);
  assert.deepEqual(log, ["billing"]);
  await deleteWorkspaceWith(steps);
  assert.deepEqual(log, ["billing", "billing", "domains", "files:1", "rows"]);
  // A repeat after it finished does nothing.
  const again = await deleteWorkspaceWith(steps);
  assert.equal(again.deleted, false);
  assert.equal(log.length, 5);
});

test("a failure removing files leaves the rows, so the retry still knows what to delete", async () => {
  const { steps, log } = fakeSteps({ domains: 0, files: ["w1/a.png"] });
  steps.removeFiles = async () => {
    log.push("files");
    throw new Error("storage busy");
  };
  await assert.rejects(deleteWorkspaceWith(steps), /storage busy/);
  assert.equal(log.includes("rows"), false);
});

test("an account can't be deleted while its person alone runs a workspace others use", () => {
  const p = accountPlan([
    { workspaceId: "solo", name: "Solo", role: "owner", members: 1, owners: 1 },
    { workspaceId: "team", name: "Team", role: "owner", members: 3, owners: 1 },
    { workspaceId: "shared", name: "Shared", role: "owner", members: 3, owners: 2 },
    { workspaceId: "client", name: "Client", role: "member", members: 4, owners: 1 },
  ]);
  assert.deepEqual(p.blockedBy, ["Team"]);
  assert.deepEqual(p.deleteWorkspaces, ["solo"]);
  assert.deepEqual(p.leave, ["team", "shared", "client"]);
  assert.deepEqual(accountPlan([{ workspaceId: "shared", name: "Shared", role: "owner", members: 3, owners: 2 }]).blockedBy, []);
});
