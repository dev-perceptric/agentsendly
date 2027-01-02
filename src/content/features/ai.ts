import type { Feature } from "./types.ts";

export const AI: Feature[] = [
  {
    slug: "ai-email-design", name: "Design with AI", menu: "Create designs from a prompt", group: "AI", icon: "pic",
    title: "Create editable email designs with AI.",
    lead: "Describe the email you need and the AI builds it in the editor, with a subject line. Edit the result by hand or ask for changes.",
    seo: { title: "AI email design you can edit by hand", description: "Describe the email you need and get a finished design in your brand’s look. Edit any part by hand or ask the AI to change it." },
    demo: { id: "ai", title: "See each change as it’s made.", text: "Try the three requests to see the email change. In the app you write your own, and each change is saved as a version you can go back to." },
    points: {
      title: "Works directly in the editor.",
      items: [
        { title: "Fully editable", text: "The result is a normal email in the editor. You can drag, rewrite or delete any part of it." },
        { title: "Uses your brand", text: "It uses the colors, fonts and logo from your brand kit." },
        { title: "Targeted edits", text: "Select a button or a section and the AI changes only that. The rest stays as you left it." },
        { title: "Start from an image", text: "Upload a screenshot of an email, and the AI builds a similar layout from editable blocks." },
      ],
    },
    steps: {
      title: "Get a better first draft.",
      items: [
        { title: "Describe the audience", text: "Be specific. “A thank-you for first-time buyers” works better than “a nice email.”" },
        { title: "Add the facts", text: "Include the date, the price or the link. Check them in the result, because AI can make mistakes." },
        { title: "Refine the result", text: "Ask for one change at a time. Small requests are easier to review and undo." },
      ],
    },
    facts: {
      title: "Limits",
      text: "Review each design before you send it.",
      rows: [["Requests a day", "100 for each workspace"], ["Undo", "Each change is kept as a version"], ["Pictures it can read", "PNG, JPEG, GIF or WebP, up to 5 MB"], ["Sends by itself", "Never"], ["Plan", "Every plan"]],
    },
    faq: [
      ["Will it send anything on its own?", "No. In the editor, the AI designs and edits. Sending is always a separate step that you or your app takes."],
      ["Does it cost extra?", "No. It’s part of each plan, with up to 100 requests a day for your workspace."],
      ["Can it write a whole series of emails?", "It works on the emails you have open, so you can ask for them one by one. To have them go out over several days, put them in an automation."],
    ],
    related: ["email-editor", "mcp", "campaigns"],
  },
  {
    slug: "mcp", name: "MCP server", menu: "Send from Claude or ChatGPT", group: "AI", icon: "loop",
    title: "Connect your AI agent to your email.",
    lead: "Connect Claude, ChatGPT or Cursor with one address. Your agent can design and send emails, look up bounces and manage contacts.",
    seo: { title: "Email MCP server for Claude, ChatGPT and Cursor", description: "Connect your AI agent to AgentSendly with one address. It can design and send emails, see what happened and manage contacts, within limits you set." },
    demo: { id: "chat", title: "Manage email from your AI app.", text: "MCP is an open standard that connects AI apps to other tools. With it, your agent can use AgentSendly directly, and its activity appears in your logs." },
    points: {
      title: "You control what it can do.",
      items: [
        { title: "Uses your designs", text: "The agent picks one of your emails and fills in the data. It can also make a new one, which opens in the editor like any other." },
        { title: "Limited access", text: "A key can be read-only, or allowed to send and nothing else. You can revoke access at any time." },
        { title: "Test mode", text: "With a test key, requests are validated and answered as normal, and nobody outside your workspace gets an email. Your contacts stay as they are." },
        { title: "The same safeguards as the API", text: "Blocked addresses, plan limits and keys against sending twice all work for agents as they do for code." },
      ],
    },
    steps: {
      title: "Connect your agent.",
      items: [
        { title: "Copy the address", text: "Add it in your AI app’s settings, where it asks for a connector or an MCP server." },
        { title: "Sign in", text: "Approve the connection with your AgentSendly account and pick what it can do. Apps that prefer a key can use one from API keys." },
        { title: "Try a read-only request", text: "For example, “What did we send Ana this week?” This only reads data and changes nothing." },
      ],
    },
    facts: {
      title: "What agents can do today",
      text: "The tools come from the same list as our API, so your agent works by the same rules as your code. Campaigns and automations are built in the app.",
      rows: [["Designs", "Create, change and preview"], ["Emails", "List, send, schedule, batch and cancel"], ["Results", "Look up a send and its events"], ["Contacts", "List, add, delete and sort into lists"], ["Sending domains", "Add, check and see the DNS records"], ["Blocked addresses", "List, block and unblock"], ["Webhooks", "Set up with a key, and look up what went out"], ["Automations", "Send an event that starts one"], ["Campaigns", "Sent by you, in the app"]],
    },
    faq: [
      ["Can it send without asking me?", "That depends on your AI app and the access you give. Many apps ask before each action. If you’d like to be sure, start with a read-only key."],
      ["Which AI apps work?", "Claude, ChatGPT, Cursor, and others that can connect to a remote MCP server. Your plan with the AI app may decide if connectors are included."],
      ["Can it change an email my app already sends?", "Yes, if you pick “Full access and setup” or give it a key that can. The design it replaces stays in the email’s versions, so you can go back. With any other access it can only read your designs."],
      ["Can the agent send a campaign?", "No, campaigns are sent from the app by a person. An agent can design and send single emails, look things up, and send an event that starts an automation you’ve set live."],
    ],
    docs: "mcp",
    related: ["ai-email-design", "email-api", "transactional-email"],
  },
];
