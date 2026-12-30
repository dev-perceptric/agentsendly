// Every tool the blog writes about, with its prices. Each number was read on the company's own site in the month of
// CHECKED. When a price moves, change it in tools/ and every post follows.
import { senders } from "./tools/senders.ts";
import { apis } from "./tools/apis.ts";
import { platforms } from "./tools/platforms.ts";
import { newsletters } from "./tools/newsletters.ts";
import { marketing } from "./tools/marketing.ts";
import { design } from "./tools/design.ts";
import { testing } from "./tools/testing.ts";
import { wordpress } from "./tools/wordpress.ts";
import { signin } from "./tools/signin.ts";
import { money } from "./tools/money.ts";
import { orders } from "./tools/orders.ts";
import { agents } from "./tools/agents.ts";

export type { Tool } from "./tools/tool.ts";

export const CHECKED = "December 2026";

export const TOOLS = { ...senders, ...apis, ...platforms, ...newsletters, ...marketing, ...design, ...testing, ...wordpress, ...signin, ...money, ...orders, ...agents };

export type ToolId = keyof typeof TOOLS;

/** Tools whose sites refuse automated visits, so there's no picture of their homepage in public/blog/shots. */
export const NO_SHOT: readonly ToolId[] = ["campaignmonitor", "canva", "constantcontact", "drip", "freshbooks", "kit", "mailchannels", "postsmtp", "quickbooks"];
