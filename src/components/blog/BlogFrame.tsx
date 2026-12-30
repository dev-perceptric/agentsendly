import Link from "next/link";
import { Logo } from "@/components/Logo";

// The blog's header and footer, ruled like the homepage.

const COL = "mx-auto w-[calc(100%-32px)] max-w-[1168px] border-x border-line px-5 sm:px-8";
export { COL };
const BUTTON = "inline-flex h-10 items-center justify-center rounded-full px-5 text-[14px] whitespace-nowrap transition-colors max-sm:h-11";
export const PRIMARY = `${BUTTON} bg-ink text-paper hover:bg-signal hover:text-on-signal`;
export const PLAIN = `${BUTTON} bg-panel text-ink shadow-[0_0_0_1px_var(--border-medium)] hover:shadow-[0_0_0_1px_var(--text-primary)]`;

export function BlogFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-body">
      <header className="sticky top-0 z-20 border-b border-line bg-paper">
        <div className={`plus ${COL} flex h-[68px] items-center gap-8`}>
          <Link href="/" aria-label="AgentSendly">
            <Logo title="" className="h-6 w-auto" />
          </Link>
          <nav aria-label="Site" className="hidden gap-6 text-[14px] text-muted md:flex">
            <Link href="/blog" className="text-ink">Blog</Link>
            <Link href="/docs" className="hover:text-ink">Docs</Link>
            <Link href="/#pricing" className="hover:text-ink">Pricing</Link>
          </nav>
          <div className="ml-auto flex gap-3">
            <Link href="/login" className={`${PLAIN} max-sm:hidden`}>Sign in</Link>
            <Link href="/signup" className={PRIMARY}>Start free</Link>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-line">
        <div className={`${COL} flex flex-wrap items-center gap-x-6 gap-y-3 pt-8 pb-[calc(32px+var(--consent-space,0px))] text-[14px] text-muted`}>
          <span className="mr-auto">Transactional email for apps and AI agents.</span>
          {[["/blog", "Blog"], ["/docs", "Docs"], ["/terms", "Terms"], ["/privacy", "Privacy Policy"]].map(([href, name]) => (
            <Link key={href} href={href} className="hover:text-ink max-sm:py-2">{name}</Link>
          ))}
        </div>
      </footer>
    </div>
  );
}

/** "December 30, 2026" */
export const dateOf = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
