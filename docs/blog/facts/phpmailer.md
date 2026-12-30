PHPMailer is a free PHP library for creating and sending email. It’s for PHP developers, and WordPress, Drupal and Joomla use it. Marcus Bointon has long led it; the project began in 2001. It isn’t a sending service.

## Plans
- Library: free, no limits.
- Enterprise support: through a Tidelift subscription; price not shown on the project page.
- You need an SMTP server or a local mail program to deliver mail.

## Features and where they start
- All features are in the free package.
- Built-in SMTP client
- HTML with a plain text alternative
- Attachments, including inline ones
- To, CC, BCC and Reply-To
- TLS and STARTTLS
- Sign-in with LOGIN, PLAIN, CRAM-MD5 and XOAUTH2
- DKIM and S/MIME signing
- Calendar events
- Address checks and header injection protection
- Error messages in over 50 languages
- Detailed SMTP debug output

## Connects with
- Any SMTP server
- Composer, or a manual install
- XOAUTH2 needs an extra OAuth package
- Runs on PHP 5.5 up to 8.6
- Licence: LGPL 2.1
- Activity: very active; 7.5.3 came out 29 December 2026; about 22,400 GitHub stars and only 2 open issues

## Good at
- Runs on very old and very new PHP versions.
- Works without a local mail server.
- Mature, widely used and still maintained.
- Good troubleshooting guide.
- Helpful protection built in.

## Weak spots
- No delivery, dashboard, logs, bounce handling or tracking.
- Examples aren’t included in the Composer package.
- Microsoft and Google OAuth setup takes extra work.
- Reusing one object for a list needs care to avoid duplicate recipients.
- Version 5.2 gets no security updates.

## Not found
- An API transport for services such as Amazon SES in the core package.
- Queues or templates.
- The Tidelift price.

Source: github.com/PHPMailer/PHPMailer, its wiki, Packagist, December 2026
