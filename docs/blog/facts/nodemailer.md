Nodemailer is a free library for sending email from Node.js. It’s for developers. Andris Reinman maintains it, and licences for a sister product, EmailEngine, pay for the work. It builds and hands over messages; it isn’t a sending service.

## Plans
- Library: free, with no paid tier or limits.
- You need an SMTP server, Amazon SES or a local sendmail program to deliver mail.
- EmailEngine is a separate paid product.

## Features and where they start
- All features are in the free package.
- SMTP sending with TLS and STARTTLS
- Pooled connections and rate limits
- Amazon SES, sendmail and stream transports
- HTML, plain text and Unicode
- Attachments and embedded images
- DKIM signing
- OAuth2 sign-in
- Proxy support
- Plugins
- Connection check before sending
- Clear error codes and a list of rejected recipients
- Test accounts through Ethereal

## Connects with
- Any SMTP provider, plus shortcuts for well-known services
- ES modules and CommonJS, with TypeScript types bundled since version 10
- Runs on Node.js 20 or newer, and Deno 2
- Licence: MIT No Attribution (MIT-0)
- Activity: very active; 11.4.1 came out 27 December 2026, days after 11.2 and 11.3

## Good at
- No runtime dependencies.
- Easy to switch provider: change the SMTP settings.
- Thorough documentation.
- Very open licence.
- Good tools for local testing.

## Weak spots
- No delivery, dashboard, logs, bounce handling or open tracking.
- No templates, lists or scheduling described in the core docs.
- You manage retries and deliverability with your provider.
- Needs Node.js 20 for current versions. The ES module build also runs on Bun, and on Cloudflare Workers with `nodejs_compat` (SMTP transports only), says its README.
- Fast major releases mean more upgrade checks.

## Not found
- Paid support for Nodemailer itself.
- An MCP server.
- Download numbers weren’t checked.

Source: nodemailer.com, nodemailer.com/smtp, npm registry, December 2026
