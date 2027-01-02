// The webhook events, with their labels. Runs anywhere; the sender is in endpoints.ts (server only). An open
// made by a mail scanner or a privacy proxy isn't sent, and a click counts only on a link that's the same for everyone.

export const WEBHOOK_EVENTS = ["email.sent", "email.delivered", "email.opened", "email.clicked", "email.bounced", "email.complained", "email.suppressed", "email.failed", "email.replied", "contact.unsubscribed", "contact.resubscribed"] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

export const EVENT_LABEL: Record<WebhookEvent, string> = {
  "email.sent": "Sent",
  "email.delivered": "Delivered",
  "email.opened": "Opened",
  "email.clicked": "Clicked",
  "email.bounced": "Bounced",
  "email.complained": "Marked as spam",
  "email.suppressed": "Blocked address",
  "email.failed": "Failed",
  "email.replied": "Replied",
  "contact.unsubscribed": "Unsubscribed",
  "contact.resubscribed": "Subscribed again",
};

/** The events in the groups the endpoint dialog shows. */
export const EVENT_GROUPS: { id: "email" | "contact"; label: string; events: readonly WebhookEvent[] }[] = [
  { id: "email", label: "Emails", events: WEBHOOK_EVENTS.filter((e) => e.startsWith("email.")) },
  { id: "contact", label: "People", events: WEBHOOK_EVENTS.filter((e) => e.startsWith("contact.")) },
];

export const isEvent = (v: unknown): v is WebhookEvent => typeof v === "string" && (WEBHOOK_EVENTS as readonly string[]).includes(v);

/** An event in words, for a list. */
export const eventName = (e: string) => (isEvent(e) ? EVENT_LABEL[e] : e);
