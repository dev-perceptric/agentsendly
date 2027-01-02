// What the homepage and /pricing both say about paying. The prices are in src/lib/plans.ts.

/** What one thing you do takes from the month. */
export const COUNTS: [what: string, count: string][] = [
  ["An email to one person", "1"],
  ["Each person in a campaign", "1"],
  ["Its cc and bcc copies", "0"],
  ["A repeat with the same key", "0"],
  ["A blocked address", "0"],
  ["Anything sent with a test key", "0"],
];

export const MONTH_FULL: [string, string] = ["What happens when I reach my monthly limit?", "We email you at 80%. At 100%, new sends are refused with a clear error until the next month or a bigger plan. You’re never charged extra."];
export const DAILY_LIMIT: [string, string] = ["Is there a daily limit?", "In the first weeks, yes. A new workspace starts at 1,000 a day and the limit doubles every week, because inboxes don’t trust a new sender that starts with a lot. After six weeks it’s gone."];

/** The questions on /pricing. */
export const PRICING_FAQ: [string, string][] = [
  ["What does Free leave out?", "Sending campaigns and running automations. You can build and test both, and the rest works as it does on a paid plan."],
  MONTH_FULL,
  ["Can I change plans or cancel?", "Any time, in Settings, under Billing. It’s handled by Stripe, and there’s no contract."],
  DAILY_LIMIT,
  ["Do I pay for contacts?", "No. You pay for the emails you send, however many people are on your lists, up to 1,000,000 in a workspace."],
  ["How many domains can I use?", "Up to 20 in a workspace, on every plan. Teammates aren’t limited."],
];
