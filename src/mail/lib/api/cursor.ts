import { isUuid } from "../uuid.ts";

// Where a page of rows ends: the last row's time and ID. The time stays as the database wrote it, to the microsecond, so
// two rows made in the same millisecond are never skipped or shown twice. Pure.

export type PageEnd = { created_at: string; id: string };

// A time as Postgres writes it in JSON: "2026-12-15T10:00:00.123456+00:00".
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,6})?(Z|[+-]\d\d:\d\d)$/;

export const pageCursor = (r: PageEnd) => Buffer.from(JSON.stringify([r.created_at, r.id])).toString("base64url");

/** The row a next_cursor stands for, or null when it isn't one. */
export function readPageCursor(cursor: string): PageEnd | null {
  try {
    const [at, id] = JSON.parse(Buffer.from(cursor, "base64url").toString()) as unknown[];
    return typeof at === "string" && TIME.test(at) && !Number.isNaN(Date.parse(at)) && typeof id === "string" && isUuid(id) ? { created_at: at, id } : null;
  } catch {
    return null;
  }
}
