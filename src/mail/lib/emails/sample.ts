// Made-up values for an email's {{fields}}, and the fields nothing can fill. Runs anywhere.

import { dataTokens } from "./merge.ts";

const SAMPLES: Record<string, string> = { first_name: "Ana", last_name: "Silva", company: "Acme", title: "Founder" };
/** A made-up value for a detail: a test send or the example call. */
export function sampleOf(key: string): string {
  if (SAMPLES[key]) return SAMPLES[key];
  if (/code|otp|pin/i.test(key)) return "482913";
  if (/minutes|hours|days|left/i.test(key)) return "10";
  if (/url|link/i.test(key)) return "https://example.com";
  if (/date|day|time|expires/i.test(key)) return "Friday, March 6";
  if (/amount|total|price/i.test(key)) return "$49.00";
  if (/email/i.test(key)) return "ana@example.com";
  if (/number|count|_id$|^id$|order/i.test(key)) return "1042";
  if (/name/i.test(key)) return "Ana Silva";
  return key.replace(/_/g, " ");
}

/** A {{…}} no email can fill, like {{order.id}}: it would go out as typed. */
export function brokenFields(texts: string[]): string[] {
  const out = new Set<string>();
  for (const t of texts) {
    const good = new Set(dataTokens(t).map((x) => x.start));
    for (const m of t.matchAll(/\{\{[^{}\n]{0,120}\}\}/g)) if (!good.has(m.index!)) out.add(m[0]);
  }
  return [...out];
}
