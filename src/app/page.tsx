import type { Metadata } from "next";
import Link from "next/link";
import { Hairline } from "@/components/Hairline";
import { ChatDemo } from "@/components/home/ChatDemo";
import { CopyLine, Hero, Route } from "@/components/home/Hero";
import { LogsDemo } from "@/components/home/LogsDemo";
import { Icon } from "@/components/home/parts";
import { Blocked, Code, Features, Final, Plans, Records, Retry, UseCases, type PlanView } from "@/components/home/Sections";
import "@/components/home/home.css";
import { Logo } from "@/components/Logo";
import { ToolLogo } from "@/components/ToolLogo";
import { PixelField } from "@/components/PixelField";
import { PAID, PLANS, type PlanId } from "@/lib/plans";

// The homepage, for people who are signed out (src/proxy.ts sends everyone else to their emails). Plans and prices come
// from plans.ts, the MCP and API addresses from APP_URL. Every claim here is something the app does today.

const TITLE = "AgentSendly: email for your app";
const ABOUT = "Receipts, sign-in codes and alerts. Design the email, send it with one call from your code or your AI, and see what arrived.";
export const metadata: Metadata = { title: TITLE, description: ABOUT, openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "AgentSendly" } };
// APP_URL is read when the server runs, not when it's built.
export const dynamic = "force-dynamic";

const n = (x: number) => x.toLocaleString("en-US");
const ABOUT_PLAN: Record<Exclude<PlanId, "free">, { line: string; cubes: 1 | 3 | 10 }> = {
  growth: { line: "For an app with its first customers.", cubes: 1 },
  pro: { line: "For an app people use every day.", cubes: 3 },
  scale: { line: "For a lot of email, every day.", cubes: 10 },
};
const plans: PlanView[] = PAID.map((id) => {
  const p = PLANS[id];
  const a = ABOUT_PLAN[id as Exclude<PlanId, "free">];
  return { id, name: p.name, month: p.price, year: p.yearly, line: a.line, cubes: a.cubes, has: [`${n(p.emails)} emails a month`, `${p.perSecond} API calls a second`, "Unlimited domains and people", "API, SMTP and MCP", "Webhooks and replies"] };
});

const WAYS: { figure: "plug" | "patch" | "laptop"; title: string; line: string; href: string; go: string }[] = [
  { figure: "patch", title: "From your code", line: "One request sends an email. If your tool only speaks SMTP, like WordPress or Supabase Auth, that works too.", href: "#developers", go: "See a request" },
  { figure: "plug", title: "From your AI", line: "Claude, ChatGPT and Cursor can send emails, look up what happened to one and unblock an address.", href: "#how", go: "Get the link" },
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
  ["What is AgentSendly for?", "The emails your app sends to one person because something happened: receipts, sign-in codes, alerts, reminders. It isn’t for newsletters or cold email."],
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
        <Hero demo={<ChatDemo />}>
          <p>Receipts, sign-in codes and alerts. Design them here, send them with one call from your code or your AI, and see what happened to each one.</p>
          <div className="row">
            <Link className="btn k" href="/signup">
              Start free
            </Link>
            <Link className="btn" href="/docs">
              Read the docs
            </Link>
          </div>
          <p className="mut sml">{free} emails a month for free. No card needed.</p>
        </Hero>

        <section>
          <div className="in px wk">
            <p className="mut">
              <b>Works with the code</b> and the agents you already use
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
              <h2>Send the first one today.</h2>
              <div>
                <p>Your code calls the API. Your AI needs only this link:</p>
                <CopyLine value={`${app}/api/mcp`} />
              </div>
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
          <Route />
        </section>

        <section id="product" className="g">
          <div className="in px">
            <div className="two">
              <h2>Know what happened to every email.</h2>
              <p>“I never got it” takes ten seconds to answer. Find the person, open the email and see when it was sent, delivered, opened or why it bounced. Go on, try it.</p>
            </div>
            <LogsDemo />
          </div>
        </section>

        <section>
          <div className="in px">
            <div className="two">
              <h2>Change the email without changing your app.</h2>
              <p>Your code sends the data. How the email looks and what it says lives here, where anyone on your team can fix a typo.</p>
            </div>
            <Features />
          </div>
        </section>

        <section className="g">
          <div className="in px alt">
            <Records />
            <div>
              <h2>DNS, without the guessing.</h2>
              <p>Copy the records to where you bought your domain. We keep looking for them, say which one is wrong and why, and email you if one goes missing later.</p>
              <Link className="btn" href="/signup">
                Add your domain
              </Link>
            </div>
          </div>
        </section>
        <section className="g">
          <div className="in px alt">
            <div>
              <h2>Bad addresses stop by themselves.</h2>
              <p>An address that bounces or marks you as spam gets no more email. That keeps the rest of yours out of the spam folder. You can unblock one at any time.</p>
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
              <h2>Retry all you like. It goes out once.</h2>
              <p>Networks drop answers. Give each email a key, and asking again gives you the first answer back instead of a second email.</p>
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
              <h2>One call sends it.</h2>
              <p>Send now, later or 100 at a time. Get a webhook when it’s delivered, opened, clicked, bounced or answered. Nothing to install.</p>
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
              <h2>Code, chat or click. It’s all one log.</h2>
              <p>Use whichever fits. Every email gets the same checks and shows in the same place.</p>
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
            <Plans plans={plans} free={free} />
            <div className="rate">
              <div>
                <h3>What counts as an email</h3>
                <p className="mut">Only what really goes out. When the month’s emails are used up, sending stops with a clear error. We never charge extra.</p>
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
            <p className="mut">Email for your app.</p>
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
            <a href="#how">MCP server</a>
          </div>
          <div>
            <h4>Account</h4>
            <Link href="/signup">Create an account</Link>
            <Link href="/login">Sign in</Link>
          </div>
          <div>
            <h4>More</h4>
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
