# @agentsendly/sdk

AgentSendly's REST API for Node 18+ and the browser. No dependencies.

```bash
npm install @agentsendly/sdk
```

```js
import { AgentSendly } from "@agentsendly/sdk";

const agentsendly = new AgentSendly({ apiKey: process.env.XCALIBRUH_API_KEY });
const channels = await agentsendly.channels();
await agentsendly.createPost({
  channel_ids: channels.map((c) => c.id),
  text: "We're open late on Fridays now.",
  thread: ["From 7 to 11 PM.", "Bring a friend."],
  mode: "schedule",
  publish_at: "best",
});
```

Get an API key in AgentSendly: Settings, API and MCP. Every call retries on 429 and 5xx. Errors are `AgentSendlyError` with `status`, `code` and `message`. Full reference: https://agentsendly.com/api
