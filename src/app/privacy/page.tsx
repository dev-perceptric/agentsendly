import type { Metadata } from "next";
import { CookieSettings } from "@/components/CookieConsent";
import { LegalPage, Mail, Out, Rows, type LegalSection } from "@/components/LegalPage";
import { AUDIT_KEEP_DAYS } from "@/lib/auditLogRules";
import { RETENTION } from "@/lib/retention";

// The privacy policy. It says what the code does today, so a change to what's stored, for how long, or who gets it
// changes this page too: retention.ts (keep times), ops/backup.sh (backups), compliance/subprocessors.json (companies).
// Change the date in compliance/policies.json with it.

export const metadata: Metadata = { title: "Privacy Policy · AgentSendly", description: "What AgentSendly collects, why, who helps us run it, and how to delete it.", alternates: { canonical: "/privacy" } };

const SECTIONS: LegalSection[] = [
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <Rows
          rows={[
            ["Your account", "Your name, email address and, if you give one, your company. Your password is stored only as a hash, so we can’t read it."],
            ["Google sign-in", "If you sign in with Google, we get your name, email address and profile picture from Google. We never see your Google password."],
            ["What you make", "Emails, pictures, sending domains, webhooks and settings."],
            ["The emails you send", "Who each one goes to, the data you send with it, and what happened to it: delivered, opened, clicked, bounced, marked as spam or answered."],
            ["Security records", "Your IP address and browser type when you sign in, a random ID for each browser you use, and a log of important actions in your workspace."],
            ["Billing", "If you buy a plan, Stripe takes the payment. We get your billing details and plan, never your full card number."],
          ]}
        />
        <p>
          If someone invites you to a workspace, they give us your email address.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-line-strong">
          <li>To run AgentSendly: save your emails, send them and show what happened to them.</li>
          <li>To keep accounts safe, stop abuse and fix errors.</li>
          <li>To email you about your account, your domains, your limits and billing.</li>
          <li>To answer you when you write to us.</li>
        </ul>
        <p>We don’t sell your data, and we don’t use it for advertising.</p>
        <p>
          Where the law asks for a legal reason: we use most of it to provide the service you signed up for, some because we have a fair interest in keeping it safe and working, some because the law requires it, and optional cookies only with your consent.
        </p>
      </>
    ),
  },
  {
    id: "google",
    title: "Data from Google",
    body: (
      <>
        <p>We use your name, email address and profile picture from Google only to create your account, sign you in and show people in your workspace who you are. We don’t ask for your Gmail, contacts, calendar or files.</p>
        <p>
          We don’t sell Google data, use it for advertising, use it to train AI, or give it to anyone except the companies that run AgentSendly for us. AgentSendly’s use of information received from Google APIs follows the{" "}
          <Out href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</Out>, including the Limited Use requirements.
        </p>
        <p>
          You can remove AgentSendly’s access at any time in <Out href="https://myaccount.google.com/connections">your Google Account</Out>.
        </p>
      </>
    ),
  },
  {
    id: "recipients",
    title: "People who get your emails",
    body: (
      <>
        <p>When you send an email through AgentSendly, you decide who gets it and why, and we handle their data for you and only on your instructions. If you got an email sent with AgentSendly and have a question about your data, ask the company that sent it.</p>
        <p>To show opens and clicks, emails designed in AgentSendly carry a tiny picture and links that pass through our server. Finished HTML you send us is left as it is.</p>
        <p>If you answer an email sent with AgentSendly, the company that sent it may read your answer and its files in AgentSendly. They’re kept until that company deletes them.</p>
        <p>An address that bounces or marks an email as spam goes on that workspace’s blocked list, so it gets no more email from there.</p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI features and apps you connect",
    body: (
      <>
        <p>AI writing in the email editor runs only when you use it. What you ask, and the email you’re working on, go to Anthropic. We don’t train AI models on your data.</p>
        <p>If you connect an outside app or AI assistant, such as Claude or ChatGPT, through our API or MCP server, it can see and do what you allowed. What it does with that data is covered by its own policy. You can remove its access in Settings.</p>
      </>
    ),
  },
  {
    id: "share",
    title: "Who helps us run it",
    body: (
      <>
        <p>We share data only with the companies we need, and only what each one needs:</p>
        <Rows
          rows={[
            ["OVHcloud", "Servers for the app, the database and your files"],
            ["Amazon Web Services", "Sending email, yours and ours, and taking in replies"],
            ["Stripe", "Payments, if you buy a plan"],
            ["Anthropic", "AI writing, if you use it"],
          ]}
        />
        <p>
          When you pick a password, we check whether it has appeared in a known leak with Have I Been Pwned. Only the first 5 characters of a scrambled version are sent, never your password or email.
        </p>
        <p>We may also share data if the law requires it, or with a new owner if AgentSendly is ever sold, under the same promises. We’d tell you first where we’re allowed to.</p>
        <p>Some of these companies are in the United States or other countries, so your data may be handled outside the country you live in.</p>
      </>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <>
        <p>We keep your data while your account is open. Some of it goes sooner:</p>
        <Rows
          rows={[
            ["The data you send with an email", "30 days"],
            ["Files you attach, and finished HTML you send", "Until the email is sent"],
            ["Records of API calls and webhooks", "30 days"],
            ["Data exports", "24 hours"],
            ["Background jobs and error records", `${RETENTION.jobsDoneDays} days`],
            ["Database backups", "7 days"],
            ["The log of actions in a workspace", `${AUDIT_KEEP_DAYS} days`],
          ]}
        />
        <p>
          Deleted data can stay in backups for up to 7 more days. If you delete your account but a workspace you shared stays open, its log keeps your email address next to what you did until those records reach {AUDIT_KEEP_DAYS} days. We keep invoices and other records for as long as the law asks.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: (
      <>
        <p>In Settings you can change your details, download your data, delete a workspace or delete your account. Deleting your account also deletes workspaces where you’re the only member.</p>
        <p>
          Depending on where you live, you may also have the right to see, correct, move or delete your data, to limit or object to how we use it, and to take back your consent. Email <Mail /> and we’ll answer within 30 days. We may ask you to prove the account is yours. You can also complain to your local data protection authority.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>We use cookies that keep you signed in, remember your browser and save your choices. We don’t use advertising cookies. Analytics cookies stay off unless you allow them.</p>
        <p>
          <CookieSettings />
        </p>
      </>
    ),
  },
  {
    id: "safe",
    title: "How we protect it",
    body: (
      <p>
        Data travels over HTTPS. Sign-in keys we store are encrypted, only our own servers can read the database, and each workspace is kept apart from the others. You can add two-factor sign-in in Settings, and we email you when a new device signs in. No service is perfectly safe: if a leak affects you, we’ll tell you as the law requires.
      </p>
    ),
  },
  { id: "children", title: "Children", body: <p>AgentSendly isn’t for children under 13. If a child has given us data, email us and we’ll delete it.</p> },
  { id: "changes", title: "Changes to this policy", body: <p>If we change this policy, we’ll update the date at the top. If the change is a big one, we’ll email you or show it in the app before it starts.</p> },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        AgentSendly is run by Perceptric, which is responsible for your data. Write to <Mail />.
      </p>
    ),
  },
];

export default function Privacy() {
  return <LegalPage doc="privacy" title="Privacy Policy" line="What AgentSendly collects, why, who helps us run it, and how to delete it." sections={SECTIONS} />;
}
