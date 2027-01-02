// The one way an API route reads a JSON body. A body can be anything someone sends, "null" and "[]" included, so it's
// an object or nothing before a route looks inside. tests/gates.test.ts fails on a route that calls request.json().

import { textLimited } from "./readLimited.ts";

/** The JSON object in a text, or null when it holds anything else. */
export function parseObject(text: string): Record<string, unknown> | null {
  try {
    const b = JSON.parse(text) as unknown;
    return b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** More than any call needs: 10 MB of files is 14 MB in base64. */
export const MAX_BODY = 20 * 1024 * 1024;

/** A request's JSON object, or null when its body is anything else, or too big to read. */
export const jsonBody = async (request: Request, max = MAX_BODY) => parseObject((await textLimited(request, max).catch(() => null)) ?? "");

export const TOO_BIG = Symbol("too big");
/** Any JSON value. Undefined when it isn't JSON, TOO_BIG when it's over `max` bytes. */
export async function anyJson(request: Request, max = MAX_BODY): Promise<unknown> {
  try {
    const text = await textLimited(request, max);
    return text === null ? TOO_BIG : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** A request's JSON object, or an empty one: every field then reads as missing, which each route already answers. */
export const bodyOf = async (request: Request): Promise<Record<string, unknown>> => (await jsonBody(request)) ?? {};
