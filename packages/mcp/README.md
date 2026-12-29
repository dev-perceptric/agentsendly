# @agentsendly/mcp

AgentSendly's MCP server for apps that start a command (stdio). It forwards to the hosted server, so you get the same tools as https://agentsendly.com/api/mcp.

```json
{
  "mcpServers": {
    "agentsendly": { "command": "npx", "args": ["-y", "@agentsendly/mcp"], "env": { "XCALIBRUH_API_KEY": "as_..." } }
  }
}
```

Apps that take a link (Claude, ChatGPT, Cursor) can connect to https://agentsendly.com/api/mcp directly instead.
