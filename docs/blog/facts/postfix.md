Postfix is a free, open source mail server for Linux and other UNIX systems. It’s for system administrators. Wietse Venema started it at IBM Research and still maintains it.

## Plans
- Self-hosted: free, with no paid or hosted plan.
- You pay for the server, and handle IPs, DNS and deliverability yourself.

## Features and where they start
- Everything is in the free version; some parts need extra libraries.
- Sending and receiving over SMTP
- Relaying through another provider, with a different relay per sender
- TLS encryption, including DANE and REQUIRETLS (3.11)
- TLS reporting support: since 3.10
- Sign-in through Cyrus or Dovecot SASL
- Rate and connection limits per client
- Postscreen, which blocks spam bots
- DKIM through a Milter add-on; SPF and greylisting through plug-ins
- Virtual domains and address rewriting
- Logging to standard output for containers: since 3.4

## Connects with
- SMTP and LMTP; no HTTP API
- MySQL, PostgreSQL, SQLite, LDAP, MongoDB and LMDB lookups
- Milter filters, HAProxy and Nginx
- Licence: your choice of IBM Public License 1.0 or Eclipse Public License 2.0
- Needs a UNIX-like system; operating system vendors also ship it ready to run
- Activity: steady; 3.11.8 came out 22 November 2026, with fixes for older versions too

## Good at
- Mature and still updated.
- Security fixes reach several older versions.
- Works as a simple relay or a full mail server.
- Huge range of settings.

## Weak spots
- No dashboard, API, templates, webhooks or open tracking.
- DKIM isn’t built in.
- Not for Windows.
- Steep learning curve, and deliverability is your job.
- No IMAP server appears in the feature list.

## Not found
- Paid support from the project.
- Minimum hardware.
- A final release date for 3.12, which the feature page already lists.

Source: postfix.org, postfix.org/features.html, postfix.org/announcements.html, Debian and NetBSD licence files, December 2026
