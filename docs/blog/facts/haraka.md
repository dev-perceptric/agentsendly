Haraka is an open source SMTP server written in Node.js. It’s for engineers who need a fast mail server they can shape with JavaScript plugins. Matt Sergeant created it and Matt Simerson maintains it.

## Plans
- Self-hosted: free, with no paid or hosted plan.
- You pay for your own server and look after IPs, DNS and deliverability.

## Features and where they start
- Everything is in the free version, much of it through plugins.
- Receiving mail over SMTP
- Outbound delivery queue: built in, for mail marked as relaying
- Accepting mail from your apps on ports 465 and 587: with the auth plugin
- DKIM signing: plugin
- Spam and virus checks with SpamAssassin, rspamd and ClamAV: plugins
- Blocklist checks: plugin
- Forwarding to another mail server: default setup
- Custom rules at each step of the SMTP conversation: your own plugins

## Connects with
- SMTP, Redis, and queue plugins
- Plugins are written in JavaScript
- Licence: MIT
- The current version needs Node.js 24 or newer; it installs from npm
- Activity: very active; 3.6.1 came out 28 December 2026 and version 4 is in alpha; about 5,700 GitHub stars, 198 contributors and 1 open issue

## Good at
- Very flexible: small plugins can change how mail is handled.
- Built for thousands of connections at once, by the project’s own account.
- Strong at filtering incoming mail.
- Active maintenance.

## Weak spots
- It doesn’t store mail and isn’t an IMAP server.
- No dashboard, open tracking or HTTP sending API described in the README.
- Setup is by config files.
- Needs JavaScript and mail server knowledge.
- A version 4 change is on the way, and docs are moving with it.

## Not found
- Paid support or a managed version.
- Minimum memory or CPU.
- A release date for version 4.
- Independent speed tests.

Source: github.com/haraka/Haraka, haraka.github.io, npm registry, December 2026
