// The scopes an API key can have, in the groups the API keys page shows. The database checks the same names (mail.api_scopes()).

export const SCOPE_GROUPS = [
  { label: "Emails", scopes: ["emails:send", "emails:read", "emails:write"] },
  { label: "Contacts", scopes: ["contacts:read", "contacts:write", "lists:write"] },
  { label: "Domains", scopes: ["domains:read", "domains:write"] },
  { label: "Blocked addresses", scopes: ["blocked:read", "blocked:write"] },
  { label: "Webhooks", scopes: ["webhooks:read", "webhooks:write"] },
] as const;
export type Scope = (typeof SCOPE_GROUPS)[number]["scopes"][number];
export const SCOPES: readonly Scope[] = SCOPE_GROUPS.flatMap((g) => g.scopes);
export const isScope = (s: unknown): s is Scope => typeof s === "string" && (SCOPES as readonly string[]).includes(s);
