import type { Metadata } from "next";
import Link from "next/link";
import { FeatureCard, FeatureSite } from "@/components/features/Site";
import { GROUPS, inGroup } from "@/content/features";

// Every feature, by group. The list is src/content/features.

const TITLE = "Features: send, design and track email";
const ABOUT = "Everything AgentSendly does today: campaigns, app emails, a visual editor, segments, an API, SMTP, webhooks and tools for AI agents.";
export const metadata: Metadata = {
  metadataBase: new URL("https://agentsendly.com"),
  title: `${TITLE} · AgentSendly`, description: ABOUT, alternates: { canonical: "/features" },
  openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "AgentSendly", url: "/features" },
};

export default function Features() {
  return (
    <FeatureSite>
      <section>
        <div className="in px fthero">
          <div className="hh">
            <h1>Everything you need to send good email.</h1>
            <div>
              <p className="lead">Write to one customer or to thousands, from your code, your AI agent or your browser. Each page shows how a part works and where its limits are, so you can tell if it fits.</p>
              <div className="row">
                <Link className="btn k" href="/signup">
                  Start free
                </Link>
                <Link className="btn" href="/#pricing">
                  See pricing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      {GROUPS.map((g) => (
        <section key={g.name}>
          <div className="in px">
            <div className="grp">
              <h2>{g.name}</h2>
              <p className="mut">{g.line}</p>
            </div>
            <div className="cards last">
              {inGroup(g.name).map((f) => (
                <FeatureCard key={f.slug} f={f} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </FeatureSite>
  );
}
