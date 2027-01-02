import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PixelField } from "@/components/PixelField";
import { Button, LinkButton } from "@/components/ui";
import { canManage, getCtx } from "@/lib/session";
import { welcomeSteps } from "@/lib/welcome";
import { skipWelcome } from "./actions";

export const metadata: Metadata = { title: "Get started" };

// The first steps of a workspace, in the order that gets an email out soonest: one to yourself needs no DNS. What's done
// is read from what was really sent, made and verified.
const STEPS = [
  { name: "Send to yourself", title: "Send yourself an email", line: "Start from a template, then press Send test. No domain needed.", href: "/emails", go: "Open emails" },
  { name: "Get an API key", title: "Get an API key", line: "Your app or your AI sends with it.", href: "/keys", go: "New key" },
  { name: "Verify your domain", title: "Verify your domain", line: "Then you can email anyone, from your own address.", href: "/domains", go: "Open domains" },
  { name: "Go live", title: "Send your first real email", line: "From your code or your AI, from your own domain.", href: "/docs", go: "See the code" },
];
const DONE = { title: "You’re live", line: "Logs shows what happens to each email.", href: "/logs", go: "Open logs" };

export default async function WelcomePage() {
  const ctx = await getCtx();
  const done = await welcomeSteps(ctx.workspaceId);
  // Only owners and admins make keys and add domains, so everyone else starts with an email.
  const at = done[3] ? STEPS.length : canManage(ctx.role) ? done.findIndex((d) => !d) : 0;
  const screen = STEPS[at] ?? DONE;
  return (
    <div data-field="" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <PixelField />
      <div className="relative mx-auto flex w-full max-w-[860px] flex-col gap-10 px-4 py-10 md:py-16">
        <ol className="grid gap-px overflow-hidden rounded-md bg-line shadow-card sm:grid-cols-2 lg:grid-cols-4" aria-label="Progress">
          {STEPS.map(({ name }, i) => {
            const on = i === at;
            return (
              <li key={name} aria-current={on ? "step" : undefined} className={`flex h-12 min-w-0 items-center gap-3 px-4 text-[14px] ${on || done[i] ? "bg-panel text-ink" : "bg-paper text-muted"}`}>
                <span className={`flex size-5 shrink-0 items-center justify-center font-mono text-[12px] ${done[i] ? "bg-ink text-white" : on ? "px-fill text-white" : "bg-panel shadow-chip"}`}>{done[i] ? <Check size={12} aria-label="Done" /> : i + 1}</span>
                <span className="truncate">{name}</span>
              </li>
            );
          })}
        </ol>
        <section className="flex flex-col items-start gap-5">
          <h1 className="text-[44px] leading-[1.08] max-sm:text-[34px]">
            {screen.title}
            <br />
            <span className="text-muted">{screen.line}</span>
          </h1>
          <div className="flex flex-wrap gap-2">
            <LinkButton href={screen.href}>{screen.go}</LinkButton>
            {at < STEPS.length ? (
              <form action={skipWelcome}>
                <Button type="submit" variant="plain">
                  Skip setup
                </Button>
              </form>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
