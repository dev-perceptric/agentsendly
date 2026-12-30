import type { Metadata } from "next";
import { LegalPage, Mail, Out, type LegalSection } from "@/components/LegalPage";
import { PLANS } from "@/lib/plans";

// The terms of service. What they say about plans and limits is what plans.ts, billing.ts and the mail schema do, so a change
// there changes this page too, with the date in compliance/policies.json.

export const metadata: Metadata = { title: "Terms of Service · AgentSendly", description: "The rules for using AgentSendly: your account, your emails, plans and payments.", alternates: { canonical: "/terms" } };

const LIST = "list-disc space-y-1.5 pl-5 marker:text-line-strong";

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "The agreement",
    body: (
      <>
        <p>These terms are an agreement between you and Perceptric (“we”), which runs AgentSendly. By creating an account or using AgentSendly, you agree to them. If you don’t agree, please don’t use it.</p>
        <p>If you use AgentSendly for a company or a client, you confirm that you’re allowed to agree for them.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul className={LIST}>
        <li>You must be old enough to make a contract where you live.</li>
        <li>Give us correct details and keep them up to date.</li>
        <li>Keep your password and API keys safe. You’re responsible for what happens in your account, including what people and apps you let in do there.</li>
        <li>
          If you think someone else got in, change your password and write to <Mail /> right away.
        </li>
      </ul>
    ),
  },
  {
    id: "content",
    title: "Your content",
    body: (
      <>
        <p>What you write, upload and send stays yours. You let us store it, change its format where needed, and hand it to the companies that help us run AgentSendly, only so the service works for you. That ends when you delete the content, except for copies in backups, which go within 7 days, and emails that already went out.</p>
        <p>You must have the right to send everything you put in AgentSendly. You’re responsible for your emails, including ones an AI or a connected app wrote or sent for you.</p>
      </>
    ),
  },
  {
    id: "sending",
    title: "Sending email",
    body: (
      <>
        <p>AgentSendly is for emails a person expects because of something they did or something that concerns them: receipts, sign-in codes, alerts, reminders. When you send one, you decide who gets it, so you must:</p>
        <ul className={LIST}>
          <li>send only from domains you own or are allowed to use</li>
          <li>write only to people who gave you their address and expect the email</li>
          <li>have the legal right to use their data, and answer them when they ask about it</li>
          <li>follow the email laws where you and they live</li>
        </ul>
        <p>New workspaces have a daily limit that grows over the first weeks. If too many emails bounce or get marked as spam, sending pauses by itself. This protects your domain and everyone else who sends with us.</p>
        <p>Other companies run the inboxes. They can delay an email, refuse it or put it in spam, and we can’t control that. So we can’t promise that every email arrives, or arrives on time.</p>
      </>
    ),
  },
  {
    id: "rules",
    title: "What’s not allowed",
    body: (
      <>
        <p>Don’t use AgentSendly to:</p>
        <ul className={LIST}>
          <li>break the law</li>
          <li>send spam, cold email or anything to a bought or collected list. Campaigns go to people who asked to hear from you, or who are your customers.</li>
          <li>pretend to be someone else, or trick people into giving away passwords or money</li>
          <li>harass or threaten people, or send content that sexualizes children</li>
          <li>spread malware</li>
          <li>attack, overload or get around the limits of AgentSendly, or look at other people’s data</li>
          <li>resell AgentSendly as your own product without our written OK. Using it for your clients is fine.</li>
        </ul>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI features and connected apps",
    body: (
      <>
        <p>AI can be wrong, and it can write something close to what others have written. Read what it makes before you send it. You decide what goes out.</p>
        <p>If you give an AI agent or another app access, it acts for you, and what it does counts as done by you. You can give it a key that only reads, and you can remove its access in Settings. Other companies’ apps have their own terms.</p>
      </>
    ),
  },
  {
    id: "billing",
    title: "Plans and payments",
    body: (
      <>
        <ul className={LIST}>
          <li>
            <b className="font-medium text-ink">Free.</b> A workspace can send {PLANS.free.emails} emails a month for free, with no card. It never turns into a paid plan by itself.
          </li>
          <li>
            <b className="font-medium text-ink">Plans.</b> You pay at the start of each month or year, and the plan renews by itself until you cancel. Stripe handles the payment. Prices are on our homepage, and taxes may be added where the law requires.
          </li>
          <li>
            <b className="font-medium text-ink">Canceling.</b> You can cancel at any time in Settings, under Billing. Your plan then runs until the end of the time you paid for. If you delete the workspace instead, the plan ends right away.
          </li>
          <li>
            <b className="font-medium text-ink">Limits.</b> Each plan has a number of emails a month. When they’re used up, new sends are refused until the next month or a bigger plan. We don’t charge for more by ourselves.
          </li>
          <li>
            <b className="font-medium text-ink">Refunds.</b> We don’t refund time or emails you didn’t use, unless the law says we must. If we charged you by mistake, write to us and we’ll put it right.
          </li>
          <li>
            <b className="font-medium text-ink">Failed payments.</b> If a payment fails, Stripe may try again. If it still doesn’t work, your plan may end.
          </li>
          <li>
            <b className="font-medium text-ink">Price changes.</b> We’ll email you at least 30 days before a new price applies to your plan, so you can cancel first.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ending",
    title: "Ending or pausing an account",
    body: (
      <>
        <p>You can stop at any time and delete your account in Settings. Download your data first if you want to keep it.</p>
        <p>We may limit, pause or close an account that breaks these terms, puts others at risk, or that the law tells us to close. Where we can, we’ll tell you why and give you a chance to fix it first. If you think we got it wrong, write to us.</p>
        <p>If we ever shut AgentSendly down, we’ll give you at least 30 days’ notice where we can, and refund paid time you couldn’t use.</p>
      </>
    ),
  },
  {
    id: "service",
    title: "The service",
    body: (
      <>
        <p>We work to keep AgentSendly running well, but we provide it “as is” and “as available”. As far as the law allows, we make no other promises about it, including that it will never stop or have errors, or that every email arrives. Opens are an estimate, because some inboxes hide them.</p>
        <p>We may add, change or remove features. AgentSendly’s name, design and software belong to us or the people we license them from. If you send us an idea, we may use it without owing you anything.</p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>As far as the law allows, we aren’t responsible for lost profits, lost data, emails that arrive late or not at all, or other indirect losses. In total, we’re responsible for no more than what you paid us in the 12 months before the problem.</p>
        <p>If someone makes a claim against us because of what you sent or because you broke these terms, you’ll cover the reasonable costs, as far as the law allows.</p>
        <p>Nothing here takes away rights the law gives you as a consumer, or limits responsibility that the law doesn’t let us limit.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: <p>If we change these terms, we’ll update the date at the top. If the change is a big one, we’ll email you or show it in the app before it starts. If you keep using AgentSendly after that, the new terms apply. If you don’t agree, you can cancel and delete your account.</p>,
  },
  {
    id: "other",
    title: "Other things",
    body: (
      <p>
        If one part of these terms turns out not to be valid, the rest still applies. If we don’t act on something right away, we can still act later. You can’t pass your account to someone else without our OK. We may pass this agreement to a company that takes over AgentSendly. The <Out href="/privacy">Privacy Policy</Out> says how we handle your data.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions or a problem? Write to <Mail /> first, and we’ll try to solve it with you.
      </p>
    ),
  },
];

export default function Terms() {
  return <LegalPage doc="terms" title="Terms of Service" line="The rules for using AgentSendly: your account, your emails, plans and payments." sections={SECTIONS} />;
}
