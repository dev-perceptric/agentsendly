import { COUNTS } from "@/content/pricing";
import { Hairline } from "../Hairline";
import { Icon } from "./parts";

/** What takes an email from the month, and what doesn't. */
export const Counts = () => (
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
);

/** Questions that open one at a time, the first one already open. */
export const Questions = ({ title, list }: { title: string; list: [string, string][] }) => (
  <section id="faq">
    <div className="in px faq">
      <div>
        <h2>{title}</h2>
        <div className="fig">
          <Hairline name="query" walk="loop" />
        </div>
      </div>
      <div>
        {list.map(([q, a], i) => (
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
);
