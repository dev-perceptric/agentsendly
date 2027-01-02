"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail, ShieldUser, Trash2, UserPlus, X } from "lucide-react";
import { Avatar, Badge, Button, CopyButton, Field, IconButton, Input, PaneHead, Row, Rows } from "./ui";
import { Modal } from "./Overlay";
import { MenuButton, MenuItem } from "./Menu";
import { Select } from "./Select";
import { Loader } from "./Loader";
import { askConfirm, tell } from "./Dialogs";
import type { Invite, Member } from "@/lib/team";
import type { Role } from "@/lib/session";
import { fmtDate } from "@/lib/format";
import { invite, removeMemberFrom, saveMemberRole, withdrawInvite } from "@/app/(app)/settings/actions";

/** The Members tab: who is in the workspace, and open invites. */
export type MembersInfo = { me: string; members: Member[]; invites: Invite[] };

const ROLES: { value: Role; label: string }[] = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
];
const roleName = (r: Role) => (r === "owner" ? "Owner" : (ROLES.find((x) => x.value === r)?.label ?? r));

/** Runs a settings action, shows its error, then refreshes the page. */
function useRun() {
  const router = useRouter();
  const [busy, start] = useTransition();
  const run = (fn: () => Promise<{ error?: string }>, failTitle: string) =>
    start(async () => {
      const r = await fn();
      if (r.error) await tell(failTitle, r.error);
      router.refresh();
    });
  return { run, busy };
}

export function MembersSection({ team }: { team: MembersInfo }) {
  const { run, busy } = useRun();
  const [inviting, setInviting] = useState(false);
  const remove = async (m: Member) => {
    if (!(await askConfirm(`Remove ${m.name}?`, { body: `${m.email} loses access to this workspace.`, ok: "Remove", danger: true }))) return;
    // Their keys may be running an app, so stopping those is a choice of its own.
    const keys = m.keys === 1 ? "API key" : `${m.keys} API keys`;
    const revoke = m.keys > 0 && (await askConfirm(`Revoke ${m.name}'s ${keys} too?`, { body: "They may have a copy. Anything using it stops sending.", ok: "Revoke", cancel: "Keep working", danger: true }));
    run(() => removeMemberFrom(m.userId, revoke), "Couldn't remove");
  };
  const withdraw = async (i: Invite) => {
    if (await askConfirm(`Withdraw the invite for ${i.email}?`, { ok: "Withdraw", danger: true })) run(() => withdrawInvite(i.id), "Couldn't withdraw");
  };
  return (
    <>
      <PaneHead title="Members">
        <Button size="sm" onClick={() => setInviting(true)}>
          <UserPlus /> Invite
        </Button>
      </PaneHead>
      <Rows label="Members">
        {team.members.map((m) => {
          const fixed = m.role === "owner" || m.userId === team.me;
          return (
            <Row
              key={m.userId}
              lead={<Avatar label={m.name} size={32} />}
              title={
                <>
                  {m.name}
                  {m.userId === team.me ? <span className="font-normal text-faint"> (you)</span> : null}
                </>
              }
              sub={<span className="block truncate">{m.email}</span>}
            >
              {fixed ? <Badge>{roleName(m.role)}</Badge> : <Select size="sm" ariaLabel={`Role for ${m.name}`} className="w-28" value={m.role} disabled={busy} onChange={(v) => run(() => saveMemberRole(m.userId, v), "Couldn't change the role")} options={ROLES} />}
              {fixed ? null : (
                <MenuButton label={`More for ${m.name}`} disabled={busy}>
                  <MenuItem icon={<Trash2 />} danger onClick={() => void remove(m)}>
                    Remove
                  </MenuItem>
                </MenuButton>
              )}
            </Row>
          );
        })}
        {team.invites.map((i) => (
          <Row key={i.id} lead={<Avatar label={i.email} size={32} />} title={i.email} sub={i.expiresAt ? `Until ${fmtDate(i.expiresAt)}` : undefined}>
            <span className="mr-1 flex gap-1.5">
              <Badge>{roleName(i.role)}</Badge>
              <Badge tone="brand">Invited</Badge>
            </span>
            {i.link ? <CopyButton text={i.link} label="Copy invite link" /> : null}
            <IconButton label="Withdraw invite" align="end" disabled={busy} onClick={() => void withdraw(i)}>
              <X />
            </IconButton>
          </Row>
        ))}
      </Rows>
      {inviting ? <InviteDialog onClose={() => setInviting(false)} /> : null}
    </>
  );
}

function InviteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [error, setError] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const send = () =>
    start(async () => {
      setError("");
      const r = await invite(email, role);
      if (r.error) return setError(r.error);
      router.refresh();
      if (r.emailed) onClose();
      else setLink(r.link ?? null);
    });
  if (link)
    return (
      <Modal
        title={`Invite link for ${email.trim()}`}
        onClose={onClose}
        footer={
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        }
      >
        <div className="flex items-center gap-1.5">
          <Input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Invite link" />
          <CopyButton text={link} label="Copy invite link" />
        </div>
      </Modal>
    );
  return (
    <Modal
      title="Invite to this workspace"
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form" disabled={busy || !email.trim()}>
            {busy ? <Loader /> : null}
            Invite
          </Button>
        </>
      }
    >
      <form
        id="invite-form"
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Field label="Email" icon={<Mail />}>
          <Input type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" required />
        </Field>
        <Field label="Role" icon={<ShieldUser />}>
          <Select ariaLabel="Role" value={role} onChange={setRole} options={ROLES} />
        </Field>
        {error ? <p className="text-[13px] text-danger">{error}</p> : null}
      </form>
    </Modal>
  );
}
