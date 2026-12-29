// The sign-in emails (src/lib/signinEmail.ts): each one Supabase Auth asks for goes out filled in, and only it can ask.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { EMAILS } from "../scripts/email-templates.mjs";
import { SIGNIN, handleSigninHook, plainText, type SigninMail } from "../src/lib/signinEmail";

const SECRET = `v1,whsec_${Buffer.from("a secret for the tests").toString("base64")}`;
const NOW = Date.UTC(2026, 11, 28);
const template = (name: string) => readFile(`public/email-templates/${name}.html`, "utf8");

function signed(body: string, secret = SECRET, at = NOW / 1000) {
  const sig = createHmac("sha256", Buffer.from(secret.split("whsec_")[1], "base64")).update(`msg_1.${at}.${body}`).digest("base64");
  return new Headers({ "webhook-id": "msg_1", "webhook-timestamp": String(at), "webhook-signature": `v1,${sig}` });
}

async function ask(type: string, data: Record<string, string> = {}, user: Record<string, string> = {}, works = true, headers?: (body: string) => Headers) {
  const body = JSON.stringify({ user: { email: "ada@example.com", ...user }, email_data: { email_action_type: type, token: "123456", token_hash: "hash1", redirect_to: "https://agentsendly.com/auth/callback?next=%2Fa&b=1", ...data } });
  const sent: SigninMail[] = [];
  const answer = await handleSigninHook((headers ?? signed)(body), body, {
    env: { SEND_EMAIL_HOOK_SECRET: SECRET },
    supabaseUrl: "https://db.example.com",
    template,
    now: NOW,
    send: async (m) => {
      sent.push(m);
      if (!works) throw new Error("SMTP is down");
    },
  });
  return { answer, sent };
}

const LINK = (type: string, hash = "hash1") => `https://db.example.com/auth/v1/verify?token=${hash}&type=${type}&redirect_to=${encodeURIComponent("https://agentsendly.com/auth/callback?next=%2Fa&b=1")}`;

test("the same emails and subjects as scripts/email-templates.mjs", () => {
  const ours = Object.fromEntries(Object.values(SIGNIN).map((s) => [s.template, s.subject]));
  assert.deepEqual(ours, Object.fromEntries((Object.entries(EMAILS) as [string, [string, unknown]][]).map(([name, [subject]]) => [name, subject])));
});

test("every email goes out filled in, with its link and code", async () => {
  for (const [type, { template: name }] of Object.entries(SIGNIN)) {
    const { answer, sent } = await ask(type, {}, type === "email_change" ? { new_email: "new@example.com" } : {});
    assert.equal(answer.status, 200, type);
    assert.equal(sent.length, 1, type);
    const [m] = sent;
    assert.doesNotMatch(m.subject + m.html + m.text, /\{\{|undefined/, type);
    const html = await template(name);
    if (html.includes(".ConfirmationURL")) {
      assert.ok(m.text.includes(LINK(type)), type);
      assert.ok(m.html.includes(`href="${LINK(type).replaceAll("&", "&amp;")}"`), type);
    }
    if (html.includes(".Token")) assert.ok(m.text.includes("123456") && m.html.includes("123456"), type);
  }
  assert.equal((await ask("magiclink")).sent[0].subject, "123456 is your AgentSendly sign-in code");
});

test("an email change writes to both addresses, each with its own link", async () => {
  const { sent } = await ask("email_change", { token_new: "654321", token_hash_new: "hash2" }, { new_email: "new@example.com" });
  assert.deepEqual(sent.map((m) => m.to), ["ada@example.com", "new@example.com"]);
  assert.ok(sent[0].text.includes("token=hash2") && sent[1].text.includes("token=hash1"));
});

test("an address can't put HTML in the email", async () => {
  const { sent } = await ask("magiclink", {}, { email: '"<b>x</b>"@example.com' });
  assert.ok(!sent[0].html.includes("<b>x</b>"));
});

test("only Supabase Auth gets an email sent", async () => {
  for (const h of [() => new Headers(), (b: string) => signed(b, `v1,whsec_${Buffer.from("another").toString("base64")}`), (b: string) => signed(b, SECRET, NOW / 1000 - 600), () => signed("another body")]) {
    const { answer, sent } = await ask("magiclink", {}, {}, true, h);
    assert.equal(answer.status, 401);
    assert.equal(sent.length, 0);
  }
});

test("when the email can't go, Supabase Auth hears it, after one try", async () => {
  const { answer, sent } = await ask("magiclink", {}, {}, false);
  assert.equal(answer.status, 500);
  assert.equal(sent.length, 1);
});

test("the plain text has the words and the address, without the hidden line", async () => {
  const text = plainText(await template("recovery"));
  assert.match(text, /^Reset your password\n\n/);
  assert.match(text, /Choose a new password: \{\{ \.ConfirmationURL \}\}/);
  assert.doesNotMatch(text, /[<>]|&quot;/);
});
