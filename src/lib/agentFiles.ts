// Files that tell AI agents what AgentSendly is and how to use it: /llms.txt and the MCP server card
// (/.well-known/mcp/server-card.json). Pure: the routes pass the public address, and tests check the output. The tool
// list comes from the MCP server's own definitions, so the card can't drift from what the server runs.
import { featurePath, FEATURES } from "../content/features/index.ts";
import { API_ROUTES } from "../mail/lib/api/spec.ts";
import { SERVER, VERSIONS } from "./api/mcp.ts";
import { shownTool, TOOLS } from "./api/mcpTools.ts";
import { PAID, PLANS } from "./plans.ts";
import { SCOPE, mcpUrlOf, resourceMetadataUrl } from "./oauth/rules.ts";

export const DESCRIPTION = "Email for apps and AI agents: design it, send it with one API call, and see what happened to it.";

const docsUrl = (origin: string) => `${origin}/docs`;
const serverCardUrl = (origin: string) => `${origin}/.well-known/mcp/server-card.json`;
const authServerUrl = (origin: string) => `${origin}/.well-known/oauth-authorization-server`;

/** /llms.txt, in the llmstxt.org shape: a title, a summary, then lists of links. */
export function llmsTxt(origin: string): string {
  return [
    "# AgentSendly",
    "",
    `> ${DESCRIPTION} AI agents and your own code use the same actions through a REST API and an MCP server.`,
    "",
    "## Docs",
    "",
    `- [API guide](${docsUrl(origin)}): sending, statuses, webhooks and errors`,
    `- [OpenAPI](${origin}/api/v1/openapi.json): every route, field and answer`,
    "",
    "## Features",
    "",
    ...FEATURES.map((f) => `- [${f.name}](${origin}${featurePath(f.slug)}): ${f.seo.description}`),
    "",
    "## Pricing",
    "",
    `- [Pricing](${origin}/pricing): ${PLANS.free.emails} emails a month free, then from $${PLANS[PAID[0]].price} a month for ${PLANS[PAID[0]].emails.toLocaleString("en-US")}. Every plan refuses sends past its month, so there are no extra charges.`,
    "",
    "## Connect",
    "",
    `- REST API base: ${origin}/api/v1`,
    `- MCP server (Streamable HTTP): ${mcpUrlOf(origin)}`,
    `- MCP server card: ${serverCardUrl(origin)}`,
    "",
    "## Sign in",
    "",
    "- API key: make one in API keys. Send it as Authorization: Bearer as_... A key can be limited by scope, sending domain and end date. A key starting as_test_ checks everything, emails nobody outside the workspace and changes no contacts.",
    `- OAuth: apps that sign people in use OAuth 2.1 with PKCE and dynamic registration: ${authServerUrl(origin)}. Access tokens work wherever a key does. The person picks read only, full access, or full access and setup, which also designs emails and adds lists and domains.`,
    "",
    "## Rules",
    "",
    "- Send only to people who expect the email: receipts, sign-in codes, alerts, or news they asked for. Cold email and bought lists aren't allowed.",
    "- Give each send its own idempotency_key and reuse it when you retry, so nothing goes out twice.",
    "- Preview an email before you send it, and ask before you change one an app already sends.",
    "- Campaigns are sent by a person, in the app. So is removing a domain or an email.",
    "- Verify the signature of every webhook before you trust it.",
    "",
    "## REST API",
    "",
    ...API_ROUTES.map((r) => `- ${r.method} ${r.path}: ${r.summary}`),
    "",
    "## MCP tools",
    "",
    ...TOOLS.map((t) => `- ${t.name}: ${t.title}`),
    "",
  ].join("\n");
}

/** The MCP server card: who the server is, where it answers, how to sign in and its tools. */
export function serverCard(origin: string) {
  const endpoint = mcpUrlOf(origin);
  return {
    name: SERVER.name,
    title: SERVER.title,
    version: SERVER.version,
    description: DESCRIPTION,
    protocolVersion: VERSIONS[0],
    serverInfo: SERVER,
    documentationUrl: docsUrl(origin),
    endpoint,
    transport: { type: "streamable-http", url: endpoint },
    capabilities: { tools: { listChanged: false } },
    authentication: {
      required: true,
      schemes: ["oauth2", "bearer"],
      oauth2: { authorizationServer: origin, authorizationServerMetadata: authServerUrl(origin), protectedResourceMetadata: resourceMetadataUrl(origin), scopes: [SCOPE] },
      bearer: { description: "An API key from API keys (as_...)" },
    },
    tools: TOOLS.map(shownTool),
  };
}
