import type { Metadata } from "next";
import { FeatureSite } from "@/components/features/Site";
import { Plans } from "@/components/home/Sections";
import { Counts, Questions } from "@/components/home/Pricing";
import { PRICING_FAQ } from "@/content/pricing";
import { fmtNum } from "@/lib/format";
import { jsonForHtml } from "@/lib/jsonForHtml";
import { PAID, PLANS } from "@/lib/plans";
import { SITE } from "@/lib/site";

// What AgentSendly costs: the slider from the homepage and Billing, every plan in one table, and the questions people
// ask before they pay. Prices come from src/lib/plans.ts.

const TITLE = "Pricing: pay for the emails you send";
const ABOUT = `Start free with ${PLANS.free.emails} emails a month. Paid plans start at $${PLANS[PAID[0]].price} for ${fmtNum(PLANS[PAID[0]].emails)} emails, with every feature and no charge for going over.`;
export const metadata: Metadata = {
  title: `${TITLE} · AgentSendly`, description: ABOUT, alternates: { canonical: "/pricing" },
  openGraph: { title: TITLE, description: ABOUT, type: "website", siteName: "AgentSendly", url: "/pricing" },
};

const DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "AgentSendly", url: SITE, applicationCategory: "BusinessApplication", operatingSystem: "Web",
      offers: (["free", ...PAID] as const).map((id) => ({ "@type": "Offer", name: `${fmtNum(PLANS[id].emails)} emails a month`, price: PLANS[id].price, priceCurrency: "USD" })),
    },
    { "@type": "FAQPage", mainEntity: PRICING_FAQ.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) },
  ],
};

export default function Pricing() {
  return (
    <FeatureSite>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForHtml(DATA) }} />
      <section>
        <div className="in px fthero">
          <div className="hh">
            <h1>Pay for the emails you send.</h1>
            <p className="lead">Every paid plan has every feature, and Free has all but sending campaigns and running automations. The price changes only with your volume, and we never bill you for going over.</p>
          </div>
        </div>
      </section>
      <section>
        <div className="in px">
          <div className="pt-10">
            <Plans />
          </div>
          <Counts />
        </div>
      </section>
      <section>
        <div className="in px">
          <div className="two">
            <h2>Every plan, side by side.</h2>
            <p>Pay for a year and save about 20%.</p>
          </div>
          <div className="relative overflow-x-auto pb-12">
            <table className="w-full min-w-[520px] border-collapse text-left text-[14px] tabular-nums">
              <thead>
                <tr className="border-b border-line-strong">
                  {["Emails a month", "Monthly", "Yearly", "API calls a second"].map((h) => (
                    <th key={h} scope="col" className="py-3 pr-4 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["free", ...PAID] as const).map((id) => {
                  const p = PLANS[id];
                  return (
                    <tr key={id} className="border-b border-line">
                      <th scope="row" className="py-3 pr-4 font-normal">
                        {fmtNum(p.emails)}
                      </th>
                      <td className="py-3 pr-4">{p.price ? `$${fmtNum(p.price)}` : "Free"}</td>
                      <td className="py-3 pr-4">{p.yearly ? `$${fmtNum(p.yearly)}` : "Free"}</td>
                      <td className="py-3 pr-4">{p.perSecond}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <Questions title="Questions about paying" list={PRICING_FAQ} />
    </FeatureSite>
  );
}
