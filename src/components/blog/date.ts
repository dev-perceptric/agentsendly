/** "December 30, 2026", from a day or a moment. */
export const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
