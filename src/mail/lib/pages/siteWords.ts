// Domains people type and who runs them: the hosts we know by name, and a hostname cleaned from what was typed.

/** Registrars and DNS hosts we know by name, with a logo in NetworkLogo. */
export const KNOWN_HOSTS = ["godaddy", "namecheap", "cloudflare", "squarespace", "wix"] as const;
export type KnownHost = (typeof KNOWN_HOSTS)[number];
export const HOST_NAME: Record<KnownHost, string> = { godaddy: "GoDaddy", namecheap: "Namecheap", cloudflare: "Cloudflare", squarespace: "Squarespace", wix: "Wix" };

/** Who a domain is registered with (name, its key when we know it) and where its DNS is managed, with that page. `zone` is the registered domain. */
export type Registrar = { name: string; zone: string; key: KnownHost | null; dnsKey: KnownHost | null; dnsUrl: string | null };

// A hostname typed into the Domain field: "go.acme.com" and "acme.co.uk" match; "acme", "acme." and "a b.com" don't.
// https://regex101.com/?flavor=javascript&regex=%5E(%5Ba-z0-9%5D(%5Ba-z0-9-%5D%7B0%2C61%7D%5Ba-z0-9%5D)%3F%5C.)%2B%5Ba-z%5D%7B2%2C63%7D%24&testString=go.acme.com
const HOSTNAME = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
// A scheme at the start: "https://" in "https://go.acme.com" matches; "go.acme.com" has none.
// https://regex101.com/?flavor=javascript&regex=%5E%5Ba-z%5D%2B%3A%5C%2F%5C%2F&testString=https%3A%2F%2Fgo.acme.com
const SCHEME = /^[a-z]+:\/\//;
// A path, query or port after the host: "/x" in "go.acme.com/x" and ":8080" in "acme.com:8080" match.
// https://regex101.com/?flavor=javascript&regex=%5B%2F%3F%23%3A%5D.*%24&testString=go.acme.com%2Fx
const AFTER_HOST = /[/?#:].*$/;
// A trailing dot: "." in "acme.com." matches; "acme.com" has none.
// https://regex101.com/?flavor=javascript&regex=%5C.%24&testString=acme.com.
const TRAILING_DOT = /\.$/;

/** "HTTPS://Go.Acme.com/x" as "go.acme.com"; "" when it isn't a hostname. */
export function typedHost(raw: string): string {
  const h = raw.trim().toLowerCase().replace(SCHEME, "").replace(AFTER_HOST, "").replace(TRAILING_DOT, "");
  return HOSTNAME.test(h) ? h : "";
}
