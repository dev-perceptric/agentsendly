import { Check, Plus } from "lucide-react";
import { PixelField } from "@/components/PixelField";
import { LinkButton } from "@/components/ui";
import { canManage, getCtx } from "@/lib/session";
import { adminClient } from "@/lib/supabase/server";

const STEPS = ["Add your domain", "Design an email", "Get an API key"];

/** What's already there, so the page opens on the first thing that isn't. */
async function doneSteps(workspaceId: string): Promise<boolean[]> {
  const db = adminClient().schema("mail");
  const some = async (q: PromiseLike<{ count: number | null; error: { message: string } | null }>) => {
    const { count, error } = await q;
    if (error) throw new Error(error.message);
    return (count ?? 0) > 0;
  };
  return Promise.all([
    some(db.from("sending_domains").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId)),
    some(db.from("emails").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId)),
    some(db.from("api_keys").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).is("revoked_at", null)),
  ]);
}

export default async function WelcomePage() {
  const ctx = await getCtx();
  const done = await doneSteps(ctx.workspaceId);
  // Only owners and admins add domains and make keys, so everyone else starts with an email.
  const at = canManage(ctx.role) ? done.findIndex((d) => !d) : 1;
  const step = at < 0 ? STEPS.length : at;
  const screen = [
    { title: "Add your domain", line: "Emails come from you, not from us.", href: "/domains/new", go: "Add domain" },
    { title: "Design an email", line: "Start from a template or a blank page.", href: "/emails", go: "New email" },
    { title: "Get an API key", line: "Your app sends with one call.", href: "/keys", go: "New key" },
    { title: "You're ready", line: "Send your first email from your code.", href: "/emails", go: "Open emails" },
  ][step];
  return (
    <div data-field="" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">
      <PixelField />
      <div className="relative mx-auto flex w-full max-w-[720px] flex-col gap-10 px-4 py-10 md:py-16">
        <ol className="grid gap-px overflow-hidden rounded-md bg-line shadow-card sm:grid-cols-3" aria-label="Progress">
          {STEPS.map((label, i) => {
            const on = i === step;
            return (
              <li key={label} aria-current={on ? "step" : undefined} className={`flex h-12 min-w-0 items-center gap-3 px-4 text-[14px] ${on || done[i] ? "bg-panel text-ink" : "bg-paper text-muted"}`}>
                <span className={`flex size-5 shrink-0 items-center justify-center font-mono text-[12px] ${done[i] ? "bg-ink text-white" : on ? "px-fill text-white" : "bg-panel shadow-chip"}`}>{done[i] ? <Check size={12} /> : i + 1}</span>
                <span className="truncate">{label}</span>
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
            <LinkButton href={screen.href}>
              {step < STEPS.length ? <Plus /> : null} {screen.go}
            </LinkButton>
            {step < STEPS.length ? (
              <LinkButton href="/emails" variant="plain">
                Skip
              </LinkButton>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
