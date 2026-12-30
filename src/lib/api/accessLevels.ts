import type { Scope } from "../../mail/lib/apiScopes.ts";

// What a connected app may do, by name: the half the browser uses too (each API route has the scope it takes).

/** read: looks, changes nothing. full: also sends emails, and changes contacts and blocked addresses. */
export type Access = "read" | "full";
export const ACCESS: { value: Access; label: string; line: string }[] = [
  { value: "read", label: "Read only", line: "Sees your emails, contacts, what was sent and blocked addresses. Sends nothing." },
  { value: "full", label: "Full access", line: "Also sends emails, and changes contacts and blocked addresses." },
];
export const isAccess = (v: unknown): v is Access => ACCESS.some((a) => a.value === v);
export const accessLabel = (a: Access) => ACCESS.find((x) => x.value === a)!.label;
/** What a saved row says. Anything unknown gets the least. */
export const savedAccess = (v: unknown): Access => (isAccess(v) ? v : "read");

/** The API scopes each level has. Setting up webhooks stays with keys, which only owners and admins make. */
export const APP_SCOPES: Record<Access, Scope[]> = {
  read: ["emails:read", "contacts:read", "blocked:read", "webhooks:read"],
  full: ["emails:read", "emails:send", "contacts:read", "contacts:write", "blocked:read", "blocked:write", "webhooks:read"],
};
