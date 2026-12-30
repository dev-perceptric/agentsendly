import "../home/home.css";
import "./features.css";
import { Final } from "../home/Sections";
import { SiteFooter } from "../home/SiteFooter";
import { SiteHeader } from "../home/SiteHeader";
import { Icon } from "../home/parts";
import { featurePath } from "@/content/features";
import type { Feature } from "@/content/features/types";

/** The frame of /features and each feature's page: the homepage's bar, last section and footer. */
export function FeatureSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="home">
      <SiteHeader />
      <main>
        {children}
        <Final />
      </main>
      <SiteFooter />
    </div>
  );
}

export const FeatureCard = ({ f }: { f: Feature }) => (
  <a href={featurePath(f.slug)}>
    <i>
      <Icon name={f.icon} />
    </i>
    <h3>{f.name}</h3>
    <p>{f.title}</p>
  </a>
);
