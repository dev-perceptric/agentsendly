Postal is an open source mail delivery platform you run on your own server, in the role of SendGrid or Mailgun. It’s for teams with server skills who want to control sending and receiving themselves.

## Plans
- Self-hosted: free. There’s no paid or hosted plan from the project.
- You pay for the server and look after the IP addresses.
- Limits are your own: you can set send limits per mail server and how much mail to keep on disk.

## Features and where they start
- Everything below comes in the one free version.
- Sending by HTTP API or SMTP
- Web interface with message logs and search
- DKIM signing
- Open and click tracking
- Suppression list
- Webhooks for deliveries and problems
- IP pools with rules by sender or recipient
- Message tags
- Development mode that holds messages
- Incoming mail forwarded to a web address, SMTP server or email address
- Spam and virus checks: needs SpamAssassin, rspamd or ClamAV
- OpenID Connect sign-in

## Connects with
- JSON API, SMTP, webhooks
- Libraries for Ruby, Rails, PHP, Node, Java, .NET, Go, Elixir and Python, not all by the Postal team
- Licence: MIT
- Needs at least 4 GB RAM, 2 CPU cores, 25 GB disk, Docker, MariaDB and outbound port 25; a dedicated server is strongly recommended
- Activity: repository updated December 2026, about 17,000 GitHub stars; newest release found is 3.3.7 (June 2026, from a release tracker)

## Good at
- Delivers mail itself, with no outside sending service.
- Handles incoming and outgoing mail.
- Real IP pool controls.
- Detailed logs and a useful testing mode.

## Weak spots
- You must warm up IPs and manage DNS, reverse DNS and blocklists.
- Many cloud hosts block port 25.
- No newsletter or mailing list features, by choice.
- The API can’t manage everything, and v2 has no date.

## Not found
- Paid support, an uptime promise or an MCP server.
- A confirmed newest version from the project’s own release page.

Source: docs.postalserver.io, github.com/postalserver, releasealert.dev, December 2026
