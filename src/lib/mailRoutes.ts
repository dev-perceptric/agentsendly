// Where each email screen lives. The email screens open each other with navigate(view, id); the app turns that into an
// address here. Pure, so the tests read the same table.

export type MailRoute = "emails" | "audience" | "campaigns" | "automations" | "inbox" | "settings";

/** The address for navigate("emails", "domains/new"), navigate("emails", "<email id>"), navigate("settings", "billing"). */
export function mailHref(route: string, id = "", query = ""): string {
  const q = query ? `?${query}` : "";
  if (route === "settings") return id ? `/settings?tab=${encodeURIComponent(id)}` : "/settings";
  const rest = id.replace(/^\/+|\/+$/g, "");
  if (route === "audience" || route === "campaigns" || route === "automations" || route === "inbox") return `/${route}${rest ? `/${rest}` : ""}${q}`;
  const [first, ...more] = rest.split("/");
  if (first === "domains" || first === "logs") return `/${rest}${q}`;
  // The email screens' own name for the list and the logs.
  if (first === "transactional") return more[0] === "logs" ? `/${more.join("/")}${q}` : more[0] ? `/emails/${more.join("/")}${q}` : `/emails${q}`;
  return rest ? `/emails/${rest}${q}` : `/emails${q}`;
}
