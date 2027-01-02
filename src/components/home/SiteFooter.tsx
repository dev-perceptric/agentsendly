import Link from "next/link";
import { Logo } from "../Logo";
import { PixelField } from "../PixelField";

/** The foot of the homepage and the feature pages. */
export function SiteFooter({ home = false }: { home?: boolean }) {
  const at = (hash: string) => (home ? hash : `/${hash}`);
  return (
    <footer className="f">
      <div className="fg">
        <div>
          <a className="logo" href={at("#home")} aria-label="AgentSendly">
            <Logo title="" />
          </a>
          <p className="mut">Email for apps and AI agents.</p>
        </div>
        <div>
          <h4>Product</h4>
          <Link href="/features">Features</Link>
          <a href={at("#how")}>How it works</a>
          <a href={at("#product")}>Logs</a>
          <a href={at("#usecases")}>Use cases</a>
          <Link href="/pricing">Pricing</Link>
        </div>
        <div>
          <h4>Developers</h4>
          <Link href="/docs">Docs</Link>
          <Link href="/features/email-api">REST API</Link>
          <Link href="/features/smtp">SMTP</Link>
          <Link href="/features/mcp">MCP server</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link href="/signup">Create an account</Link>
          <Link href="/login">Sign in</Link>
        </div>
        <div>
          <h4>More</h4>
          <Link href="/blog">Blog</Link>
          <a href={at("#faq")}>FAQ</a>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy Policy</Link>
        </div>
      </div>
      <div className="fw" data-field="">
        <PixelField kind="word" />
      </div>
    </footer>
  );
}
