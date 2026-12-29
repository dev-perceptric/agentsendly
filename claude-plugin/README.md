# AgentSendly for Claude

Send transactional emails from Claude, and find out what happened to them.

- **Connector:** the AgentSendly MCP server (`https://agentsendly.com/api/mcp`). Claude signs you in with AgentSendly and you pick the workspace.
- **Skills:**
  - `send-email`: finds the right design, fills in its data, checks with you and sends it.
  - `check-delivery`: whether an email arrived, and why one didn't.

You need an AgentSendly account: https://agentsendly.com/signup
