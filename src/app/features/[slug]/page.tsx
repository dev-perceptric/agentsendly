import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Demo } from "@/components/features/Demos";
import { FeatureCard, FeatureSite } from "@/components/features/Site";
import { Hairline } from "@/components/Hairline";
import { Icon } from "@/components/home/parts";
import { featureBy, featurePath } from "@/content/features";
import type { Feature } from "@/content/features/types";
import { appUrl } from "@/lib/appUrl";
import { jsonForHtml } from "@/lib/jsonForHtml";

// One feature: what it's for, a demo to try, how it helps, how to start, its limits and the questions people ask. The
// words are in src/content/features.

type Props = { params: Promise<{ slug: string }> };
// The addresses in the examples are this server's own, read when it runs.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = featureBy((await params).slug);
  if (!f) return {};
  const { title, description } = f.seo;
  return {
    metadataBase: new URL("https://agentsendly.com"),
    title: `${title} · AgentSendly`, description, alternates: { canonical: featurePath(f.slug) },
    openGraph: { title, description, type: "website", siteName: "AgentSendly", url: featurePath(f.slug) },
  };
}

const dataOf = (f: Feature) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [["Features", "/features"], [f.name, featurePath(f.slug)]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://agentsendly.com${path}` })),
    },
    { "@type": "FAQPage", mainEntity: f.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
  ],
});

export default async function FeaturePage({ params }: Props) {
  const f = featureBy((await params).slug);
  if (!f) notFound();
  const app = appUrl();
  const where = { app, host: new URL(app).hostname };
  return (
    <FeatureSite>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForHtml(dataOf(f)) }} />
      <section>
        <div className="in px fthero">
          <nav className="crumb" aria-label="Breadcrumb">
            <Link href="/features">Features</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{f.name}</span>
          </nav>
          <div className="hh">
            <h1>{f.title}</h1>
            <div>
              <p className="lead">{f.lead}</p>
              <div className="row">
                <Link className="btn k" href="/signup">
                  Start free
                </Link>
                {f.docs ? (
                  <Link className="btn" href={`/docs#${f.docs}`}>
                    Read the docs
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="g">
        <div className="in px ftdemo">
          <div className="two">
            <h2>{f.demo.title}</h2>
            <p>{f.demo.text}</p>
          </div>
          <Demo id={f.demo.id} {...where} />
        </div>
      </section>

      <section>
        <div className="in px">
          <div className="two">
            <h2>{f.points.title}</h2>
          </div>
          <div className="pts">
            {f.points.items.map((p) => (
              <div key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {f.more ? (
        <section className="g">
          <div className="in px alt">
            <div>
              <h2>{f.more.title}</h2>
              <p>{f.more.text}</p>
            </div>
            <Demo id={f.more.id} {...where} />
          </div>
        </section>
      ) : null}

      <section>
        <div className="in px">
          <div className="two">
            <h2>{f.steps.title}</h2>
          </div>
          <div className="st3">
            {f.steps.items.map((s, i) => (
              <div key={s.title}>
                <h3>
                  <span>{i + 1}.</span> {s.title}
                </h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="in px">
          <div className="rate">
            <div>
              <h2>{f.facts.title}</h2>
              <p className="mut">{f.facts.text}</p>
            </div>
            <dl>
              {f.facts.rows.map(([what, value]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section>
        <div className="in px faq">
          <div>
            <h2>Questions people ask</h2>
            <div className="fig">
              <Hairline name="query" walk="loop" />
            </div>
          </div>
          <div>
            {f.faq.map(([q, a], i) => (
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

      <section>
        <div className="in px">
          <div className="grp">
            <h2>Goes well with</h2>
          </div>
          <div className="cards last">
            {f.related.map((slug) => (
              <FeatureCard key={slug} f={featureBy(slug)!} />
            ))}
          </div>
        </div>
      </section>
    </FeatureSite>
  );
}
