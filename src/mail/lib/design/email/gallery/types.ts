// The email template gallery (docs/email-templates-plan.md): what a template is, its use cases, and the industries the
// first wave covers. Industries are the form gallery's own, so both galleries say the same names. Browser and server.

import type { Industry } from "./industries.ts";
import type { Section } from "../doc.ts";

export const USE_CASES = [
  { id: "account", label: "Accounts and sign-in", blurb: "Codes, links and invites." },
  { id: "orders", label: "Orders and payments", blurb: "Order, receipt and billing emails." },
  { id: "alerts", label: "Alerts", blurb: "Something happened that a person should know." },
  { id: "bookings", label: "Bookings and events", blurb: "Confirmations, reminders and what to bring." },
  { id: "welcome", label: "Welcome and onboarding", blurb: "The first steps after signing up." },
  { id: "follow-up", label: "Requests and follow-up", blurb: "An answer to something a person sent you." },
  { id: "thanks", label: "Thank-you and feedback", blurb: "After an order, a visit or a project." },
  // Campaigns only (campaigns.ts).
  { id: "newsletters", label: "Newsletters", blurb: "Regular news for people who asked for it." },
  { id: "launches", label: "Launches and news", blurb: "A new product, feature or announcement." },
  { id: "offers", label: "Offers", blurb: "Sales, discounts and gift ideas." },
  { id: "events", label: "Events", blurb: "Invites, and a thank-you after." },
  { id: "win-back", label: "Seasonal", blurb: "Holidays and yearly reminders." },
] as const;
/** Sample brands an email can ask for by name (brands.ts). */
export type SampleBrandKey = "pottery" | "coffee" | "paper" | "cycles" | "garden" | "reader" | "app" | "school";
export type UseCaseId = (typeof USE_CASES)[number]["id"];

/** The industries with emails of their own so far, in the order the plan lists them. */
export const WAVE_ONE = ["saas", "ecommerce", "agency", "consulting", "healthcare", "real_estate", "education", "legal", "fitness", "nonprofit", "food", "construction"] as const satisfies readonly Industry[];

export type EmailTemplate = {
  /** Its address on the website and its key in the app; never changes once live. */
  slug: string;
  name: string;
  useCase: UseCaseId;
  /** "general" is Any business. */
  industry: Industry;
  subject: string;
  /** Two more subjects to try. */
  alts: [string, string];
  preheader: string;
  /** One line on what it's for. */
  blurb: string;
  /** When to send it. */
  when: string;
  /** One tip, with its reason. */
  tip: string;
  /** "auto" when a workflow can send it by itself; "you" when a person sends it. */
  sends: "auto" | "you";
  /** The made-up brand it shows in, when its use case's usual one doesn't suit the words. */
  brand?: SampleBrandKey;
  /** What its {{fields}} hold in previews. An email with these goes in as it is; the others get the business's words first. */
  data?: Record<string, string>;
  make: () => Section[];
};

/** An industry's emails: each entry gets the industry. */
export const define = (industry: Industry, list: Omit<EmailTemplate, "industry">[]): EmailTemplate[] => list.map((t) => ({ ...t, industry }));
