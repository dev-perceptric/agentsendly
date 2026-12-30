// Email that comes in waits in our S3 bucket (worker/setupSes.ts makes it), because SNS can't carry more than 150 KB.
// One read, then it's deleted; Amazon deletes what's left after two weeks. Uses the same key as sending.

import { createHash } from "node:crypto";
import { signV4, type Creds } from "./sigv4.ts";

export type S3Place = { bucket: string; key: string };

// Only our own bucket, and only names Amazon gives an email: nothing here needs encoding.
const BUCKET = /^agentsendly-[a-z0-9-]{3,50}$/;
const KEY = /^[A-Za-z0-9][A-Za-z0-9/_-]{0,200}$/;
/** Amazon takes up to 40 MB in. */
const MAX_BYTES = 45_000_000;

export class S3Error extends Error {}

/** The headers of a signed S3 call. */
export function s3Headers(o: { method: string; url: string; region: string; creds: Creds; body?: string; headers?: Record<string, string>; now?: Date }) {
  const hash = createHash("sha256").update(o.body ?? "", "utf8").digest("hex");
  return signV4({ ...o, service: "s3", headers: { ...o.headers, "x-amz-content-sha256": hash } });
}

export type Raw = { get(p: S3Place): Promise<Uint8Array | null>; remove(p: S3Place): Promise<void> };

/** Reads and deletes emails in our bucket. Null without Amazon's key. */
export function rawMail(env: NodeJS.ProcessEnv = process.env, fetchFn: typeof fetch = fetch): Raw | null {
  const creds = { accessKeyId: env.AWS_ACCESS_KEY_ID?.trim() ?? "", secretAccessKey: env.AWS_SECRET_ACCESS_KEY?.trim() ?? "" };
  if (!creds.accessKeyId || !creds.secretAccessKey) return null;
  const region = env.SES_REGION?.trim() || "us-east-2";
  const call = async (method: string, p: S3Place) => {
    if (!BUCKET.test(p.bucket) || !KEY.test(p.key)) throw new S3Error("That isn't our bucket");
    const url = `https://${p.bucket}.s3.${region}.amazonaws.com/${p.key}`;
    return fetchFn(url, { method, headers: s3Headers({ method, url, region, creds }), signal: AbortSignal.timeout(12_000) });
  };
  return {
    // Null when it's gone: read before, or older than two weeks.
    async get(p) {
      const res = await call("GET", p);
      if (res.status === 404) return null;
      if (!res.ok) throw new S3Error(`S3 answered ${res.status}`);
      if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) throw new S3Error("Too large");
      return new Uint8Array(await res.arrayBuffer());
    },
    async remove(p) {
      await (await call("DELETE", p)).body?.cancel();
    },
  };
}
