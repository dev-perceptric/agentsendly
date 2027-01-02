// Data exports, the pure half: which tables and columns go in, how each read is kept to its workspace or person, the
// 24-hour link, and the README. No Supabase, so tests run it (tests/export.test.ts).
// - Columns are picked from a fixed list per table, never `select *`, so a column added later stays out until it's
//   listed here. Then anything whose name looks like a credential is dropped, nested JSON included.
// - Every read is filtered in the query, and every row read is checked again before it's written: a row of another
//   workspace (or person) never reaches the file, even if a query came back wrong.
// - A workspace export is for owners; "Download my data" is for anyone signed in. One of each per person per day
//   (limits.ts); a failed one may be started again at once.

export type ExportKind = "account" | "workspace";
export type ExportStatus = "queued" | "running" | "ready" | "failed";
export type Row = Record<string, unknown>;

const HOUR = 3600000;
const DAY = 24 * HOUR;

export const EXPORT_RULES = {
  /** The emailed link works this long after the ZIP is ready; then the file and its row are deleted. */
  linkMs: DAY,
  /** The signed storage address the link redirects to. */
  signedS: 60,
  /** Queued or running this long (every job retry used up, or a server lost): marked failed so it can be started again. */
  stuckMs: DAY,
  /** Failed exports are kept this long for the status line, then deleted. */
  keepFailedMs: 7 * DAY,
  /** Rows per read, and ids per `in (...)` filter. */
  page: 1000,
  chunk: 200,
  /** The bucket's own limit. */
  maxBytes: 20 * 1024 * 1024 * 1024,
};

/** Column names that hold credentials. Never exported, at any depth. */
export const SECRET_COLUMN = /(token|secret|password|passwd|verifier|signature|cookie|authorization|credential|api_?key|private)|(^|_)hash(es)?(_|$)/i;

/**
 * How a table's reads are kept in bounds: a column equal to the workspace or the person, or a column whose value is one
 * of the `key` values of rows already exported from `parent` (listed earlier).
 */
export type Scope = { col: string; by: "workspace" | "user" } | { col: string; parent: string; key?: string };

export type TableSpec = {
  /** The database table. */
  table: string;
  /** The mail schema (002_mail.sql); the app's own tables otherwise. */
  schema?: "mail";
  /** The file in the ZIP, without ".json"; the table's name unless two parts read the same table. */
  file?: string;
  columns: string[];
  order: string[];
  scope: Scope;
};

const AUDIT = ["id", "workspace_id", "actor_id", "actor_kind", "actor_label", "action", "target_type", "target_id", "target_label", "meta", "created_at"];
const GRANT = ["id", "client_id", "workspace_id", "user_id", "access", "created_at", "last_used_at", "revoked_at"];
const KEY = ["id", "workspace_id", "created_by", "name", "scopes", "from_domain", "allowed_ips", "test", "expires_at", "created_at", "last_used_at", "revoked_at"];
const ws = (col = "workspace_id"): Scope => ({ col, by: "workspace" });
const me = (col: string): Scope => ({ col, by: "user" });
const mail = "mail" as const;

/** "Export workspace": every row of the workspace, parents before the tables scoped by them. */
export const WORKSPACE_TABLES: TableSpec[] = [
  { table: "workspaces", file: "workspace", columns: ["id", "name", "timezone", "created_at", "plan", "plan_status", "current_period_end", "billing_interval", "require_mfa"], order: ["id"], scope: ws("id") },
  // Names and emails are added from the sign-ins (exports.ts).
  { table: "members", columns: ["workspace_id", "user_id", "role", "created_at"], order: ["user_id"], scope: ws() },
  { table: "invites", columns: ["id", "workspace_id", "email", "role", "invited_by", "expires_at", "accepted_at", "accepted_by", "created_at"], order: ["id"], scope: ws() },
  { table: "emails", schema: mail, columns: ["id", "workspace_id", "name", "slug", "status", "subject", "preheader", "html", "text", "from_name", "from_email", "reply_to", "doc", "sample_data", "created_by", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "email_versions", schema: mail, columns: ["id", "workspace_id", "ref", "subject", "note", "by_ai", "doc", "created_by", "created_at"], order: ["id"], scope: ws() },
  { table: "email_comments", schema: mail, columns: ["id", "workspace_id", "email_id", "element_id", "thread_id", "author", "body", "created_at", "resolved_at", "resolved_by"], order: ["id"], scope: ws() },
  { table: "email_messages", schema: mail, file: "sent_emails", columns: ["id", "workspace_id", "email_id", "to_email", "status", "skip_reason", "error", "test", "log_type", "created_at", "sent_at", "delivered_at", "bounced", "complained_at", "first_open_at", "first_click_at"], order: ["id"], scope: ws() },
  { table: "email_events", schema: mail, columns: ["id", "workspace_id", "message_id", "kind", "data", "at"], order: ["id"], scope: ws() },
  { table: "contacts", schema: mail, columns: ["id", "workspace_id", "email", "first_name", "last_name", "company", "title", "fields", "source", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "lists", schema: mail, columns: ["id", "workspace_id", "name", "created_by", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "list_members", schema: mail, columns: ["workspace_id", "list_id", "contact_id", "added_at"], order: ["list_id", "contact_id"], scope: ws() },
  { table: "segments", schema: mail, columns: ["id", "workspace_id", "name", "rule", "created_by", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "campaigns", schema: mail, columns: ["email_id", "workspace_id", "audience", "send_at", "paused", "paused_why", "recipients", "sent_by", "started_at", "finished_at", "stopped_at", "created_at", "goal", "ab", "b_email_id", "ab_sent", "ab_ends_at", "winner"], order: ["email_id"], scope: ws() },
  { table: "automations", schema: mail, columns: ["id", "workspace_id", "name", "status", "paused_why", "draft", "live_version", "again_days", "created_by", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "automation_versions", schema: mail, columns: ["automation_id", "version", "workspace_id", "body", "created_by", "created_at"], order: ["automation_id", "version"], scope: ws() },
  { table: "automation_runs", schema: mail, columns: ["id", "workspace_id", "automation_id", "version", "contact_id", "status", "at_step", "data", "why", "entered_at", "ended_at"], order: ["id"], scope: ws() },
  { table: "automation_log", schema: mail, columns: ["run_id", "step_id", "automation_id", "workspace_id", "at", "result", "message_id"], order: ["run_id", "step_id"], scope: ws() },
  { table: "goal_hits", schema: mail, file: "goals_reached", columns: ["message_id", "workspace_id", "run_id", "value", "at"], order: ["message_id"], scope: ws() },
  { table: "app_events", schema: mail, columns: ["id", "workspace_id", "name", "email", "data", "started", "at"], order: ["id"], scope: ws() },
  { table: "inbox_conversations", schema: mail, columns: ["id", "workspace_id", "message_id", "to_email", "from_email", "from_name", "email", "name", "subject", "state", "assignee", "last_at", "created_at"], order: ["id"], scope: ws() },
  { table: "inbox_messages", schema: mail, columns: ["id", "workspace_id", "conversation_id", "kind", "message_id", "author", "from_email", "from_name", "to_email", "subject", "text", "html", "verified", "spam", "auto", "created_at"], order: ["id"], scope: ws() },
  // Each row also says where its file is in the ZIP (`file`), like the pictures.
  { table: "inbox_files", schema: mail, columns: ["id", "workspace_id", "item_id", "name", "type", "size", "path", "created_at"], order: ["id"], scope: ws() },
  { table: "inbox_notify", schema: mail, file: "inbox_emails", columns: ["workspace_id", "user_id", "wants", "updated_at"], order: ["user_id"], scope: ws() },
  { table: "topics", schema: mail, columns: ["id", "workspace_id", "name", "description", "created_by", "created_at"], order: ["id"], scope: ws() },
  { table: "topic_optouts", schema: mail, columns: ["workspace_id", "topic_id", "email_clean", "at"], order: ["topic_id", "email_clean"], scope: ws() },
  { table: "suppressions", schema: mail, file: "blocked_addresses", columns: ["workspace_id", "email_clean", "reason", "source", "at", "left_at"], order: ["email_clean"], scope: ws() },
  { table: "sending_domains", schema: mail, columns: ["id", "workspace_id", "domain", "mail_from", "tracking_host", "status", "records", "ses_records", "created_by", "created_at", "verified_at"], order: ["id"], scope: ws() },
  { table: "send_settings", schema: mail, columns: ["workspace_id", "from_name", "from_email", "reply_to", "address", "timezone", "utm_on", "utm_source", "utm_medium", "utm_scope", "inbox_on", "updated_at"], order: ["workspace_id"], scope: ws() },
  { table: "snippets", schema: mail, columns: ["id", "workspace_id", "name", "kind", "doc", "text", "created_by", "created_at", "updated_at"], order: ["id"], scope: ws() },
  { table: "brand_kits", schema: mail, columns: ["id", "workspace_id", "name", "source_url", "logo_url", "address", "social", "tokens", "design", "created_at", "updated_at"], order: ["id"], scope: ws() },
  // Each row also says where its file is in the ZIP (`file`).
  { table: "design_assets", schema: mail, file: "pictures", columns: ["id", "workspace_id", "path", "url", "name", "type", "width", "height", "bytes", "created_by", "created_at"], order: ["id"], scope: ws() },
  { table: "webhook_endpoints", schema: mail, file: "webhooks", columns: ["id", "workspace_id", "host", "description", "events", "active", "created_by", "created_at", "last_ok_at", "last_fail_at", "last_error"], order: ["id"], scope: ws() },
  { table: "webhook_deliveries", schema: mail, columns: ["id", "workspace_id", "endpoint_id", "event", "body", "status", "attempts", "code", "error", "test", "created_at", "sent_at"], order: ["id"], scope: ws() },
  { table: "api_keys", schema: mail, columns: KEY, order: ["id"], scope: ws() },
  { table: "tx_day", schema: mail, file: "sends_by_day", columns: ["workspace_id", "day", "sends"], order: ["day"], scope: ws() },
  { table: "tx_month", schema: mail, file: "sends_by_month", columns: ["workspace_id", "month", "sends"], order: ["month"], scope: ws() },
  { table: "audit_log", schema: mail, file: "sending_changes", columns: ["id", "workspace_id", "actor", "action", "target", "data", "at"], order: ["id"], scope: ws() },
  { table: "oauth_grants", file: "connected_apps", columns: GRANT, order: ["id"], scope: ws() },
  { table: "oauth_clients", file: "connected_app_names", columns: ["id", "name", "created_at"], order: ["id"], scope: { col: "id", parent: "connected_apps", key: "client_id" } },
  { table: "audit_events", columns: AUDIT, order: ["id"], scope: ws() },
];

/** "Download my data": what's about the person, across every workspace. Profile and memberships come from exports.ts. */
export const ACCOUNT_TABLES: TableSpec[] = [
  { table: "policy_acceptances", columns: ["user_id", "document", "version", "source", "accepted_at"], order: ["document", "version"], scope: me("user_id") },
  { table: "api_keys", schema: mail, columns: KEY, order: ["id"], scope: me("created_by") },
  { table: "oauth_grants", file: "connected_apps", columns: GRANT, order: ["id"], scope: me("user_id") },
  { table: "oauth_clients", file: "connected_app_names", columns: ["id", "name", "created_at"], order: ["id"], scope: { col: "id", parent: "connected_apps", key: "client_id" } },
  { table: "email_comments", schema: mail, columns: ["id", "workspace_id", "email_id", "body", "author", "created_at", "resolved_at"], order: ["id"], scope: me("author") },
  { table: "audit_events", columns: AUDIT, order: ["id"], scope: me("actor_id") },
];

/** Workspace tables that stay out of "Export workspace", and why. tests/export.test.ts fails on one not listed here or
 *  above. Tables of the mail schema start with "mail.". */
export const LEFT_OUT: Record<string, string> = {
  oauth_codes: "One-time app sign-in codes (hashes), valid for minutes.",
  data_exports: "The exports themselves.",
  "mail.automation_emails": "Which automation an email belongs to. The emails and the steps that send them are in the export.",
  "mail.jobs": "The background queue.",
  "mail.api_requests": "The API request log, kept for days: Settings shows it.",
};

/** Columns kept out of tables that are in the export, and why (for the report and the README). */
export const COLUMNS_LEFT_OUT: Record<string, string> = {
  "workspaces.stripe_customer_id, stripe_subscription_id": "Billing references; invoices are in Stripe's billing portal.",
  "invites.token, token_hash": "Link credentials.",
  "sent_emails.vars, tx_extra": "What each email was filled in with: it can hold sign-in codes.",
  "webhooks.sealed, secret_hint": "The address and signing secret, stored encrypted.",
  "api_keys.prefix, key_hash": "Part of the key, and its hash.",
  "audit_events.ip_hash": "A keyed hash, meaningless outside AgentSendly.",
};

/** The files a spec writes, in order (the ZIP name without .json). */
export const fileOf = (s: TableSpec) => s.file ?? s.table;

/** A JSON value without any key that looks like a credential, at any depth. */
export function scrubValue(v: unknown, depth = 0): unknown {
  if (depth > 20 || v == null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map((x) => scrubValue(x, depth + 1));
  const out: Row = {};
  for (const [k, x] of Object.entries(v as Row)) if (!SECRET_COLUMN.test(k)) out[k] = scrubValue(x, depth + 1);
  return out;
}

/** Whether a table's column holds a credential. A brand kit's "tokens" are its colors and fonts. */
export const isSecret = (col: string, spec: TableSpec) => SECRET_COLUMN.test(col) && !(spec.table === "brand_kits" && col === "tokens");

/** Only the spec's columns, and none that look like a credential (also inside JSON columns). */
export function pickColumns(spec: TableSpec, row: Row): Row {
  const out: Row = {};
  for (const c of spec.columns) if (!isSecret(c, spec) && c in row) out[c] = scrubValue(row[c]);
  return out;
}

/** Values of rows already exported, by file and column: what child tables are scoped by. */
export type Seen = Map<string, Map<string, Set<string>>>;

/** The (file, column) pairs some later spec is scoped by. */
export function keysNeeded(specs: TableSpec[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const s of specs)
    if ("parent" in s.scope) {
      const set = out.get(s.scope.parent) ?? new Set<string>();
      set.add(s.scope.key ?? "id");
      out.set(s.scope.parent, set);
    }
  return out;
}

export type Who = { workspaceId: string | null; userId: string };

/** Whether a row read belongs in this export. */
export function inScope(spec: TableSpec, row: Row, who: Who, seen: Seen): boolean {
  const v = row[spec.scope.col];
  if (v == null) return false;
  const s = spec.scope;
  if ("by" in s) return s.by === "workspace" ? !!who.workspaceId && v === who.workspaceId : v === who.userId;
  return seen.get(s.parent)?.get(s.key ?? "id")?.has(String(v)) ?? false;
}

export type Filter = { col: string; eq: string } | { col: string; in: string[] };
export type Query = { table: string; schema?: "mail"; columns: string[]; filter: Filter; order: string[]; from: number; to: number };
/** Runs one query: the rows of `from`..`to` (inclusive) in `order`. Throws on an error. */
export type Reader = (q: Query) => Promise<Row[]>;

/** The filters a spec is read with: one, or one per chunk of parent ids. None when the parent had no rows. */
export function filtersFor(spec: TableSpec, who: Who, seen: Seen): Filter[] {
  const s = spec.scope;
  if ("by" in s) {
    const v = s.by === "workspace" ? who.workspaceId : who.userId;
    if (!v) throw new Error(`${spec.table}: no ${s.by} to export`);
    return [{ col: s.col, eq: v }];
  }
  const ids = [...(seen.get(s.parent)?.get(s.key ?? "id") ?? [])];
  const out: Filter[] = [];
  for (let i = 0; i < ids.length; i += EXPORT_RULES.chunk) out.push({ col: s.col, in: ids.slice(i, i + EXPORT_RULES.chunk) });
  return out;
}

/**
 * Every row of a spec, page by page, checked against the scope and cut to its columns. Remembers the values later
 * specs are scoped by. Throws when a read fails (the export fails and is tried again).
 */
export async function* readTable(spec: TableSpec, read: Reader, who: Who, seen: Seen, needed: Map<string, Set<string>>): AsyncGenerator<Row> {
  const keep = needed.get(fileOf(spec));
  const columns = [...new Set([...spec.columns, spec.scope.col, ...(keep ?? [])])];
  for (const filter of filtersFor(spec, who, seen)) {
    for (let from = 0; ; from += EXPORT_RULES.page) {
      const rows = await read({ table: spec.table, schema: spec.schema, columns, filter, order: spec.order, from, to: from + EXPORT_RULES.page - 1 });
      for (const r of rows) {
        if (!inScope(spec, r, who, seen)) continue;
        if (keep) {
          const byCol = seen.get(fileOf(spec)) ?? new Map<string, Set<string>>();
          seen.set(fileOf(spec), byCol);
          for (const k of keep) {
            if (r[k] == null) continue;
            const set = byCol.get(k) ?? new Set<string>();
            set.add(String(r[k]));
            byCol.set(k, set);
          }
        }
        yield pickColumns(spec, r);
      }
      if (rows.length < EXPORT_RULES.page) break;
    }
  }
}

/** Where a picture goes in the ZIP: its id keeps names unique, its name stays readable. */
export function zipPathOf(m: Row) {
  const safe = String(m.name ?? "").replace(/[^\w.-]+/g, "-").replace(/^[.-]+/, "").slice(-80) || "file";
  return `files/${String(m.id).replace(/[^\w-]/g, "")}-${safe}`;
}

/** The storage path of an export: the person's folder, one file per export. */
export const storagePath = (userId: string, exportId: string) => `${userId}/${exportId}.zip`;

/** The name the browser saves it as. */
export const downloadName = (kind: ExportKind, at: Date) => `agentsendly-${kind === "account" ? "my-data" : "workspace"}-${at.toISOString().slice(0, 10)}.zip`;

/** The daily limit's counter for a person and kind (limits.ts). */
export const limitBucket = (kind: ExportKind, userId: string) => `export_${kind}:${userId}`;

export type ExportRow = { id: string; user_id: string | null; workspace_id: string | null; kind: ExportKind; status: ExportStatus; path: string | null; size: number | null; error: string | null; created_at: string; expires_at: string | null };

/** What Settings shows of an export. */
export type ExportView = { id: string; status: ExportStatus; createdAt: string; expiresAt: string | null; size: number | null };

/** A refusal to show the person as it is (a limit, a missing workspace); other errors show a short generic line. */
export class ExportRefused extends Error {}

/** When a link made for a ZIP ready at `readyAt` stops working. */
export const linkExpiry = (readyAt: Date) => new Date(readyAt.getTime() + EXPORT_RULES.linkMs);

/**
 * Whether this person may download this export now: theirs, ready, with a file, and inside its 24 hours. A workspace
 * export also needs them to still be its owner (`ownerNow`).
 */
export function mayDownload(row: ExportRow | null, userId: string, now: Date, ownerNow = true): "ok" | "missing" | "expired" | "not_ready" {
  if (!row || !row.user_id || row.user_id !== userId) return "missing";
  if (row.kind === "workspace" && !ownerNow) return "missing";
  if (row.status !== "ready" || !row.path) return "not_ready";
  if (!row.expires_at || new Date(row.expires_at).getTime() <= now.getTime()) return "expired";
  return "ok";
}

/** What a person asking for an export gets: start a new one, start the failed one again, or wait for the one running. */
export function nextStep(last: Pick<ExportRow, "id" | "status" | "created_at"> | null, now: Date): { do: "new" } | { do: "retry"; id: string } | { do: "wait"; id: string } {
  if (!last) return { do: "new" };
  const age = now.getTime() - new Date(last.created_at).getTime();
  if ((last.status === "queued" || last.status === "running") && age < EXPORT_RULES.stuckMs) return { do: "wait", id: last.id };
  // A failed (or stuck) one from today doesn't use up the day's export.
  if (last.status !== "ready" && age < EXPORT_RULES.stuckMs) return { do: "retry", id: last.id };
  return { do: "new" };
}

/** What the hourly prune removes. */
export function exportCutoffs(now = new Date()) {
  const t = now.getTime();
  return { stuck: new Date(t - EXPORT_RULES.stuckMs), failed: new Date(t - EXPORT_RULES.keepFailedMs) };
}

/** Tries `fn` up to `tries` times with growing waits; the last error is thrown. */
export async function withRetry<T>(fn: () => Promise<T>, tries = 3, waitMs = 500, sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(waitMs * 2 ** (i - 1));
    }
  }
}

export const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(1)} KB` : n < 1024 ** 3 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${(n / 1024 ** 3).toFixed(2)} GB`);

/** README.txt: what each file holds. */
export function readme(kind: ExportKind, o: { at: Date; files: { name: string; rows: number }[]; media: number; missing: string[] }) {
  const lines = [
    kind === "account" ? "AgentSendly: your data" : "AgentSendly: workspace export",
    `Made ${o.at.toISOString()} (UTC).`,
    "",
    "Each .json file is one list of records, one per row, with the columns as keys. Times are UTC (ISO 8601). Ids link",
    "records across files: a sent email's email_id is an id in emails.json, an event's message_id an id in sent_emails.json.",
    "Passwords, sign-in tokens, API keys and webhook secrets are never included.",
    "",
  ];
  if (kind === "account")
    lines.push(
      "profile.json        Your name, email and when you signed up.",
      "memberships.json    The workspaces you belong to, your role in each.",
      "policy_acceptances.json  The terms, privacy policy and DPA versions you accepted, and when.",
      "api_keys.json       Your API keys' names and dates (never the key).",
      "connected_apps.json and connected_app_names.json  Apps you connected (Claude, ChatGPT and others).",
      "email_comments.json Your comments on emails.",
      "audit_events.json   What you did, from the workspaces' activity logs.",
    );
  else
    lines.push(
      "workspace.json      The workspace: name, time zone, plan.",
      "members.json        People: name, email and role. invites.json holds invites not yet accepted.",
      "emails.json         Your emails; email_versions.json holds earlier versions, email_comments.json the comments.",
      "sent_emails.json    Every email sent or skipped, and how it went. email_events.json has each step.",
      "blocked_addresses.json  Addresses we never send to, and why.",
      "sending_domains.json, send_settings.json  Your domains with their DNS records, and your sender details.",
      "snippets.json, brand_kits.json  Saved blocks and your brand.",
      "pictures.json       Every picture, with `file`: where it is in files/.",
      "inbox_conversations.json, inbox_messages.json, inbox_files.json  Your Inbox: answers, your replies and notes, and the files sent to you.",
      "webhooks.json, webhook_deliveries.json  Webhooks and their events (never the secret), and what was sent.",
      "api_keys.json, connected_apps.json  API key names and apps connected.",
      "sends_by_day.json, sends_by_month.json  How many emails went out.",
      "audit_events.json, sending_changes.json  The activity log.",
      "files/              The pictures and the Inbox's files.",
    );
  lines.push("", "Rows in each file:");
  for (const f of o.files) lines.push(`  ${f.name}: ${f.rows}`);
  if (kind === "workspace") lines.push(`  files/: ${o.media}`);
  if (o.missing.length) lines.push("", "Files no longer in storage (their records are in pictures.json and inbox_files.json):", ...o.missing.map((m) => `  ${m}`));
  return lines.join("\r\n") + "\r\n";
}
