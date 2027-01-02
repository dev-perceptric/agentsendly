// Reads what comes in only up to a size, so nobody fills the server's memory: a request's body, or the answer of an
// address a person gave. Content-Length is only what the other side says, so what arrives is counted.

const join = (parts: Uint8Array[], n: number) => {
  const out = new Uint8Array(n);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};

type Readable = Pick<Response, "body" | "headers">;

/** All the bytes, or null when there are more than `max`. What's left isn't read. */
export async function readLimited(from: Readable, max: number): Promise<Uint8Array | null> {
  if (Number(from.headers.get("content-length") ?? 0) > max) {
    await from.body?.cancel().catch((e: Error) => void e);
    return null;
  }
  const r = await readUpTo(from, max);
  return r.more ? null : r.bytes;
}

/** The first `max` bytes, and whether there were more. */
export async function readUpTo(from: Readable, max: number): Promise<{ bytes: Uint8Array; more: boolean }> {
  if (!from.body) return { bytes: new Uint8Array(0), more: false };
  const reader = from.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return { bytes: join(parts, n), more: false };
    const left = max - n;
    if (value.length > left) {
      if (left > 0) parts.push(value.subarray(0, left));
      await reader.cancel().catch((e: Error) => void e);
      return { bytes: join(parts, max), more: true };
    }
    parts.push(value);
    n += value.length;
  }
}

/** A body's text, or null when it's over `max` bytes. */
export async function textLimited(from: Readable, max: number): Promise<string | null> {
  const bytes = await readLimited(from, max);
  return bytes && new TextDecoder().decode(bytes);
}
