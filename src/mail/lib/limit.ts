// A plain counter for each minute, in this server's memory.

const buckets = new Map<string, { n: number; reset: number }>();

/** Whether `key` already used up its minute, without counting this time. */
export function spent(key: string, max: number, now = Date.now()): boolean {
  const b = buckets.get(key);
  return !!b && b.reset >= now && b.n >= max;
}

export function allowed(key: string, max: number, now = Date.now()): boolean {
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    if (buckets.size > 50_000) buckets.clear();
    buckets.set(key, { n: 1, reset: now + 60_000 });
    return true;
  }
  b.n++;
  return b.n <= max;
}
