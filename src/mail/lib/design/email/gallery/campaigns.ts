// The gallery's emails for many people at once: newsletters, launches, events and offers. Campaigns shows these.

import { AGENCY } from "./campaigns/agency.ts";
import { CARE } from "./campaigns/care.ts";
import { CONSTRUCTION } from "./campaigns/construction.ts";
import { CONSULTING } from "./campaigns/consulting.ts";
import { ECOMMERCE } from "./campaigns/ecommerce.ts";
import { EDUCATION } from "./campaigns/education.ts";
import { FITNESS } from "./campaigns/fitness.ts";
import { FOOD } from "./campaigns/food.ts";
import { HEALTHCARE } from "./campaigns/healthcare.ts";
import { LEGAL } from "./campaigns/legal.ts";
import { NEWS } from "./campaigns/news.ts";
import { NONPROFIT } from "./campaigns/nonprofit.ts";
import { REAL_ESTATE } from "./campaigns/realestate.ts";
import { SAAS } from "./campaigns/saas.ts";
import { SELL } from "./campaigns/sell.ts";
import type { EmailTemplate } from "./types.ts";

export const CAMPAIGN_TEMPLATES: EmailTemplate[] = [...NEWS, ...SELL, ...CARE, ...AGENCY, ...CONSTRUCTION, ...CONSULTING, ...ECOMMERCE, ...EDUCATION, ...FITNESS, ...FOOD, ...HEALTHCARE, ...LEGAL, ...NONPROFIT, ...REAL_ESTATE, ...SAAS];
