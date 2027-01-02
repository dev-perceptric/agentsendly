// A campaign's A/B test: two versions, and how the audience is split between them. The database does the splitting and
// picks the winner (mail.campaigns_step in 010_goals.sql). Pure.

export type AbBy = "opens" | "clicks" | "goal";
/** `share` percent of everyone is in the test, half with each version, and the better one goes to the rest. */
export type Ab = { split: "half" } | { split: "test"; share: number; by: AbBy; hours: number };
export type Version = "a" | "b";

export const NEW_TEST = { split: "test", share: 20, by: "clicks", hours: 4 } as const satisfies Ab;
export const SHARES = [10, 20, 30, 40, 50];
export const WAITS = [1, 2, 4, 8, 12, 24, 48, 72, 168];

const n = (x: number) => x.toLocaleString("en-US");
const DAY = 24;
export const hoursWords = (h: number) => (h >= DAY * 2 && h % DAY === 0 ? `${h / DAY} days` : h === 1 ? "1 hour" : `${h} hours`);
export const byWords: Record<AbBy, string> = { opens: "more opens", clicks: "more clicks", goal: "more people reaching the goal" };

export function abWords(ab: Ab): string {
  if (ab.split === "half") return "Half get A, half get B";
  return `${ab.share}% try both, then the one with ${byWords[ab.by]} goes to the rest`;
}
/** How many people are in the test: what the database picks too. */
export const inTest = (ab: Ab, people: number) => (ab.split === "half" ? people : Math.min(people, Math.max(2, Math.ceil((people * ab.share) / 100))));
/** What happens, in a line, before it's sent. */
export function abLine(ab: Ab, people: number): string {
  if (ab.split === "half") return `Version A goes to ${n(Math.ceil(people / 2))} people and version B to ${n(Math.floor(people / 2))}.`;
  const first = inTest(ab, people);
  return `${n(first)} people get it first, half with each version. ${hoursWords(ab.hours)} after the last of those, the one with ${byWords[ab.by]} goes to the other ${n(people - first)}.`;
}
/** Whether a campaign is still trying both versions. */
export const isTesting = (c: { status: string; ab?: Ab | null; b?: unknown; winner?: Version | null; stopped_at: string | null }) => c.status === "sending" && !!c.b && c.ab?.split === "test" && !c.winner && !c.stopped_at;
