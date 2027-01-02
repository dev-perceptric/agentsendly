// The email to a workspace's owners when something about its sending needs them (docs/transactional-build.md): a
// domain's records went missing, a domain was turned off, transactional emails paused, or the month's transactional
// emails are nearly or all used. Sent by the sending_note job (worker-intel/jobs/sendingNote.ts).

import type { MailParts } from "../mail/parts.ts";
import { bigNumber, checks, label, recordList, steps, systemMail, type Panel } from "../mail/kit.ts";
import type { DnsRecord } from "./domains.ts";

export type SendingAbout = "domain_failing" | "domain_off" | "tx_paused" | "tx_limit" | "campaigns_paused" | "campaign_held" | "automation_held" | "key_made" | "key_ending";

/** What sending_note_info answers (231, 232). */
export type SendingInfo = {
  workspace: string;
  owners: string[];
  domain?: string | null;
  /** When a failing domain is turned off, as an ISO time. */
  until?: string | null;
  records?: DnsRecord[] | null;
  reason?: string | null;
  sends?: number | null;
  cap?: number | null;
  /** The campaign that's waiting (005). */
  campaign?: { id: string; name: string } | null;
  /** The automation that was paused (006). */
  automation?: { id: string; name: string } | null;
  /** The API key that was made or is about to end (014). */
  key?: { name: string; prefix: string; scopes: string[] | null; by: string | null; made_at: string; expires_at: string | null } | null;
};

const FULL = 100;
const n = (x: number | null | undefined) => (x ?? 0).toLocaleString("en-US");
const day = (iso: string) => `${new Date(iso).toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC`;

type Words = { subject: string; kicker: string; title: string; line: string; panel: Panel; visual: string; next?: { title: string; line: string }[]; button: string; path: string; records?: DnsRecord[] };

/** Every record of the domain by name, found or missing, so what's left to fix is plain to see. */
const recordChecks = (i: SendingInfo) => checks((i.records ?? []).map((r) => ({ text: `${r.type} ${r.name}`, ok: r.status === "verified", mono: true })));

function words(about: SendingAbout, i: SendingInfo, share: number): Words {
  const missing = (i.records ?? []).filter((r) => r.status !== "verified");
  const domain = i.domain ?? "your domain";
  const count = missing.length === 1 ? "One record" : `${n(missing.length)} records`;
  switch (about) {
    case "domain_failing":
      return {
        subject: `${domain}: DNS records are missing`,
        kicker: "Still sending",
        title: missing.length ? `${count} to put back` : "Your DNS needs a quick look",
        line: `Your emails are still going out. Some DNS records for ${domain} are no longer detected, so put them back${i.until ? ` by ${day(i.until)}` : " within 72 hours"} and nobody will notice a thing.`,
        panel: "butter",
        visual: recordChecks(i),
        button: "Open Domains",
        path: "/domains",
        records: missing,
      };
    case "domain_off":
      return {
        subject: `${domain} stopped sending`,
        kicker: "Sending stopped",
        title: missing.length ? `${count} to get sending again` : "Your domain stopped sending",
        line: `The DNS records for ${domain} are still missing, so sending from this domain has stopped. Add the records below and sending resumes automatically.`,
        panel: "butter",
        visual: recordChecks(i),
        button: "Open Domains",
        path: "/domains",
        records: missing,
      };
    case "tx_paused":
      return {
        subject: "Transactional emails are paused",
        kicker: "Paused to protect your sending",
        title: "We paused these before they could hurt your name",
        line: `${i.reason || "Too many of your transactional emails bounced or were marked as spam"}. New emails are rejected until you resume sending, and queued emails are kept. Your campaigns aren't affected.`,
        panel: "butter",
        visual: checks([
          { text: "Campaigns are sending", ok: true },
          { text: "Queued emails are kept", ok: true },
          { text: "Transactional emails are paused", ok: false },
        ]),
        next: [
          { title: "Look at what bounced", line: "The log shows each address and the reason" },
          { title: "Remove those addresses in your app", line: "So the next send is a clean one" },
          { title: "Resume sending", line: "Queued emails go out from there" },
        ],
        button: "Open the log",
        path: "/logs",
      };
    case "campaigns_paused":
      return {
        subject: "Your campaigns and automations are paused",
        kicker: "Paused to protect your sending",
        title: "We paused these before they could hurt your name",
        line: `${i.reason || "Too many of your campaign and automation emails bounced or were marked as spam"}. Nobody else gets one until you resume. The emails your app sends aren't affected.`,
        panel: "butter",
        visual: checks([
          { text: "Your app's emails are sending", ok: true },
          { text: "Everyone still waiting is kept", ok: true },
          { text: "Campaigns and automations are paused", ok: false },
        ]),
        next: [
          { title: "Open the campaign's results", line: "They show who bounced and who marked it as spam" },
          { title: "Take out people who didn't sign up", line: "Old lists are where most bounces come from" },
          { title: "Resume sending", line: "The rest goes out from there" },
        ],
        button: "Open Campaigns",
        path: "/campaigns",
      };
    case "campaign_held":
      return {
        subject: `${i.campaign?.name ?? "Your campaign"} is waiting for you`,
        kicker: "Paused",
        title: "One thing to fix before it goes on",
        line: `${i.campaign?.name ?? "Your campaign"} couldn't go on. ${(i.reason || "Something needs a look").replace(/\.$/, "")}. Once that's fixed, press Resume and it carries on where it stopped.`,
        panel: "butter",
        visual: checks([{ text: (i.reason || "Something needs a look").replace(/\.$/, ""), ok: false }]),
        button: "Open the campaign",
        path: i.campaign ? `/campaigns/${i.campaign.id}` : "/campaigns",
      };
    case "automation_held":
      return {
        subject: `${i.automation?.name ?? "Your automation"} is waiting for you`,
        kicker: "Paused",
        title: "One thing to fix before it goes on",
        line: `${i.automation?.name ?? "Your automation"} couldn't go on. ${(i.reason || "Something needs a look").replace(/\.$/, "")}. Everyone inside keeps their place. Once that's fixed, press Resume and it carries on.`,
        panel: "butter",
        visual: checks([{ text: (i.reason || "Something needs a look").replace(/\.$/, ""), ok: false }]),
        button: "Open the automation",
        path: i.automation ? `/automations/${i.automation.id}` : "/automations",
      };
    case "key_made":
      return {
        subject: `New API key: ${i.key?.name ?? "a key"}`,
        kicker: "Just so you know",
        title: "Someone made an API key",
        line: `${i.key?.by ?? "Someone"} made the key “${i.key?.name ?? ""}” in ${i.workspace}. If you expected this, there's nothing to do.`,
        panel: "butter",
        visual: checks([
          { text: `Starts with ${i.key?.prefix ?? "as_"}`, ok: true, mono: true },
          { text: i.key?.scopes?.length ? `Can use ${i.key.scopes.join(", ")}` : "Full access", ok: true },
        ]),
        next: [
          { title: "Didn't expect it? Revoke it", line: "It stops working within seconds" },
          { title: "Then check who's in your workspace", line: "And turn on two-factor sign-in for everyone" },
        ],
        button: "Open API keys",
        path: "/keys",
      };
    case "key_ending":
      return {
        subject: `Your API key “${i.key?.name ?? ""}” ends soon`,
        kicker: "Still working",
        title: "Time for a new key",
        line: `The key “${i.key?.name ?? ""}” in ${i.workspace} stops working ${i.key?.expires_at ? `on ${day(i.key.expires_at)}` : "within a week"}, and your app still uses it.`,
        panel: "butter",
        visual: checks([{ text: `Starts with ${i.key?.prefix ?? "as_"}`, ok: false, mono: true }]),
        next: [
          { title: "Press Replace in API keys", line: "You get a new key with the same limits" },
          { title: "Put it in your app", line: "The old one keeps working while you do" },
        ],
        button: "Open API keys",
        path: "/keys",
      };
    case "tx_limit":
      return share >= FULL
        ? {
            subject: "You've reached this month's email limit",
            kicker: "A full month",
            title: "You've filled this month's plan",
            line: `${i.workspace} has sent ${n(i.sends)} emails this month, the maximum for its plan. New emails are rejected until the 1st, or until you change your plan.`,
            panel: "butter",
            visual: bigNumber({ value: n(i.sends), label: "Emails this month", share: 1, tone: "butter" }),
            button: "View plans",
            path: "/settings?tab=billing",
          }
        : {
            subject: `${share}% of your emails are used`,
            kicker: "Growing fast",
            title: "Your app is keeping busy",
            line: `${i.workspace} has sent ${n(i.sends)} of the ${n(i.cap)} emails its plan includes each month. At ${n(i.cap)}, new emails are rejected until the 1st, so this is a good moment to add room.`,
            panel: "butter",
            visual: bigNumber({ value: n(i.sends), label: `Of ${n(i.cap)} emails this month`, share: share / FULL, tone: "butter" }),
            button: "View plans",
            path: "/settings?tab=billing",
          };
  }
}

export function sendingEmail(about: SendingAbout, i: SendingInfo, o: { base: string; share?: number }): MailParts {
  const w = words(about, i, o.share ?? FULL);
  return systemMail({
    subject: w.subject,
    preheader: w.line,
    kicker: w.kicker,
    title: w.title,
    sub: w.line,
    panel: w.panel,
    visual: w.visual,
    body: w.records?.length ? label("Records to add") + recordList(w.records) : w.next ? steps(w.next) : "",
    button: { label: w.button, url: `${o.base.replace(/\/$/, "")}${w.path}` },
    text: w.records?.length ? w.records.map((r) => `${r.type}  ${r.name}\n      ${r.value}`) : (w.next ?? []).map((s, k) => `${k + 1}. ${s.title}: ${s.line}`),
    foot: `You're receiving this email because you own ${i.workspace} on AgentSendly.`,
  });
}
