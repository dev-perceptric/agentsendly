"use client";

// Email template cards (docs/email-templates-plan.md, "In the app"): the top of each email in the person's own brand,
// drawn when it comes near the view, with its name and what it's for.

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { industryLabel } from "@/mail/lib/design/email/gallery/filter";
import { templateDoc } from "@/mail/lib/design/email/gallery/kit";
import { withoutFooter } from "@/mail/lib/emails/withoutFooter";
import type { EmailTemplate } from "@/mail/lib/design/email/gallery/types";
import { TemplateTile } from "../../templates/Tile";
import { brandHtml, type TemplateBrand } from "./brand";

const EMAIL_WIDTH = 600;
const NEAR = "400px";
/** How tall a card's picture is for its width. */
const SHAPE = 1.05;

/** The top of an email, as wide as its box. It only shows: clicks go to the card. */
const EmailThumb = memo(function EmailThumb({ t, brand }: { t: EmailTemplate; brand: TemplateBrand | null }) {
  const box = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const size = new ResizeObserver(() => setWidth(el.clientWidth));
    const seen = new IntersectionObserver((xs) => xs.some((x) => x.isIntersecting) && setNear(true), { rootMargin: NEAR });
    size.observe(el);
    seen.observe(el);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, []);
  const html = useMemo(() => (near && brand ? brandHtml(withoutFooter(templateDoc(t)), brand, false, t.data) : ""), [near, brand, t]);
  const scale = width / EMAIL_WIDTH;
  return (
    <span ref={box} aria-hidden="true" className="keep-light relative block w-full overflow-hidden border-b border-line bg-white" style={{ aspectRatio: `1 / ${SHAPE}` }}>
      {html && width ? <iframe title="" tabIndex={-1} sandbox="" srcDoc={html} className="pointer-events-none absolute top-0 left-0 border-0" style={{ width: EMAIL_WIDTH, height: EMAIL_WIDTH * SHAPE, transform: `scale(${scale})`, transformOrigin: "0 0" }} /> : null}
    </span>
  );
});

export function TemplateCard({ t, brand, onPick, small = false }: { t: EmailTemplate; brand: TemplateBrand | null; onPick: () => void; small?: boolean }) {
  return <TemplateTile name={t.name} small={small} line={small ? undefined : t.blurb} foot={small ? undefined : industryLabel(t.industry)} picture={<EmailThumb t={t} brand={brand} />} onOpen={onPick} />;
}
