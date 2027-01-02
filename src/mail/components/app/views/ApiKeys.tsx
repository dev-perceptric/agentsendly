"use client";

// API keys (docs/transactional-newsletter-v4-plan.md T2, T6): keys with a name, an expiry, scopes, the addresses they work
// from and the Test switch. A new key shows once, with Copy; after that only its start shows. Replacing one leaves the old
// one working for a while (supabase/migrations/014_api_keys.sql).

import { useState } from "react";
import { ArrowRight, Clock, Globe, Key, Lock, Plus } from "../../Icons";
import { appBase } from "@/mail/lib/site";
import { SCOPE_GROUPS, type Scope } from "@/mail/lib/apiScopes";
import { askConfirm } from "../Dialogs";
import { SELECT, Wizard } from "../Wizard";
import { Popup, StripIcon } from "../Popup";
import { KeyPicture } from "../WizardPictures";
import { Select } from "../Select";
import { Badge, Button, CardHead, Checkbox, ErrorNote, errorText, Field, Input, Loading, must, Panel, postJson, Segmented, timeAgo, Toggle, useQuery, type Query, type ViewProps } from "../ui";
import { CopyButton } from "../CopyButton";
import { ToolIntro } from "../ToolIntro";

type ApiKey = { id: string; name: string; prefix: string; created_at: string; last_used_at: string | null; scopes: string[] | null; expires_at: string | null; test: boolean; from_domain: string | null; allowed_ips: string[] | null; replaced_by: string | null; expired?: boolean; idle?: boolean };
type Expiry = "never" | "30" | "90" | "365";
const EXPIRY: { value: Expiry; label: string }[] = [
  { value: "never", label: "Never" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "1 year" },
];

type Access = "send" | "choose" | "full";
/** How long the old key works after a new one takes its place. */
const OVERLAP = [
  { value: 24, label: "1 more day" },
  { value: 168, label: "7 more days" },
  { value: 1, label: "1 more hour" },
  { value: 0, label: "Stop it now" },
];
const DAY_MS = 86_400_000;
/** Days without a request before a key looks forgotten. */
const IDLE_DAYS = 90;

/** What someone typed or pasted, one address or range each. */
const ipsOf = (s: string) => s.split(/[\s,;]+/).filter(Boolean);
/** "203.0.113.7/32" is one address, so it reads as that. */
const ipWords = (x: string) => x.replace(/\/(32|128)$/, (m, n) => (n === "128" || !x.includes(":") ? "" : m));

/** A label, a line to copy, and the shared copy button. */
function CopyRow({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="label-mono w-24 shrink-0">{label}</span>
      <code className="min-w-0 flex-1 truncate rounded-sm border border-line bg-paper px-2.5 py-1.5 font-mono text-[13px]" title={text}>
        {text}
      </code>
      <CopyButton text={text} label="Copy" />
    </div>
  );
}

/** What a tool that only has SMTP settings asks for. The same values are in /docs#smtp. */
function SmtpPanel() {
  return (
    <Panel>
      <CardHead label="SMTP settings" />
      <div className="flex flex-col gap-2 px-5 py-4">
        <CopyRow label="Server" text={`smtp.${new URL(appBase()).hostname}`} />
        <CopyRow label="Port" text="465" />
        {[
          ["Encryption", "SSL or TLS"],
          ["Username", "Any short name for these emails, like wordpress"],
          ["Password", "An API key that can send emails, with no IP limit"],
        ].map(([k, v]) => (
          <div key={k} className="flex min-h-9 items-center gap-2">
            <span className="label-mono w-24 shrink-0">{k}</span>
            <span className="min-w-0 text-[14px] text-text">{v}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** The form for a new key, in the side sheet. */
function NewKey({ onClose, onMade, sb, session, ws }: { onClose: () => void; onMade: (k: { name: string; key: string }) => void } & Pick<ViewProps, "sb" | "session" | "ws">) {
  const domains = useQuery(`key_domains:${ws.id}`, async () => (must(await sb.from("sending_domains").select("domain").eq("workspace_id", ws.id).order("domain")) as { domain: string }[]).map((d) => d.domain));
  const [name, setName] = useState("");
  const [expires, setExpires] = useState<Expiry>("never");
  const [access, setAccess] = useState<Access>("send");
  const [scopes, setScopes] = useState<Scope[]>(["emails:send"]);
  const [domain, setDomain] = useState("");
  const [ips, setIps] = useState("");
  const [test, setTest] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const next = () => {
    if (name.trim()) setStep(2);
  };
  // Only a key that does nothing but send can be kept to a domain: any other scope could send another way.
  const can = access === "full" ? [] : access === "send" ? ["emails:send"] : scopes;
  const canPick = can.join() === "emails:send" && !!domains.data?.length;
  const flip = (s: Scope, on: boolean) => setScopes((l) => (on ? [...l, s] : l.filter((x) => x !== s)));
  const make = async () => {
    setError("");
    if (!name.trim()) return setError("Enter a key name.");
    if (access === "choose" && !scopes.length) return setError("Select at least one scope.");
    setBusy(true);
    try {
      const { key } = await postJson<{ key: string }>(session, "/api/keys", { workspaceId: ws.id, name: name.trim(), expires, scopes: can, test, ips: ipsOf(ips), domain: canPick ? domain : "" });
      onMade({ name: name.trim(), key });
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Wizard
      name="New API key"
      label="New API key"
      step={step}
      of={2}
      title={step === 1 ? "Key name" : "Select access"}
      about={step === 2 ? name.trim() : undefined}
      stage={
        <KeyPicture
          name={name.trim()}
          lines={[expires === "never" ? "Never expires" : `Expires in ${EXPIRY.find((e) => e.value === expires)!.label}`, ...(step === 1 ? [] : [access === "full" ? "Full access" : access === "send" ? "Sends emails" : `${scopes.length} ${scopes.length === 1 ? "scope" : "scopes"}`]), ...(canPick && domain ? [domain] : []), ...(test ? ["Test"] : [])]}
        />
      }
      onBack={step === 2 ? () => (setError(""), setStep(1)) : undefined}
      onClose={onClose}
      footer={
        step === 1 ? (
          <Button disabled={!name.trim()} onClick={next} icon={<ArrowRight size={14} />}>
            Continue
          </Button>
        ) : (
          <Button busy={busy} onClick={make} icon={<Key size={14} />}>
            Create key
          </Button>
        )
      }
    >
      {step === 1 ? (
        <div className="flex flex-col gap-5">
        <Field label="Name">
          <Input autoFocus value={name} maxLength={60} placeholder="Checkout server" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && next()} />
        </Field>
        <Field label="Expires">
          <Select value={expires} options={EXPIRY} onChange={setExpires} ariaLabel="Expires" className={SELECT} />
        </Field>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="self-start">
          <Segmented
            value={access}
            onChange={setAccess}
            label="Access"
            options={[
              { value: "send", label: "Send emails" },
              { value: "choose", label: "Choose" },
              { value: "full", label: "Full access" },
            ]}
          />
          </span>
          {access === "choose" ? (
            <div className="anim-rise-sm mt-1 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {SCOPE_GROUPS.map((g) => (
                <div key={g.label} className="flex min-w-0 flex-col gap-1.5">
                  <span className="text-[12px] text-muted">{g.label}</span>
                  {g.scopes.map((s) => (
                    <Checkbox key={s} on={scopes.includes(s)} onChange={(on) => flip(s, on)}>
                      <span className="font-mono text-[12px]">{s}</span>
                    </Checkbox>
                  ))}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {canPick ? (
          <Field label="Sending domain">
            <Select value={domain} options={[{ value: "", label: "All domains" }, ...(domains.data ?? []).map((d) => ({ value: d, label: d }))]} onChange={setDomain} ariaLabel="Sending domain" className={SELECT} />
          </Field>
        ) : null}
        <Field label="IP addresses">
          <Input value={ips} placeholder="Any, or 203.0.113.7" autoCapitalize="none" spellCheck={false} onChange={(e) => setIps(e.target.value)} aria-label="IP addresses it works from" />
        </Field>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[14px] text-ink">Test key</span>
          <Toggle on={test} onChange={setTest} label="Test key" />
        </div>
        </div>
      )}
      <ErrorNote message={error} className="mt-4" />
    </Wizard>
  );
}

/** A new key in place of one that's in use. */
function ReplaceKey({ k, session, onClose, onMade }: { k: ApiKey; onClose: () => void; onMade: (k: { name: string; key: string }) => void } & Pick<ViewProps, "session">) {
  const [hours, setHours] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const go = async () => {
    setBusy(true);
    setError("");
    try {
      const { key } = await postJson<{ key: string }>(session, `/api/keys/${k.id}`, { hours });
      onMade({ name: k.name, key });
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Popup
      title={`Replace ${k.name}`}
      body="You get a new key with the same limits."
      art={<StripIcon><Key size={22} /></StripIcon>}
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} onClick={go}>
            Replace key
          </Button>
        </>
      }
    >
      <Field label="The old key">
        <Select value={hours} options={OVERLAP} onChange={setHours} ariaLabel="How long the old key works" className={SELECT} />
      </Field>
      <ErrorNote message={error} className="mt-4" />
    </Popup>
  );
}

/** The addresses a key works from. */
function KeyIps({ k, sb, onClose, onSaved }: { k: ApiKey; onClose: () => void; onSaved: () => void } & Pick<ViewProps, "sb">) {
  const [ips, setIps] = useState((k.allowed_ips ?? []).map(ipWords).join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      must(await sb.rpc("api_key_ips", { p_key: k.id, p_ips: ipsOf(ips) }));
      onSaved();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Popup
      title={`Where ${k.name} works`}
      body="Add your server's IP addresses. It won't work from anywhere else, or over SMTP."
      art={<StripIcon><Globe size={22} /></StripIcon>}
      keep
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} onClick={save}>
            Save
          </Button>
        </>
      }
    >
      <Field label="IP addresses">
        <Input autoFocus value={ips} placeholder="Any, or 203.0.113.7, 198.51.100.0/24" autoCapitalize="none" spellCheck={false} onChange={(e) => setIps(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !busy && void save()} />
      </Field>
      <ErrorNote message={error} className="mt-4" />
    </Popup>
  );
}

/** The list of keys, with what each may do, when it expires and when it was last used. */
function KeyList({ keys, act }: { keys: Query<ApiKey[]>; act?: { replace: (k: ApiKey) => void; ips: (k: ApiKey) => void; revoke: (k: ApiKey) => void } }) {
  if (keys.error)
    return (
      <div className="p-4">
        <ErrorNote message={keys.error} onRetry={keys.reload} />
      </div>
    );
  if (!keys.data) return <Loading />;
  return (
    <ul className="divide-y divide-line">
      {keys.data.map((k) => {
        const expired = !!k.expired;
        const access = k.scopes?.length ? (
          <span title={k.scopes.join(", ")}>
            <Badge>
              <Lock size={11} />
              {k.scopes.length === 1 ? k.scopes[0] : `${k.scopes.length} scopes`}
            </Badge>
          </span>
        ) : (
          <Badge>Full access</Badge>
        );
        return (
          <li key={k.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5">
            <Key size={13} />
            <span className="min-w-0 text-[14px] font-medium break-words">{k.name}</span>
            <span className="font-mono text-[12px] text-faint">{k.prefix}…</span>
            {k.test ? <Badge tone="amber">Test</Badge> : null}
            {access}
            {k.from_domain ? (
              <Badge>
                <Globe size={11} />
                {k.from_domain}
              </Badge>
            ) : null}
            {k.allowed_ips?.length ? (
              <span title={k.allowed_ips.map(ipWords).join(", ")}>
                <Badge>{k.allowed_ips.length === 1 ? ipWords(k.allowed_ips[0]!) : `${k.allowed_ips.length} addresses`}</Badge>
              </span>
            ) : null}
            {k.expires_at ? (
              <Badge tone={expired ? "red" : "gray"}>
                <Clock size={11} />
                {expired ? "Expired" : k.replaced_by ? `Replaced, works until ${new Date(k.expires_at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` : `Expires ${new Date(k.expires_at).toLocaleDateString()}`}
              </Badge>
            ) : null}
            {k.idle ? <Badge tone="amber">Not used lately</Badge> : null}
            <span className="ml-auto text-[12px] text-muted">{k.last_used_at ? `Used ${timeAgo(k.last_used_at)}` : "Never used"}</span>
            {act ? (
              <span className="flex items-center">
                {k.replaced_by || expired ? null : (
                  <>
                    <Button variant="plain" className="h-7 px-2" onClick={() => act.ips(k)}>
                      IP addresses
                    </Button>
                    <Button variant="plain" className="h-7 px-2" onClick={() => act.replace(k)}>
                      Replace
                    </Button>
                  </>
                )}
                <Button variant="plain" className="h-7 px-2" onClick={() => act.revoke(k)}>
                  Revoke
                </Button>
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** The workspace's API keys, for the REST API, SMTP and AI agents. */
export function KeysPanel({ sb, session, ws, role }: Pick<ViewProps, "sb" | "session" | "ws" | "role">) {
  // Owners and admins make and revoke keys; everyone else sees them.
  const owner = role === "owner";
  const keys = useQuery(
    `api_keys:${ws.id}`,
    async () =>
      (must(await sb.from("api_keys").select("id, name, prefix, created_at, last_used_at, scopes, expires_at, test, from_domain, allowed_ips, replaced_by").eq("workspace_id", ws.id).is("revoked_at", null).order("created_at")) as ApiKey[]).map((k): ApiKey => ({ ...k, expired: !!k.expires_at && Date.parse(k.expires_at) <= Date.now(), idle: Date.now() - Date.parse(k.last_used_at ?? k.created_at) > IDLE_DAYS * DAY_MS }))
        // One that was replaced leaves the list once it stops.
        .filter((k) => !(k.replaced_by && k.expired)),
  );
  const [fresh, setFresh] = useState<{ name: string; key: string } | null>(null);
  const [making, setMaking] = useState(false);
  const [replacing, setReplacing] = useState<ApiKey | null>(null);
  const [placing, setPlacing] = useState<ApiKey | null>(null);
  const [error, setError] = useState("");
  const sheet = making ? (
    <NewKey
      sb={sb}
      session={session}
      ws={ws}
      onClose={() => setMaking(false)}
      onMade={(k) => {
        setMaking(false);
        setFresh(k);
        keys.reload();
      }}
    />
  ) : null;
  const revoke = async (k: ApiKey) => {
    setError("");
    try {
      if (!(await askConfirm(`Revoke ${k.name}`, { body: "Applications using this key will lose access.", ok: "Revoke key", danger: true }))) return;
      await keys.mutate(
        (l) => l.filter((x) => x.id !== k.id),
        async () => must(await sb.rpc("revoke_api_key", { p_key: k.id })),
      );
    } catch (e) {
      setError(errorText(e));
    }
  };

  if (keys.data && !keys.data.length && !fresh)
    return (
      <>
        <ToolIntro
          drawing="keys"
          title="Connect your application"
          lead="Use a key with the REST API, SMTP or your AI agent."
          action={
            owner ? (
              <Button onClick={() => setMaking(true)}>
                <Plus size={13} />
                New key
              </Button>
            ) : (
              <p className="m-0 text-[14px] text-muted">Ask an owner or admin for a key.</p>
            )
          }
        />
        <ErrorNote message={error} />
        {sheet}
      </>
    );

  return (
    <div className="flex min-w-0 flex-col gap-4">
    <Panel>
      <CardHead label="API keys" count={keys.data?.length}>
        {owner ? (
          <Button variant="plain" className="h-7 px-2" onClick={() => setMaking(true)}>
            <Plus size={13} />
            New key
          </Button>
        ) : null}
      </CardHead>
      {fresh ? (
        <div className="anim-rise-sm flex flex-col gap-2 border-b border-line px-5 py-4">
          <span className="text-[13px] font-medium">Copy {fresh.name} now. It won&apos;t be shown again.</span>
          <CopyRow label="Key" text={fresh.key} />
          <CopyRow label="Claude Code" text={`claude mcp add --transport http agentsendly ${appBase()}/api/mcp --header "Authorization: Bearer ${fresh.key}"`} />
          <span className="text-[13px] text-muted">Keep it in your server&apos;s settings or a password manager. Never in code, a browser or a phone app.</span>
          <div>
            <Button variant="plain" onClick={() => setFresh(null)}>
              Done
            </Button>
          </div>
        </div>
      ) : null}
      <KeyList keys={keys} act={owner ? { replace: setReplacing, ips: setPlacing, revoke } : undefined} />
      {error ? (
        <div className="px-5 pb-4">
          <ErrorNote message={error} />
        </div>
      ) : null}
      {sheet}
      {replacing ? (
        <ReplaceKey
          k={replacing}
          session={session}
          onClose={() => setReplacing(null)}
          onMade={(k) => {
            setReplacing(null);
            setFresh(k);
            keys.reload();
          }}
        />
      ) : null}
      {placing ? (
        <KeyIps
          k={placing}
          sb={sb}
          onClose={() => setPlacing(null)}
          onSaved={() => {
            setPlacing(null);
            keys.reload();
          }}
        />
      ) : null}
    </Panel>
    <SmtpPanel />
    </div>
  );
}
