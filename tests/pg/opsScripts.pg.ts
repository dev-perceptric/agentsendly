// The server's own scripts on real databases: each way a server can know which migrations ran, a migration that fails
// leaves nothing behind, and a backup goes back in whole or not at all, without sending anything twice.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import pg from "pg";
import { SCHEMA } from "../db.ts";

const url = process.env.PG_URL;
if (!url) throw new Error("PG_URL is not set");
const ROOT = join(import.meta.dirname, "../..");
const MIGRATIONS = join(ROOT, "supabase/migrations");
const names = readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
const work = mkdtempSync(join(tmpdir(), "ops-"));
const made: string[] = [];
const at = (db: string) => Object.assign(new URL(url), { pathname: `/${db}` }).href;
const admin = async (sql: string) => {
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  await c.query(sql);
  await c.end();
};
after(async () => {
  for (const d of made) await admin(`drop database if exists ${d} with (force)`);
  rmSync(work, { recursive: true, force: true });
});
const rows = async (db: string, sql: string) => {
  const c = new pg.Client({ connectionString: at(db) });
  await c.connect();
  const r = (await c.query(sql)).rows;
  await c.end();
  return r as Record<string, unknown>[];
};
const PRE = SCHEMA.slice(0, SCHEMA.indexOf(readFileSync(join(MIGRATIONS, names[0]!), "utf8").slice(0, 200)));
/** A database with what Supabase has, and the first `n` migrations. */
async function database(n: number) {
  const d = `ops_${randomUUID().slice(0, 8)}`;
  await admin(`create database ${d}`);
  made.push(d);
  // Roles belong to the whole server, and the main test database made them.
  const sql = PRE.replace(/^create role .*$/gm, "") + names.slice(0, n).map((f) => readFileSync(join(MIGRATIONS, f), "utf8")).join("\n");
  execFileSync("psql", [at(d), "-qX", "-v", "ON_ERROR_STOP=1"], { input: sql, stdio: ["pipe", "ignore", "pipe"] });
  return d;
}
/** Runs a line of bash with ops/lib.sh's functions, its database calls going to `db`. */
function bash(db: string, dir: string, line: string, src = ROOT) {
  const head = `set -uo pipefail; export DIR='${dir}'; . '${ROOT}/ops/restore.sh'; SRC='${src}'
    sql() { psql '${at(db)}' -qX -v ON_ERROR_STOP=1 "$@"; }
    # Newer tools than the database (GitHub's) write a setting it doesn't know. On a server both are from one image.
    db() { case "$1" in pg_restore) shift; pg_restore "$@" | sed '/^SET transaction_timeout = 0;$/d' ;; *) "$@" ;; esac; }
    `;
  const r = spawnSync("bash", ["-c", head + line], { encoding: "utf8" });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}
const home = (file?: string[]) => {
  const d = mkdtempSync(join(work, "home-"));
  if (file) writeFileSync(join(d, "migrated"), file.map((x) => `${x}\n`).join(""));
  return d;
};
const listed = async (db: string) => (await rows(db, `select name from deploy.migrations order by name`)).map((r) => r.name);

test("a server from before reads its file once, and only the new migrations run", async () => {
  const db = await database(7);
  const dir = home(names.slice(0, 7));
  const r = bash(db, dir, "migrate");
  assert.ok(r.ok, r.out);
  assert.deepEqual([...r.out.matchAll(/database: (\S+)/g)].map((m) => m[1]), names.slice(7));
  assert.deepEqual(await listed(db), names);
  assert.deepEqual(readFileSync(join(dir, "migrated"), "utf8").trim().split("\n"), names);
  // Again: nothing to do.
  const again = bash(db, dir, "migrate");
  assert.ok(again.ok && !again.out.includes("database:"), again.out);
});

test("without the file, or with an older database than it says, the tables tell", async () => {
  for (const n of [2, 3, 5, 7]) {
    const db = await database(n);
    const dir = home(n === 5 ? names : undefined);
    if (n === 5) writeFileSync(join(dir, "migrated.in-db"), "");
    const r = bash(db, dir, "migrate");
    assert.ok(r.ok, `${n}: ${r.out}`);
    assert.deepEqual(await listed(db), names);
    assert.ok(r.out.includes(names[n]!) && !r.out.includes(names[n - 1]!), r.out);
  }
  // A new server: everything runs.
  const db = await database(0);
  const r = bash(db, home(), "migrate");
  assert.ok(r.ok, r.out);
  assert.deepEqual(await listed(db), names);
});

test("a migration that fails leaves nothing behind and runs again next time", async () => {
  const db = await database(7);
  const src = mkdtempSync(join(work, "src-"));
  mkdirSync(join(src, "supabase/migrations"), { recursive: true });
  const bad = join(src, "supabase/migrations/900_bad.sql");
  writeFileSync(bad, "create table public.half (id int);\nselect nothing_here();\n");
  const dir = home(names.slice(0, 7));
  assert.ok(!bash(db, dir, "migrate", src).ok);
  assert.deepEqual(await listed(db), names.slice(0, 7));
  assert.equal((await rows(db, `select to_regclass('public.half') t`))[0]!.t, null);
  writeFileSync(bad, "create table public.half (id int);");
  assert.ok(bash(db, dir, "migrate", src).ok);
  assert.ok((await listed(db)).includes("900_bad.sql"));
});

test("a backup goes back over newer data, all or nothing, and what may have gone isn't sent again", async () => {
  const db = await database(names.length);
  await admin(`alter database ${db} set search_path = mail, public`);
  const dir = home(names);
  assert.ok(bash(db, dir, "migrate").ok);
  const ws = randomUUID();
  const c = new pg.Client({ connectionString: at(db) });
  await c.connect();
  const q = (sql: string, p: unknown[] = []) => c.query(sql, p).then((r) => r.rows);
  // Another part of the server's database, which a restore must leave alone.
  await q(`create schema other; create table other.keep (id int); insert into other.keep values (1)`);
  await q(`insert into workspaces (id, name, plan) values ($1, 'Juniper', '50k')`, [ws]);
  await q(`insert into auth.users (email) values ('ana@x.com')`);
  const email = (await q(`insert into emails (workspace_id, name, kind, status, subject, html, text) values ($1, 'Receipt', 'transactional', 'draft', 'Hi', '', '') returning id`, [ws]))[0].id;
  const message = (status: string, after: string) => q(`insert into email_messages (workspace_id, email_id, to_email, tx, status, dedupe, send_after) values ($1, $2, $3, true, $4, $3, now() + $5::interval)`, [ws, email, `${status}${after}@x.com`.replace(/ /g, ""), status, after]);
  await message("queued", "-1 minute");
  await message("queued", "3 days");
  await message("sending", "-1 minute");
  await message("delivered", "-1 minute");
  await q(`insert into automations (workspace_id, name, status, draft) values ($1, 'Welcome', 'live', '{}')`, [ws]);
  const dump = "/tmp/restore.dump";
  const had = existsSync(dump);
  assert.ok(!had, `${dump} is in the way`);
  try {
    execFileSync("pg_dump", ["-Fc", "-f", dump, at(db)]);
    // Since then: a new table that points at ours, a changed name and a new person.
    await q(`create table public.newer (ws uuid references public.workspaces(id)); update workspaces set name = 'Changed'; insert into auth.users (email) values ('ben@x.com')`);
    const put = `pg_restore -l ${dump} > "$DIR/all"; ours < "$DIR/all" > "$DIR/list"; cp "$DIR/list" /tmp/restore.list; restore_sql "$DIR/list" > "$DIR/sql"`;
    const into = `psql '${at(db)}' -qX -v ON_ERROR_STOP=1 --single-transaction`;
    // Broken at the very end: the data is as it was.
    assert.ok(!bash(db, dir, `${put} && { cat "$DIR/sql"; echo 'select nothing_here();'; } | ${into} > /dev/null`).ok);
    assert.equal((await q(`select name from public.workspaces`))[0].name, "Changed");
    const r = bash(db, dir, `${put} && ${into} < "$DIR/sql" > /dev/null`);
    assert.ok(r.ok, r.out);
  } finally {
    rmSync(dump, { force: true });
    rmSync("/tmp/restore.list", { force: true });
  }
  assert.equal((await q(`select name from public.workspaces`))[0].name, "Juniper");
  assert.equal((await q(`select count(*)::int n from auth.users`))[0].n, 1);
  assert.equal((await q(`select to_regclass('public.newer') t`))[0].t, null);
  assert.equal((await q(`select count(*)::int n from other.keep`))[0].n, 1);
  assert.deepEqual(await listed(db), names);
  assert.deepEqual((await q(`select to_email, status from mail.email_messages order by to_email`)), [
    { to_email: "delivered-1minute@x.com", status: "delivered" },
    { to_email: "queued-1minute@x.com", status: "unknown" },
    { to_email: "queued3days@x.com", status: "queued" },
    { to_email: "sending-1minute@x.com", status: "unknown" },
  ]);
  assert.equal((await q(`select status from mail.automations`))[0].status, "paused");
  // Who may use what came back too.
  assert.equal((await q(`select has_schema_privilege('authenticated', 'mail', 'usage') a`))[0].a, true);
  assert.equal((await q(`select has_function_privilege('authenticated', 'mail.worker_health()', 'execute') a`))[0].a, false);
  assert.ok(bash(db, dir, "migrate").ok);
  await c.end();
});
