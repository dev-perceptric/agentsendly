import "server-only";
import { retryIn, take } from "@/lib/limits";

// The AI's turns a workspace may take in a day. Counted before the model is called, so a loop can't run up the bill.

const DAY_S = 86_400;
const TURNS_A_DAY = 100;

/** Null when a turn may go ahead, or the answer to give when the day's turns are used up. */
export async function noTurnsLeft(ws: string): Promise<Response | null> {
  const wait = await take(`ai:${ws}`, { windowS: DAY_S, max: TURNS_A_DAY });
  return wait ? Response.json({ error: `You've used today's ${TURNS_A_DAY} AI turns. ${retryIn(wait)}` }, { status: 429 }) : null;
}
