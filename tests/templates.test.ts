// The template gallery: every template can be used as it is. Each one has its own address; the data it shows covers
// exactly the fields it uses; and an app template, once filled, has nothing left to fill in and no dead link.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { unknownFields } from "../src/mail/lib/campaigns/ready";
import { EMAIL_TEMPLATES } from "../src/mail/lib/design/email/gallery/catalog";
import { CAMPAIGN_TEMPLATES } from "../src/mail/lib/design/email/gallery/campaigns";
import { USE_CASES } from "../src/mail/lib/design/email/gallery/types";
import { fillData, neededData, usedData } from "../src/mail/lib/emails/merge";
import { linkWorks, placeholdersIn } from "../src/mail/lib/emails/sendCheck";

const filled = EMAIL_TEMPLATES.filter((t) => t.data);
/** Every value of a key, anywhere in a template's sections. */
function values(v: unknown, key: string): string[] {
  if (Array.isArray(v)) return v.flatMap((x) => values(x, key));
  if (!v || typeof v !== "object") return [];
  return Object.entries(v).flatMap(([k, x]) => (k === key && typeof x === "string" ? [x] : values(x, key)));
}

test("each template has its own address, and every use case has one", () => {
  const all = [...EMAIL_TEMPLATES, ...CAMPAIGN_TEMPLATES];
  assert.equal(new Set(all.map((t) => t.slug)).size, all.length);
  for (const u of USE_CASES) assert.ok(all.some((t) => t.useCase === u.id), u.id);
});

test("the sample data has every field a template needs, and none it doesn't use", () => {
  assert.ok(filled.length >= 10);
  for (const t of filled) {
    const texts = [t.subject, ...t.alts, t.preheader, JSON.stringify(t.make())];
    const has = Object.keys(t.data!).sort();
    for (const k of neededData(...texts)) assert.ok(has.includes(k), `${t.slug}: data is missing ${k}`);
    const used = usedData(...texts);
    for (const k of has) assert.ok(used.includes(k), `${t.slug}: nothing uses ${k}`);
  }
});

test("a campaign template uses pictures we have and fields a contact can have, and brings its own footer", () => {
  for (const t of CAMPAIGN_TEMPLATES) {
    const text = JSON.stringify(t.make());
    for (const [, path] of text.matchAll(/\/email\/((?:photos|icons)\/[^"\\)]+)/g)) assert.ok(existsSync(new URL(`../public/email/${path}`, import.meta.url)), `${t.slug}: ${path}`);
    assert.deepEqual(unknownFields([t.subject, ...t.alts, t.preheader, text].join("\n"), []), [], t.slug);
    assert.match(text, /"type":"footer"/, t.slug);
  }
});

test("an app template has nothing left to fill in, and its buttons go somewhere", () => {
  for (const t of filled) {
    const sections = t.make();
    const text = JSON.stringify(sections);
    assert.deepEqual(placeholdersIn(`${t.subject}\n${t.preheader}\n${values(sections, "html").join("\n")}`), [], t.slug);
    for (const url of values(sections, "url").filter(Boolean)) {
      const full = fillData(url, t.data!);
      if (!/^(https?:)?\/\//.test(full) && full.startsWith("/")) continue; // our own pictures
      assert.ok(linkWorks(full), `${t.slug}: ${url}`);
    }
    assert.doesNotMatch(fillData(text, t.data!), /\{\{(?!\s*(unsubscribe_url|address|company))/, t.slug);
  }
});
