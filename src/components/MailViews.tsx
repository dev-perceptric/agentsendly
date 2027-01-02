"use client";

import { usePathname } from "next/navigation";
import { Blocked } from "@/mail/components/app/emails/Blocked";
import { Domains } from "@/mail/components/app/emails/domains/Domains";
import { Editor } from "@/mail/components/app/emails/tx/Editor";
import { LogsPage } from "@/mail/components/app/emails/tx/LogsPage";
import { RequestsPage } from "@/mail/components/app/emails/tx/RequestsPage";
import { KeysPanel } from "@/mail/components/app/views/ApiKeys";
import { WebhooksPage } from "@/mail/components/app/views/WebhooksPage";
import { AudienceHome } from "./audience/AudienceHome";
import { PeoplePage } from "./audience/PeoplePage";
import { AutomationDesign } from "./automations/AutomationDesign";
import { AutomationList } from "./automations/AutomationList";
import { AutomationPage } from "./automations/AutomationPage";
import { EventsPage } from "./automations/EventsPage";
import { CampaignDesign } from "./campaigns/CampaignDesign";
import { CampaignList } from "./campaigns/CampaignList";
import { CampaignPage } from "./campaigns/CampaignPage";
import { EmailList } from "./EmailList";
import { InboxPage } from "./inbox/InboxPage";
import { MailScreen } from "./MailHost";
import { Page } from "./ui";

// One line for each email page: the address on the left, the screen from src/mail on the right.

export const EmailsView = () => <MailScreen>{(p) => <EmailList {...p} />}</MailScreen>;
export const EditorView = ({ id }: { id: string }) => <MailScreen id={id}>{(p) => <Editor key={id} {...p} open={id} />}</MailScreen>;
export const AudienceView = () => <MailScreen>{(p) => <AudienceHome {...p} />}</MailScreen>;
export const PeopleView = ({ id }: { id: string }) => <MailScreen id={id}>{(p) => <PeoplePage key={id} {...p} />}</MailScreen>;
export const CampaignsView = () => <MailScreen>{(p) => <CampaignList {...p} />}</MailScreen>;
export const CampaignView = ({ id }: { id: string }) => <MailScreen id={id}>{(p) => <CampaignPage key={id} {...p} />}</MailScreen>;
export const CampaignDesignView = ({ id }: { id: string }) => <MailScreen id={id}>{(p) => <CampaignDesign key={id} {...p} />}</MailScreen>;
export const AutomationsView = () => <MailScreen>{(p) => <AutomationList {...p} />}</MailScreen>;
export const AutomationView = ({ id }: { id: string }) => <MailScreen id={id}>{(p) => <AutomationPage key={id} {...p} />}</MailScreen>;
export const AutomationDesignView = ({ id, email }: { id: string; email: string }) => <MailScreen id={id}>{(p) => <AutomationDesign key={email} {...p} email={email} />}</MailScreen>;
export const EventsView = () => <MailScreen>{(p) => <EventsPage {...p} />}</MailScreen>;
/** The Inbox with its list, and the conversation of the address when there is one. In the layout, so the list stays put. */
export function InboxView() {
  const id = usePathname().split("/")[2] ?? "";
  return <MailScreen id={id}>{(p) => <InboxPage {...p} />}</MailScreen>;
}
export const LogsView = ({ send }: { send?: string }) => <MailScreen id={send}>{(p) => <LogsPage {...p} send={send} />}</MailScreen>;
export const RequestsView = () => <MailScreen>{(p) => <RequestsPage {...p} />}</MailScreen>;
export const DomainsView = ({ open, adding }: { open?: string; adding?: true }) => <MailScreen id={open}>{(p) => <Domains {...p} open={open} adding={adding} />}</MailScreen>;

export const BlockedView = () => (
  <Page title="Blocked" flush>
    <MailScreen>{(p) => <Blocked sb={p.sb} ws={p.ws} />}</MailScreen>
  </Page>
);
export const WebhooksView = () => (
  <Page title="Webhooks">
    <MailScreen>{(p) => <WebhooksPage session={p.session} ws={p.ws} />}</MailScreen>
  </Page>
);
export const KeysView = () => (
  <Page title="API keys">
    <MailScreen>{(p) => <KeysPanel sb={p.sb} session={p.session} ws={p.ws} role={p.role} />}</MailScreen>
  </Page>
);
