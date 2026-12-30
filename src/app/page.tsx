import type { Metadata } from "next";
import Link from "next/link";
import { Hairline } from "@/components/Hairline";
import { ChatDemo } from "@/components/home/ChatDemo";
import { CopyLine, Hero } from "@/components/home/Hero";
import { LogsDemo } from "@/components/home/LogsDemo";
import { Icon } from "@/components/home/parts";
import { Blocked, Code, Features, Final, Plans, Records, Retry, UseCases } from "@/components/home/Sections";
import "@/components/home/home.css";
import { Logo } from "@/components/Logo";
import { ToolLogo } from "@/components/ToolLogo";
import { PixelField } from "@/components/PixelField";
import { PLANS } from "@/lib/plans";

// The homepage, for people who are signed out (src/proxy.ts sends everyone else to their emails). Plans and prices come
// from plans.ts, the MCP and API addresses from APP_URL. Every claim here is something the app does today.

const TITLE = "AgentSendly: transactional email for apps and AI agents";
const ABOUT = "Design receipts, sign-in codes and alerts in a visual editor. Send them by API, SMTP or MCP, and see what happened to each one.";
export const metadata: Metadata = { title: TITLE, description: ABOUT, openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "AgentSendly" } };
// APP_URL is read when the server runs, not when it's built.
export const dynamic = "force-dynamic";

const WAYS: { figure: "plug" | "patch" | "laptop"; title: string; line: string; href: string; go: string }[] = [
  { figure: "patch", title: "From your code", line: "One request sends an email. If your tool only speaks SMTP, like WordPress or Supabase Auth, that works too.", href: "#developers", go: "See a request" },
  { figure: "plug", title: "From your agent", line: "Claude, ChatGPT and Cursor can send emails, look up what happened to one and unblock an address.", href: "#agents", go: "Get the address" },
  { figure: "laptop", title: "By hand", line: "Design emails, send a test, check a domain and read the logs yourself, together with your team.", href: "#product", go: "Try the logs" },
];

const COUNTS = [
  ["An email to one person", "1"],
  ["Its cc and bcc copies", "0"],
  ["A repeat with the same key", "0"],
  ["A blocked address", "0"],
  ["Anything sent with a test key", "0"],
];

const FAQ = [
  ["What is AgentSendly for?", "Two kinds of email. The first is what your app sends to one person because something happened, like a receipt or a sign-in code. The second is a campaign, on a paid plan: one email to many people who asked to hear from you, like your monthly news. Cold email and bought lists aren’t allowed, because they hurt how well everyone’s email gets delivered."],
  ["Do I need my own domain?", "Not to try it. Until you add one, you can send to yourself and the people in your workspace. To write to anyone else, add a domain and the DNS records we list."],
  ["Can the same email go out twice?", "Give each email a key, like order-1042. If your app sends the same request again, you get the first answer back and nothing new goes out. Your code and your AI can both do this."],
  ["What happens when I reach my monthly limit?", "We email you at 80%. At 100%, new sends are refused with a clear error until the next month or a bigger plan. You’re never charged extra."],
  ["Is there a daily limit?", "In the first weeks, yes. A new workspace starts at 1,000 a day and the limit doubles every week, because inboxes don’t trust a new sender that starts with a lot. After six weeks it’s gone."],
  ["What if emails bounce?", "An address that doesn’t exist is blocked after the first try. If too many bounce or get marked as spam, we pause sending and email you, so your domain’s name stays good."],
  ["Can my AI send without asking me?", "Only if you connect it and let it send. You can give it a key that only reads, or a test key that sends nothing, and take it away at any time."],
];

export default function Home() {
  const app = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const host = new URL(app).hostname;
  const free = PLANS.free.emails;
  return (
    <div className="home">
      <header className="top">
        <div className="in px">
          <a className="logo" href="#home" aria-label="AgentSendly">
            <Logo title="" />
          </a>
          <nav aria-label="Site">
            <a href="#how">How it works</a>
            <a href="#agents">Agents</a>
            <a href="#product">Logs</a>
            <a href="#usecases">Use cases</a>
            <a href="#developers">Developers</a>
            <Link href="/docs">Docs</Link>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="r">
            <Link className="btn" href="/login">
              Sign in
            </Link>
            <Link className="btn k" href="/signup">
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main>
        <Hero>
          <p className="lead">
            Tell{" "}
            <span className="who">
              <ToolLogo name="Claude" />
              Claude
            </span>{" "}
            or{" "}
            <span className="who">
              <ToolLogo name="ChatGPT" />
              ChatGPT
            </span>{" "}
            to send it, or call the API. Follow every email to the inbox.
          </p>
          <div className="row">
            <Link className="btn k" href="/signup">
              Start free
            </Link>
            <Link className="btn" href="/docs">
              Read the docs
            </Link>
          </div>
          <p className="mut note">{free} emails a month free. No card needed.</p>
        </Hero>

        <section>
          <div className="in px wk">
            <p className="mut">
              <b>Works with the stack</b> and the agents you already use
            </p>
            <ul>
              {(["Node", "Python", "PHP", "WordPress", "Claude", "ChatGPT", "Cursor"] as const).map((x) => (
                <li key={x}>
                  <ToolLogo name={x} />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how">
          <div className="in px">
            <div className="two">
              <h2>From your domain to a delivered email in three steps.</h2>
              <p>Design receipts, sign-in codes and alerts in a visual editor, then send them by API, over SMTP or from your agent.</p>
            </div>
            <div className="st3">
              <div>
                <h3>
                  <span>1.</span> Add your domain
                </h3>
                <p>
                  <b>We list the DNS records and check them for you.</b> You can send to yourself before that.
                </p>
              </div>
              <div>
                <h3>
                  <span>2.</span> Make the email
                </h3>
                <p>
                  <b>Start from a template or an empty page.</b> Put {"{{name}}"} where your data goes.
                </p>
              </div>
              <div>
                <h3>
                  <span>3.</span> Send it
                </h3>
                <p>
                  <b>One call with an address and the data.</b> Or tell your AI: “Send Ana her receipt.”
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="agents" className="g">
          <div className="in px ask">
            <div className="two">
              <h2>Ask your agent to send it.</h2>
              <div>
                <p>Connect Claude, ChatGPT or Cursor with one address, and it can send emails and find out what happened to them.</p>
                <CopyLine value={`${app}/api/mcp`} />
              </div>
            </div>
            <ChatDemo />
          </div>
        </section>

        <section id="product">
          <div className="in px">
            <div className="two">
              <h2>A complete history of every email.</h2>
              <p>When a customer says “I never got it”, search their address and see when the email was sent, delivered and opened, or why it bounced. Try it here.</p>
            </div>
            <LogsDemo />
          </div>
        </section>

        <section className="g">
          <div className="in px">
            <div className="two">
              <h2>Update an email without a deploy.</h2>
              <p>Your code sends the data. The design and the wording live in AgentSendly, so your team can improve an email without an engineer.</p>
            </div>
            <Features />
          </div>
        </section>

        <section className="g">
          <div className="in px alt">
            <Records />
            <div>
              <h2>Domain setup that checks itself.</h2>
              <p>Copy the DNS records to your provider. We verify each one, tell you what to correct, and email you if a record goes missing later.</p>
              <Link className="btn" href="/signup">
                Add your domain
              </Link>
            </div>
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <div>
              <h2>Bounces and complaints, handled.</h2>
              <p>An address that doesn’t exist or reports you as spam is blocked right away, which protects your domain’s reputation. You can review the list and unblock anyone.</p>
              <a className="btn" href="#faq">
                What happens when emails bounce
              </a>
            </div>
            <Blocked />
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <Retry />
            <div>
              <h2>Safe to retry. Sent once.</h2>
              <p>Give each email an idempotency key. If your app repeats a request after a timeout, it gets the first answer back and your customer gets one email.</p>
              <Link className="btn" href="/docs#idempotency">
                How keys work
              </Link>
            </div>
          </div>
        </section>

        <section id="usecases">
          <div className="in px">
            <UseCases />
          </div>
        </section>

        <section className="g" id="developers">
          <div className="in px dev">
            <div>
              <h2>One API call to send.</h2>
              <p>Send now, schedule for later or batch up to 100. Signed webhooks tell your app when an email is delivered, opened, clicked or bounced. There’s no SDK to install.</p>
              <div className="row">
                <Link className="btn k" href="/signup">
                  Get a key
                </Link>
                <Link className="btn" href="/docs">
                  Read the docs
                </Link>
              </div>
            </div>
            <Code app={app} host={host} />
          </div>
        </section>

        <section>
          <div className="in px">
            <div className="two">
              <h2>Your code, your agent and your team in one place.</h2>
              <p>However an email is sent, it goes through the same checks and appears in the same log.</p>
            </div>
            <div className="way">
              {WAYS.map((w) => (
                <div key={w.title}>
                  <div className="fig">
                    <Hairline name={w.figure} walk="loop" />
                  </div>
                  <h3>{w.title}</h3>
                  <p>{w.line}</p>
                  <a className="btn" href={w.href}>
                    {w.go}
                  </a>
                </div>
              ))}
            </div>
            <div className="bar" />
          </div>
        </section>

        <section id="pricing">
          <div className="in px">
            <div className="two">
              <h2>Pay for the emails you send.</h2>
              <p>Every feature is on every plan. The price changes only with your volume, and we never bill you for going over.</p>
            </div>
            <Plans />
            <div className="rate">
              <div>
                <h3>What counts as an email</h3>
                <p className="mut">Only what we send. When a month’s emails are used up, new sends are refused with a clear error until you upgrade or the month ends.</p>
              </div>
              <dl>
                {COUNTS.map(([what, count]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{count}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="in px faq">
            <div>
              <h2>Frequently asked questions</h2>
              <div className="fig">
                <Hairline name="query" walk="loop" />
              </div>
            </div>
            <div>
              {FAQ.map(([q, a], i) => (
                <details key={q} name="faq" open={i === 0}>
                  <summary>
                    {q}
                    <Icon name="down" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <Final />
      </main>

      <footer className="f">
        <div className="fg">
          <div>
            <a className="logo" href="#home" aria-label="AgentSendly">
              <Logo title="" />
            </a>
            <p className="mut">Transactional email for apps and AI agents.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#how">How it works</a>
            <a href="#product">Logs</a>
            <a href="#usecases">Use cases</a>
            <a href="#pricing">Pricing</a>
          </div>
          <div>
            <h4>Developers</h4>
            <Link href="/docs">Docs</Link>
            <a href="#developers">REST API and SMTP</a>
            <a href="#agents">MCP server</a>
          </div>
          <div>
            <h4>Account</h4>
            <Link href="/signup">Create an account</Link>
            <Link href="/login">Sign in</Link>
          </div>
          <div>
            <h4>More</h4>
            <Link href="/blog">Blog</Link>
            <a href="#faq">FAQ</a>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy Policy</Link>
          </div>
        </div>
        <div className="fw" data-field="">
          <PixelField kind="word" />
        </div>
      </footer>
    </div>
  );
}
