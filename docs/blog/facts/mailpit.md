A small program that catches the emails your app sends while you build it, and shows them in a web page. For developers. Open source (MIT licence), written by Ralph Slooten. Mailtrap is a supporter.

## Plans
- Free. There’s no paid version, no account and no monthly limit.
- You run it yourself, as one program or as a Docker image.
- By default it keeps the latest 500 emails and deletes older ones.

## Features and where they start
Everything is in the free program:
- Catching email over SMTP, with optional encryption and login
- Web page with search, HTML view, source, headers and attachments
- Live updates and browser notifications
- HTML and CSS check against common email apps
- Link and image check
- Spam score, using your own SpamAssassin or Rspamd server
- Screenshots of an email
- Phone and tablet preview sizes
- Tags, by hand or automatic
- Passing an email on to a real address through another SMTP server
- “Chaos” mode, which returns SMTP errors on purpose so you can test failures
- Checking the unsubscribe header

## Connects with
- SMTP on port 1025, web page on port 8025, optional POP3
- REST API for automated tests, including sending by HTTP
- Webhook when an email arrives
- Installs with Homebrew, on Arch Linux, FreeBSD, Windows, Linux, Mac and Docker

## Good at
- Free with nothing held back
- Emails stay on your own computer
- Quick to install, with nothing else needed
- Handles 100 to 200 emails a second, by its own figures
- The API suits automated tests

## Weak spots
- You host and update it yourself
- Spam scores need a second server that you run
- It checks HTML against known rules; it doesn’t show real screenshots from Gmail or Outlook
- No built-in team accounts or hosted version found
- It can’t tell you if real emails reach the inbox

## Not found
- Paid support, user roles

Source: https://mailpit.axllent.org, https://mailpit.axllent.org/docs/, https://mailpit.axllent.org/docs/install/, https://mailpit.axllent.org/docs/api-v1/, https://github.com/axllent/mailpit, December 2026
