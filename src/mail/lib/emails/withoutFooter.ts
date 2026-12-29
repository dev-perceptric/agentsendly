import type { EmailDoc } from "../design/email/doc.ts";

const isFooter = (b: { type: string }) => b.type === "footer";
/** A design without its Footer block, for an email your app sends: a template's comes with one. */
export function withoutFooter(doc: EmailDoc): EmailDoc {
  const sections = doc.sections
    .map((s) => ({ ...s, columns: s.columns.map((c) => ({ ...c, blocks: c.blocks.filter((b) => !isFooter(b)) })) }))
    .filter((s, i) => s.columns.some((c) => c.blocks.length) || !doc.sections[i]!.columns.some((c) => c.blocks.some(isFooter)));
  return { ...doc, sections };
}
