// The feature pages. They prove: every page is complete and links to pages that exist, titles fit in search results, and
// the numbers people decide on are the ones the app uses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DEMOS, featureBy, FEATURES, GROUPS, inGroup } from "../src/content/features";
import { RECIPES } from "../src/mail/lib/automations/recipes";
import { PLANS } from "../src/lib/plans";
import { CAMPAIGN_TEMPLATES } from "../src/mail/lib/design/email/gallery/campaigns";
import { EMAIL_TEMPLATES } from "../src/mail/lib/design/email/gallery/catalog";
import { WEBHOOK_EVENTS } from "../src/mail/lib/webhooks/events";

const read = (path: string) => readFileSync(join(import.meta.dirname, "..", path), "utf8");
const fact = (slug: string, what: string) => featureBy(slug)!.facts.rows.find(([k]) => k === what)?.[1] ?? assert.fail(`${slug}: ${what}`);
const TITLE_MAX = 60;
const ABOUT_MAX = 160;

test("each page is complete, unique and links to pages that exist", () => {
  assert.equal(new Set(FEATURES.map((f) => f.slug)).size, FEATURES.length);
  assert.equal(GROUPS.flatMap((g) => inGroup(g.name)).length, FEATURES.length);
  const docs = read("src/app/docs/page.tsx");
  for (const f of FEATURES) {
    assert.match(f.slug, /^[a-z-]+$/);
    assert.ok(f.seo.title.length <= TITLE_MAX, `${f.slug}: title is ${f.seo.title.length}`);
    assert.ok(f.seo.description.length <= ABOUT_MAX, `${f.slug}: description is ${f.seo.description.length}`);
    for (const d of [f.demo.id, f.more?.id]) assert.ok(!d || DEMOS.includes(d), `${f.slug}: ${d}`);
    assert.equal(f.related.length, 3, f.slug);
    for (const r of f.related) assert.ok(featureBy(r) && r !== f.slug, `${f.slug}: ${r}`);
    if (f.docs) assert.ok(docs.includes(`id: "${f.docs}"`), `${f.slug}: /docs#${f.docs}`);
  }
});

test("the numbers are the app's own", () => {
  const templates = CAMPAIGN_TEMPLATES.length + EMAIL_TEMPLATES.length;
  assert.equal(fact("email-editor", "Templates"), String(templates));
  assert.ok(JSON.stringify(featureBy("email-editor")).includes(`There are ${templates} templates`));
  assert.ok(JSON.stringify(featureBy("campaigns")).includes(`one of ${CAMPAIGN_TEMPLATES.length} campaign templates`));
  assert.ok(JSON.stringify(featureBy("transactional-email")).includes(`Pick from ${EMAIL_TEMPLATES.length} templates`));
  const automations = read("supabase/migrations/006_automations.sql");
  assert.ok(automations.includes(`'Up to ${fact("automations", "Automations")} automations.`) && automations.includes(`'Up to ${fact("automations", "Steps in one")} steps'`) && automations.includes(`interval '${fact("automations", "Longest wait")}'`));
  assert.ok(JSON.stringify(featureBy("automations")).includes(`There are ${RECIPES.length} to pick from`));
  assert.ok(read("src/app/api/v1/events/route.ts").includes(`PER_MINUTE = ${fact("automations", "Events").replace(/\D/g, "")};`));
  const inbox = read("supabase/migrations/007_inbox.sql");
  assert.ok(new RegExp(`>= ${fact("inbox", "Replies in one conversation").replace(/\D/g, "")}\\b`).test(inbox) && inbox.includes(`false, ${Number(/\d+/.exec(fact("inbox", "Files they send"))![0]) * 1024 * 1024})`));
  assert.equal(fact("webhooks", "Events"), `${WEBHOOK_EVENTS.length}, from sent to unsubscribed`);
  assert.equal(fact("email-api", "Requests a second"), `${PLANS.free.perSecond} on Free, up to ${PLANS["1m"].perSecond} on the biggest plan`);
  assert.ok(read("src/mail/lib/ai/turns.ts").includes(`TURNS_A_DAY = ${Number.parseInt(fact("ai-email-design", "Requests a day"), 10)}`));
  const audience = read("supabase/migrations/004_audience.sql");
  assert.ok(audience.includes(`'${fact("segments", "Segments")} segments'`) && audience.includes(`'${fact("contact-lists", "Lists")} lists'`) && audience.includes(`'${fact("segments", "Conditions in one")} conditions'`));
  assert.ok(audience.includes(`${fact("contact-lists", "Contacts").toLowerCase()} contacts`));
  assert.ok(read("supabase/migrations/002_mail.sql").includes(`revoked_at is null) >= ${Number.parseInt(fact("email-api", "Keys").replace(/\D/g, ""), 10)}`));
  assert.ok(read("supabase/migrations/002_mail.sql").includes(`'${fact("deliverability", "Sending domains")} sending domains'`));
});
