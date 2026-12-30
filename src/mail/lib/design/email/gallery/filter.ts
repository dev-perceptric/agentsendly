// Finding a gallery email: the Use case and Industry menus with their counts, and the
// search. Runs in the browser and on the server.

import { INDUSTRIES, type Industry } from "./industries.ts";
import { CAMPAIGN_TEMPLATES } from "./campaigns.ts";
import { EMAIL_TEMPLATES } from "./catalog.ts";
import { USE_CASES, type EmailTemplate, type UseCaseId } from "./types.ts";

export type EmailPicks = { useCase: UseCaseId[]; industry: Industry[] };
export const NO_PICKS: EmailPicks = { useCase: [], industry: [] };

/** From the names alone: the form gallery's own catalog is far bigger. */
export const industryLabel = (id: Industry): string => INDUSTRIES.find((i) => i.value === id)?.label ?? id;
export const caseLabel = (id: UseCaseId): string => USE_CASES.find((u) => u.id === id)!.label;

const HAYSTACK = new Map([...EMAIL_TEMPLATES, ...CAMPAIGN_TEMPLATES].map((t) => [t.slug, `${t.name} ${caseLabel(t.useCase)} ${industryLabel(t.industry)} ${t.subject} ${t.blurb}`.toLowerCase()]));
const matches = (t: EmailTemplate, text: string) => {
  const hay = HAYSTACK.get(t.slug)!;
  return text.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
};
const inMenu = (picked: string[], v: string) => !picked.length || picked.includes(v);

/** The templates that fit the menus and the search. Several picks in one menu mean any of them. */
export const browse = (p: EmailPicks, text = "", all = EMAIL_TEMPLATES): EmailTemplate[] => all.filter((t) => inMenu(p.useCase, t.useCase) && inMenu(p.industry, t.industry) && matches(t, text));

/** Each menu's choices with how many a pick would show, given the other menu and the search. Empty ones are left out. */
export function menuChoices(p: EmailPicks, text = "", all = EMAIL_TEMPLATES): { useCase: { value: UseCaseId; label: string; count: number }[]; industry: { value: Industry; label: string; count: number }[] } {
  const forUse = browse({ ...p, useCase: [] }, text, all);
  const forIndustry = browse({ ...p, industry: [] }, text, all);
  return {
    useCase: USE_CASES.map((u) => ({ value: u.id, label: u.label, count: forUse.filter((t) => t.useCase === u.id).length })).filter((x) => x.count || p.useCase.includes(x.value)),
    industry: INDUSTRIES.map((i) => ({ value: i.value, label: i.label, count: forIndustry.filter((t) => t.industry === i.value).length })).filter((x) => x.count || p.industry.includes(x.value)),
  };
}
