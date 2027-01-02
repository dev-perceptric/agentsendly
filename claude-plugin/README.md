# AgentSendly for Claude

Design and send transactional emails from Claude, and find out what happened to them.

- **Connector:** the AgentSendly MCP server (`https://agentsendly.com/api/mcp`). Claude signs you in with AgentSendly and you pick the workspace and what Claude can do there. Designing emails and adding domains need “Full access and setup.”
- **Skills:**
  - `send-email`: finds the right design, fills in its data, checks with you and sends it.
  - `design-email`: makes an email or changes one, and shows you how it comes out.
  - `check-delivery`: whether an email arrived, and why one didn't.

You need an AgentSendly account: https://agentsendly.com/signup
