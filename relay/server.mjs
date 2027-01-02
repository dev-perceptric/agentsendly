// The relay: emails over SMTP (smtp.mjs) on SMTP_PORT (default 2525), handed to the API at API_URL (default APP_URL), and
// live editing in the email editor (/collab, collab.mjs), which asks the sign-in service who a token belongs to, once a
// connection, and checks membership as that person. Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY; SUPABASE_ANON_KEY is
// the key it sends for people, when set.

import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { createCollab } from "./collab.mjs";
import { WebSocketServer } from "ws";
import { createSmtp } from "./smtp.mjs";

const env = (k) => process.env[k]?.trim() ?? "";
const url = env("SUPABASE_URL").replace(/\/+$/, "");
const key = env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");
const missing = [!url && "SUPABASE_URL", !key && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean);
if (missing.length) {
  // Wait, answering 503, until the secrets are set, so a first deploy doesn't fail.
  console.error(`Waiting: add ${missing.join(", ")} to the relay's secrets.`);
  createServer((_req, res) => res.writeHead(503, { "content-type": "application/json" }).end(JSON.stringify({ ok: false, missing }))).listen(
    Number(process.env.PORT || 8080),
  );
} else {
  start();
}

function start() {
  const rest = async (path, init = {}) => {
    const res = await fetch(`${url}/rest/v1/${path}`, {
      ...init,
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Content-Profile": "mail", "Accept-Profile": "mail", ...(init.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
    return res.status === 204 ? null : res.json();
  };
  const log = (...a) => console.log(new Date().toISOString(), ...a);
  const publicKey = env("SUPABASE_PUBLISHABLE_KEY") || env("SUPABASE_ANON_KEY") || key;
  const asUser = (token) => ({ apikey: publicKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Profile": "mail" });
  const expOf = (token) => {
    try {
      return Number(JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")).exp) || null;
    } catch {
      return null;
    }
  };
  const isKey = (k) => /^as_[A-Za-z0-9_-]{40}$/.test(k);
  const hashOf = (k) => createHash("sha256").update(k).digest("hex");
  const collab = createCollab({
    log,
    verify: async (token) => {
      const res = await fetch(`${url}/auth/v1/user`, { headers: asUser(token), signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      const u = await res.json();
      if (!u?.id) return null;
      const m = u.user_metadata ?? {};
      const name = m.full_name || m.name || [m.first_name, m.last_name].filter(Boolean).join(" ") || String(u.email ?? "").split("@")[0];
      return { id: u.id, name, exp: expOf(token) };
    },
    isMember: async (token, workspace) => {
      const res = await fetch(`${url}/rest/v1/rpc/is_member`, { method: "POST", headers: asUser(token), body: JSON.stringify({ ws: workspace }), signal: AbortSignal.timeout(8000) });
      return res.ok && (await res.json()) === true;
    },
  });

  // Up when it takes SMTP and can ask the database's API. Asked every 15 seconds, so one answer counts for 10.
  let asked = { at: 0, api: Promise.resolve(false) };
  const apiUp = () => {
    if (Date.now() - asked.at > 10_000)
      asked = { at: Date.now(), api: rest("rpc/api_key_check", { method: "POST", body: JSON.stringify({ p_hash: "health" }), signal: AbortSignal.timeout(3000) }).then(() => true, (e) => (log("health:", e?.message), false)) };
    return asked.api;
  };
  const server = createServer(async (req, res) => {
    const health = req.url === "/health";
    const body = health ? { smtp: smtp.server.listening, api: await apiUp() } : { error: "Not found" };
    const ok = health && body.smtp && body.api;
    res.writeHead(ok ? 200 : health ? 503 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(health ? { ok, ...body } : body));
  });
  const sockets = new WebSocketServer({ server, maxPayload: 1024 * 1024 });
  sockets.on("connection", (ws, req) => {
    if (new URL(req.url ?? "/", "http://x").pathname === "/collab") return collab.accept(ws);
    ws.close(4404, "Unknown path");
  });
  server.listen(Number(env("PORT") || 8080), () => log("Relay listening."));

  const api = (env("API_URL") || env("APP_URL") || "https://agentsendly.com").replace(/\/+$/, "");
  const smtp = createSmtp({
    log,
    name: env("SMTP_NAME") || undefined,
    // Here every connection comes from Traefik, so a key kept to some addresses can't be checked and isn't taken.
    checkKey: async (k) => {
      if (!isKey(k)) return "no";
      const row = (await rest("rpc/api_key_check", { method: "POST", body: JSON.stringify({ p_hash: hashOf(k) }), signal: AbortSignal.timeout(8000) }))?.[0];
      if (!row) return "no";
      return row.expired ? "expired" : row.scopes && !row.scopes.includes("emails:send") ? "scope" : row.allowed_ips?.length ? "ip" : "ok";
    },
    post: async (k, emails) => {
      const res = await fetch(`${api}/api/v1/emails/send-batch`, {
        method: "POST",
        headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json" },
        body: JSON.stringify({ emails }),
        signal: AbortSignal.timeout(15_000),
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    },
  });
  smtp.listen(Number(env("SMTP_PORT") || 2525), () => log("SMTP listening."));
  // A deploy stops the container: finish the messages being handed over first.
  process.once("SIGTERM", () => smtp.close(() => process.exit(0)));
}
