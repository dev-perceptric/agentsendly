// Whether an address is one a key may be used from. Ranges come from the database (mail.clean_ips), as "203.0.113.7/32" or "2001:db8::/48".

import { BlockList, isIP } from "node:net";

/** An IPv4 address some servers write as IPv6: "::ffff:203.0.113.7" is 203.0.113.7. */
const plain = (ip: string) => ip.trim().replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, "");

/** True when `ip` is in one of the ranges. An address we can't read is in none. */
export function ipAllowed(ip: string, ranges: readonly string[]): boolean {
  const at = plain(ip);
  const v = isIP(at);
  if (!v) return false;
  const list = new BlockList();
  for (const r of ranges) {
    const [net = "", bits] = r.split("/");
    const family = isIP(net);
    if (family) list.addSubnet(net, bits ? Number(bits) : family === 4 ? 32 : 128, family === 4 ? "ipv4" : "ipv6");
  }
  return list.check(at, v === 4 ? "ipv4" : "ipv6");
}
