// The features that have a page of their own: /features, the Features menu and /features/<slug> are all made from this
// list. Only what the app does today goes in it; tests/features.test.ts checks the numbers against the code.
import { AI } from "./ai.ts";
import { AUDIENCE } from "./audience.ts";
import { EMAIL } from "./email.ts";
import { PLATFORM } from "./platform.ts";
import type { Feature, Group } from "./types.ts";

/** The drawings of the product, in src/components/features/Demos.tsx. */
export const DEMOS = ["campaign", "flow", "event", "moments", "editor", "inbox", "reply", "segment", "import", "ai", "chat", "code", "webhook", "smtp", "logs", "results", "records", "blocked", "retry"] as const;

export const GROUPS: { name: Group; line: string }[] = [
  { name: "Email", line: "Design it, send it and hear back" },
  { name: "Audience", line: "The people you write to" },
  { name: "AI", line: "Help from Claude, ChatGPT and others" },
  { name: "Platform", line: "For your code, your domain and your team" },
];
export const FEATURES: Feature[] = [...EMAIL, ...AUDIENCE, ...AI, ...PLATFORM];
export const featureBy = (slug: string) => FEATURES.find((f) => f.slug === slug);
export const inGroup = (g: Group) => FEATURES.filter((f) => f.group === g);
export const featurePath = (slug: string) => `/features/${slug}`;
