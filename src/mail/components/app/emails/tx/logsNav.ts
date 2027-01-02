import type { SectionNav, ViewProps } from "../../ui";

/** Logs has two tabs, each with its own address: the emails that went, and the API requests. */
export const logsNav = (current: "emails" | "requests", navigate: ViewProps["navigate"]): SectionNav => ({
  title: "Logs",
  current,
  tabs: [
    { value: "emails", label: "Emails" },
    { value: "requests", label: "API requests" },
  ],
  onPick: (v) => navigate("emails", v === "requests" ? "logs/requests" : "logs"),
});
