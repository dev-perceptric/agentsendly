listmonk is a self-hosted newsletter and mailing list manager, free and open source since 2018. It’s made by Kailash Nadh. It fits people who can run a small server and already have an SMTP service.

## Plans
- Self-hosted: free, with no paid tier.
- Third-party hosts sell ready-made copies; listmonk says it has no affiliation with them.
- Your costs are a server and an SMTP provider.

## Features and where they start
- Everything below is in the free version.
- Single and double opt-in lists
- Segments using SQL expressions
- Drag-and-drop, WYSIWYG, Markdown, HTML and plain text editing
- Campaign analytics, bounces and top links
- Several SMTP servers at once, with rate limits
- Transactional messages from templates, by API
- Roles, permissions and scoped API tokens
- Single sign-on with OIDC
- Media library with S3-compatible storage
- Subscriber data export and removal
- Public archives

## Connects with
- HTTP API with OpenAPI docs, any SMTP provider, an MCP page in the docs
- Messenger webhooks for SMS, WhatsApp or push notifications
- Third-party SDKs and tools
- Licence: AGPLv3
- Needs Postgres 12 or newer; runs as one binary or with Docker Compose
- Activity: very active; v7.0.0-beta.3 came out 28 November 2026, and nightly builds were updated 30 December

## Good at
- Very light: the project shows a 7 million email campaign with 57 MB peak memory.
- No subscriber or send limits.
- Strong access controls for a free tool.
- Simple to install.

## Weak spots
- It doesn’t deliver email itself; you add an SMTP service.
- One-way lists only.
- The newest version shown is a beta; the stable line is v6.
- You handle updates, backups and deliverability.
- SQL segments may put off non-technical users.

## Not found
- Automated drip sequences.
- Paid support from the project.
- The exact newest stable version: trackers disagree between 6.1 and 6.2.

Source: listmonk.app, listmonk.app/docs, Docker Hub, newreleases.io, December 2026
