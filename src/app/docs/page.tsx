import type { Metadata } from "next";
import { CodeBlock } from "@/components/CodeBlock";
import { Out, Rows, SectionsPage, type LegalSection } from "@/components/LegalPage";
import { appUrl } from "@/lib/appUrl";
import { API_ROUTES, SHARED_ERRORS, type ApiGroup, type ApiRoute } from "@/mail/lib/api/spec";
import { sendSnippet, SNIPPET_LANGS } from "@/mail/lib/api/snippets";
import { WEBHOOK_EVENTS, type WebhookEvent } from "@/mail/lib/webhooks/events";
import { SIGNATURE_NODE, SIGNATURE_PYTHON } from "@/mail/lib/webhooks/snippets";
import { TOOLS } from "@/lib/api/mcpTools";

// The API guide. The routes, fields and codes come from src/mail/lib/api/spec.ts, the same list as openapi.json and the
// MCP tools, so they can't say something the API doesn't do.

const ABOUT = "Send email from your code, over SMTP or from your AI, and hear what happened to each one.";
export const metadata: Metadata = { title: "API guide · AgentSendly", description: ABOUT, alternates: { canonical: "/docs" }, openGraph: { title: "API guide", description: ABOUT, type: "website", siteName: "AgentSendly", url: "/docs" } };

// The addresses shown are this server's own.
export const dynamic = "force-dynamic";

const GROUPS: ApiGroup[] = ["Emails", "Contacts", "Domains", "Blocked", "Webhooks", "Logs", "Account"];
const STATUSES: [string, string][] = [
  ["queued", "Accepted and waiting to go, or scheduled."],
  ["sending", "On its way to the mail service."],
  ["sent", "The mail service has it."],
  ["delivered", "The recipient’s mail server took it."],
  ["opened", "Opened at least once."],
  ["clicked", "A link in it was clicked."],
  ["bounced", "The recipient’s mail server refused it. The address is blocked."],
  ["complained", "Marked as spam. The address is blocked."],
  ["suppressed", "Not sent: the address is blocked."],
  ["canceled", "Canceled before it went."],
  ["failed", "Couldn’t be sent."],
];
const EVENTS: Record<WebhookEvent, string> = {
  "email.sent": "The mail service has it.",
  "email.delivered": "The recipient’s mail server took it.",
  "email.opened": "Opened for the first time.",
  "email.clicked": "A link in it was clicked for the first time.",
  "email.bounced": "The recipient’s mail server refused it.",
  "email.complained": "The recipient marked it as spam.",
  "email.suppressed": "Not sent, because the address is blocked.",
  "email.failed": "It couldn’t be sent.",
  "email.replied": "The recipient answered. The reply is in data.",
  "contact.unsubscribed": "Someone used the unsubscribe link in an email. data has their address and the topic they turned off, or null for every email.",
  "contact.resubscribed": "They turned a topic, or every email, back on.",
};
const REFUSALS: [string, string][] = [
  ["missing_data · 400", "The email uses a value that isn’t in data."],
  ["email_not_found · 404", "No email has this ID."],
  ["email_empty · 409", "The email has nothing in it. Design it, or send your own html."],
  ["domain_not_verified · 403", "The From domain isn’t ready. Check its DNS records in Domains."],
  ["key_domain · 403", "The key can only send from another domain."],
  ["test_members_only · 403", "Tests only go to people in your workspace."],
  ["test_limit_exceeded · 429", "Up to 200 tests a day reach your workspace’s people."],
  ["test_domain_only · 403", "The test sender reaches only people in your workspace. Add your own domain to email anyone."],
  ["no_sender · 403", "The email has no From address."],
  ["sending_paused · 403", "Too many emails bounced or were marked as spam. An owner can start sending again in Logs."],
  ["daily_limit_exceeded · 429", "A new workspace sends 1,000 a day. The limit doubles each week and ends after six weeks."],
  ["monthly_limit_exceeded · 429", "The plan’s emails for this month are used up."],
  ["idempotency_in_progress · 409", "The first request with this key is still running. Try again in a second."],
];

const C = ({ children }: { children: React.ReactNode }) => <code className="rounded-sm bg-chip px-1 py-0.5 font-mono text-[13px] text-ink wrap-anywhere">{children}</code>;
const json = (v: unknown) => JSON.stringify(v, null, 2);
/** Names in code with what they mean. */
const Names = ({ rows }: { rows: [string, React.ReactNode][] }) => <Rows rows={rows.map(([k, v]) => [k, v])} />;

function Route({ r }: { r: ApiRoute }) {
  const fields: [string, React.ReactNode][] = [...(r.params ?? []).map((p) => ({ ...p, at: p.in })), ...(r.body ?? []).map((f) => ({ ...f, at: "body" }))].map((f) => [
    f.name,
    <>
      <span className="font-mono text-[12px] text-ink">
        {f.type}
        {f.at === "body" ? "" : `, ${f.at}`}
        {f.required ? ", required" : ""}
      </span>
      <span className="block">{f.description}</span>
    </>,
  ]);
  return (
    <details className="group border-b border-line">
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 py-3 hover:text-ink [&::-webkit-details-marker]:hidden">
        <span className="w-14 shrink-0 font-mono text-[12.5px] text-ink">{r.method}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-mono text-[13px] text-ink wrap-anywhere">{r.path}</span>
          <span>{r.summary}</span>
        </span>
        <span aria-hidden className="font-mono text-[16px] text-ink transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="space-y-4 pb-6 sm:pl-[68px]">
        {r.scope ? (
          <p>
            Needs a key with <C>{r.scope}</C>.
          </p>
        ) : null}
        {fields.length ? <Names rows={fields} /> : null}
        {r.example ? <CodeBlock name="Body" code={json(r.example)} /> : null}
        <CodeBlock name={`Answers ${r.answer.status}`} code={json(r.answer.example)} />
      </div>
    </details>
  );
}

function sections(app: string): LegalSection[] {
  const send = SNIPPET_LANGS.map((l) => ({ id: l.id, label: l.label, code: sendSnippet(l.id, { base: app, email: "order-receipt", data: { order: "1042", total: "$18" }, options: ["once"] }) }));
  return [
    {
      id: "keys",
      title: "Your key",
      body: (
        <>
          <p>
            Make a key in <Out href="/keys">API keys</Out> and send it with every request. A key can be limited to some actions, to one sending domain, to your server’s IP addresses, or to an end date. <a className="underline" href="#security">How to keep it safe</a>.
          </p>
          <CodeBlock name="Header" code="Authorization: Bearer as_…" />
          <p>
            A key that starts with <C>as_test_</C> checks everything and answers like the real one, but emails nobody outside your workspace. It doesn’t change your contacts, lists, blocked addresses, designs or domains either.
          </p>
        </>
      ),
    },
    {
      id: "security",
      title: "Keep your key safe",
      body: (
        <>
          <p>Anyone with your key can do what it can do, so treat it like a password.</p>
          <Names
            rows={[
              ["Keep it on your server", "Put it in an environment variable or a secrets manager. Never in code you commit, in a web page or in a phone app, where anyone can read it."],
              ["Give it only what it needs", "A new key can only send emails until you choose more. A key that only sends can also be kept to one sending domain."],
              ["One key for each app", "Then you can turn one off without stopping the others, and see which one did what."],
              ["Limit where it works", "With your server’s IP addresses on it, a copied key is no use anywhere else. This works for the API and MCP, and not for SMTP."],
              ["Replace it now and then", "Press Replace for a new key with the same limits. The old one can keep working for up to 7 days, so nothing stops while you switch."],
              ["Use a test key for tests", "It can’t email anyone outside your workspace."],
              ["Check webhook signatures", "So your app only trusts events that came from us. The webhooks part has the code."],
            ]}
          />
          <h3 className="text-[15px] font-medium text-ink">If a key leaks</h3>
          <p>
            Revoke it in <Out href="/keys">API keys</Out>, and it stops within seconds. If your app still needs one, press Replace and choose “Stop it now.” Then look through <Out href="/logs">Logs</Out>, and its <Out href="/logs/requests">API requests</Out>, for anything you didn’t send.
          </p>
          <h3 className="text-[15px] font-medium text-ink">What we do</h3>
          <Names
            rows={[
              ["Shown once", "You see the key when you make it, and never again. We keep only a SHA-256 hash, so nobody can read it back, us included."],
              ["Too long to guess", "208 random bits or more in each key. An address that keeps trying wrong ones has to wait."],
              ["Only owners and admins", "They can make, replace and revoke keys. It takes a live sign-in."],
              ["An email for each new key", "Owners and admins hear when a live key is made, and a week before one they use ends."],
              ["A record of every change", "Settings, Audit log shows who made, replaced or revoked a key. Requests are kept for 30 days, without what was in them."],
              ["Never in an address", "We only read a key from the Authorization header or the SMTP password, always encrypted, so it doesn’t end up in browser history or server logs."],
              ["Limits for each key", "One that loops or gets copied can’t use up everything."],
              ["Nothing cached", "Answers tell browsers and proxies not to keep a copy."],
            ]}
          />
        </>
      ),
    },
    {
      id: "send",
      title: "Send an email",
      body: (
        <>
          <p>
            Design an email, then send it by its ID. <C>data</C> fills its <C>{"{{fields}}"}</C>. A field can have a fallback: <C>{'{{first_name | "there"}}'}</C>. A field with no value and no fallback stops the send, so nobody gets “Hi ,”.
          </p>
          <CodeBlock name="Language" code={send} />
          <p>
            To send your own finished HTML, pass <C>html</C> and a <C>subject</C>. It goes out exactly as given. An ID you don’t have yet is made for you.
          </p>
          <p>
            Schedule up to 7 days ahead with <C>scheduled_at</C>, attach up to 5 files, or send 100 at once to <C>/api/v1/emails/send-batch</C>.
          </p>
          <h3 className="text-[15px] font-medium text-ink">When a send is refused</h3>
          <Names rows={REFUSALS} />
        </>
      ),
    },
    {
      id: "design",
      title: "Design an email",
      body: (
        <>
          <p>
            You can design in the app, or send us the email from your code with a key that has <C>emails:write</C>. Pass <C>html</C> or MJML, and it’s turned into blocks that your team can edit later. Scripts, forms and anything else an email can’t hold are left out, and <C>notes</C> in the answer says what to know about.
          </p>
          <CodeBlock name="POST /api/v1/emails" code={json({ name: "Order receipt", subject: "Order {{order}}", html: '<h1>Thanks, {{name | "there"}}</h1><p>Your order {{order}} is on its way.</p>' })} />
          <p>
            <C>GET /api/v1/emails/order-receipt</C> gives you the design as blocks. Change them and pass them back as <C>design</C> with a PATCH. Your app’s next sends use the new design, and the old one stays in the email’s versions, where a person can bring it back.
          </p>
          <p>
            <C>POST /api/v1/emails/order-receipt/preview</C> shows how it comes out with your <C>data</C>. It sends nothing, and it lists the data that’s missing and the problems that would stop a send.
          </p>
        </>
      ),
    },
    {
      id: "domains",
      title: "Sending domains",
      body: (
        <>
          <p>
            Add a domain with a POST to <C>/api/v1/domains</C>, then read <C>/api/v1/domains/acme.com</C> after about a minute for its DNS records. Add those where your domain is managed, and POST to <C>/api/v1/domains/acme.com/check</C> to look them up again. DNS changes can take a few hours. Once <C>ready</C> is true, you can send from any address on that domain.
          </p>
          <p>
            <C>/api/v1/senders</C> lists the domains that are ready and the address your emails use when they have none of their own. Removing a domain is done in <Out href="/domains">Domains</Out>, because its emails stop.
          </p>
        </>
      ),
    },
    {
      id: "idempotency",
      title: "Never send twice",
      body: (
        <>
          <p>
            Give each send its own <C>idempotency_key</C>, like the order number, and use the same one when you retry. For 24 hours, a repeat gets the first answer back with <C>{'"repeat": true'}</C> and sends nothing.
          </p>
          <p>
            If the first request is still running, the repeat gets a 409 with <C>idempotency_in_progress</C>. Wait a second and ask again.
          </p>
        </>
      ),
    },
    {
      id: "smtp",
      title: "SMTP",
      body: (
        <>
          <p>For tools that only speak SMTP, like WordPress or a sign-in service. The From address must be on one of your domains.</p>
          <Rows
            rows={[
              ["Host", <C key="h">{`smtp.${new URL(app).hostname}`}</C>],
              ["Port", "465, with TLS from the start"],
              ["Username", "An ID for these emails, like sign-in. It’s made on the first send."],
              ["Password", "An API key that can send"],
            ]}
          />
          <p>Each recipient gets their own copy, up to 50 a message. Link to pictures instead of placing them inside the message.</p>
        </>
      ),
    },
    {
      id: "events",
      title: "Events and automations",
      body: (
        <>
          <p>
            An event tells AgentSendly that something happened to a person, like a trial that started. Every live automation that waits for it starts for them. You need a key with <C>contacts:write</C>.
          </p>
          <CodeBlock name="POST /api/v1/events" code={json({ name: "trial_started", email: "ana@example.com", properties: { plan: "pro", days_left: 14 }, contact: { first_name: "Ana" } })} />
          <p>
            Pick your own names. What’s in <C>properties</C> stays with that run, so its emails can use <C>{"{{plan}}"}</C> and its conditions can read it. What’s in <C>contact</C> is kept on the person. Someone new is added to your contacts, so only send events for people who agreed to hear from you.
          </p>
          <p>
            The answer’s <C>started</C> says how many automations began. It’s 0 when none are live for that event, when the person unsubscribed, or when they’ve been through it already. To retry safely, send an <C>Idempotency-Key</C> header: for 30 days, the same key gets the first answer back.
          </p>
          <p>
            See each event, its data and what it started in <Out href="/automations/events">Automations, Events</Out>. A test key checks your request and starts nothing, so its events aren’t listed.
          </p>
          <p>
            An event can also be a goal, like <C>order_paid</C>. Name it on a campaign or an automation, with how many days it counts. In a campaign, each person counts once. In an automation, each time through counts once, for the last email before the event. An amount in <C>properties</C>, like <C>{'"total": 19.5'}</C>, is added up when it’s a plain number.
          </p>
          <p>
            A webhook step sends <C>automation.step</C> to the address you picked, signed like every other webhook. It has the automation, the step’s ID, and the contact with their fields.
          </p>
        </>
      ),
    },
    {
      id: "mcp",
      title: "From your AI",
      body: (
        <>
          <p>Add this link to Claude, ChatGPT, Cursor or any app that takes an MCP server. It asks you to sign in. Apps that take a key instead can use one from API keys.</p>
          <p>
            When you sign in, you pick what the app can do. “Read only” looks things up. “Full access” also sends emails and changes contacts and blocked addresses. “Full access and setup” adds designing emails, contact lists and sending domains. To change what an app can do, connect it again. Setting up webhooks takes a key.
          </p>
          <CodeBlock name="MCP server" code={`${app}/api/mcp`} />
          <Names rows={TOOLS.map((t) => [t.name, t.description])} />
        </>
      ),
    },
    {
      id: "statuses",
      title: "Statuses",
      body: (
        <>
          <Names rows={STATUSES} />
          <p>
            Opens are counted only in emails designed here, because finding out takes a hidden picture, and we don’t change your own HTML. Mail apps that load pictures by themselves are left out. Clicks are counted on links that are the same for everyone. A link you pass in <C>data</C>, like a password reset, goes out untouched.
          </p>
        </>
      ),
    },
    {
      id: "webhooks",
      title: "Webhooks",
      body: (
        <>
          <p>
            Add an https address in <Out href="/webhooks">Webhooks</Out> and we’ll tell it what happens. A failed delivery is tried 8 more times over about two hours. An address that answers 410, or fails 20 times in a row, is turned off and the owners get an email.
          </p>
          <Names rows={WEBHOOK_EVENTS.map((e) => [e, EVENTS[e]])} />
          <p>
            Check the <C>AgentSendly-Signature</C> header before you trust a request. Use <C>AgentSendly-Delivery-Id</C> to skip one you already have.
          </p>
          <CodeBlock
            name="Check the signature"
            code={[
              { id: "node", label: "Node", code: SIGNATURE_NODE },
              { id: "python", label: "Python", code: SIGNATURE_PYTHON },
            ]}
          />
        </>
      ),
    },
    {
      id: "replies",
      title: "Replies",
      body: (
        <p>
          Send with <C>replies: true</C> and listen for <C>email.replied</C>. It has the send, its tags and the reply: who it’s from, the subject, the text and the HTML. <C>verified</C> is true when the sender’s address checked out, and <C>auto</C> marks out-of-office answers. Attachments are listed by name only. With the <Out href="#inbox">Inbox</Out> on, the same reply lands there as well, files included.
        </p>
      ),
    },
    {
      id: "unsubscribes",
      title: "Unsubscribes and topics",
      body: (
        <>
          <p>
            Every campaign and automation email has an unsubscribe link, and the one-click button in mail apps works too. Someone who unsubscribes can undo it on that page, or come back later through the same link. Only they can: no import, API call or teammate can sign them up again.
          </p>
          <p>
            Make topics in <Out href="/audience">Audience</Out> and pick one for a campaign or an automation. The unsubscribe page then lists them, so people can turn one off and keep the rest. Someone who unsubscribed from everything gets none of them.
          </p>
        </>
      ),
    },
    {
      id: "inbox",
      title: "Inbox",
      body: (
        <>
          <p>
            Turn on the <Out href="/inbox">Inbox</Out> and your team can read and answer replies together. It takes the answers to new campaigns and automations, and to anything your app sends with <C>replies: true</C>. An email with a reply address of its own keeps using that address. When someone answers, whoever looks after the conversation gets an email, or the owners when nobody does. Each person can change that in the Inbox menu.
          </p>
          <p>
            Each conversation starts from the email someone answered. Give it to a teammate, leave a note that only your team sees, or mark it done. It opens again when they write back. Out-of-office notes don’t open anything, and likely spam waits in its own tab.
          </p>
          <p>
            Your answer goes out from the address of the first email, stays in the same thread and counts as one email. It shows in <Out href="/logs">Logs</Out> as “Inbox answer.” An address in <Out href="/blocked">Blocked</Out> because it bounced or complained can’t be written to, while someone who unsubscribed still gets your answer.
          </p>
          <p>Deleting a contact in Audience keeps their conversations. To remove those too, open each one and choose Delete, which also removes its files.</p>
        </>
      ),
    },
    {
      id: "errors",
      title: "Errors and limits",
      body: (
        <>
          <CodeBlock name="An error" code={json({ error: { type: "invalid_request_error", code: "invalid_fields", message: "Check the addresses.", errors: [{ field: "to", message: "Check this address." }] } })} />
          <Names rows={SHARED_ERRORS.map((e) => [`${e.code} · ${e.status}`, e.when])} />
          <p>
            Every answer has <C>RateLimit-Remaining</C> and an <C>X-Request-Id</C>. Past the limit you get a 429 with <C>Retry-After</C>. Sends follow your plan. For each key, contacts, lists and blocked addresses take 600 requests a minute together, events 1,200, and the rest 120. <C>GET /api/v1/request-logs</C> lists your requests from the last 30 days.
          </p>
        </>
      ),
    },
    {
      id: "routes",
      title: "Every route",
      body: (
        <>
          <p>
            The same list for machines: <Out href="/api/v1/openapi.json">openapi.json</Out>.
          </p>
          {GROUPS.map((g) => (
            <div key={g}>
              <h3 className="border-b border-line pb-2 text-[15px] font-medium text-ink">{g}</h3>
              {API_ROUTES.filter((r) => r.group === g).map((r) => (
                <Route key={`${r.method} ${r.path}`} r={r} />
              ))}
            </div>
          ))}
        </>
      ),
    },
  ];
}

export default function Docs() {
  const app = appUrl();
  return <SectionsPage title="API guide" line="Send email from your code, over SMTP or from your AI, and hear what happened to each one." note={`${app}/api/v1`} sections={sections(app)} />;
}
