import type { Metadata } from "next";
import Link from "next/link";
import { FeatureCard, FeatureSite } from "@/components/features/Site";
import { GROUPS, inGroup } from "@/content/features";

// Every feature, by group. The list is src/content/features.

const TITLE = "Features: send, design and track email";
const ABOUT = "Everything AgentSendly does today: campaigns, app emails, a visual editor, segments, an API, SMTP, webhooks and tools for AI agents.";
export const metadata: Metadata = {
  title: `${TITLE} · AgentSendly`, description: ABOUT, alternates: { canonical: "/features" },
  openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "AgentSendly", url: "/features" },
};

export default function Features() {
  return (
    <FeatureSite>
      <section>
        <div className="in px fthero">
          <div className="hh">
            <h1>One platform for all your email.</h1>
            <div>
              <p className="lead">Send transactional email and campaigns from your code, your AI agent or your browser. Each page explains how a feature works and what its limits are.</p>
              <div className="row">
                <Link className="btn k" href="/signup">
                  Start free
                </Link>
                <Link className="btn" href="/pricing">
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
