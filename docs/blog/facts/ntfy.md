ntfy (say “notify”) sends push notifications to your phone or computer from any script, with one web request. It suits developers and home server owners. It’s open source, run by ntfy LLC and Philipp Heckel.

## Plans
- Free: no sign-up needed for push, 5 emails a day.
- Supporter: $6 a month, or $5 billed yearly. 2,500 messages, 50 emails and 3 phone calls a day, 3 reserved topics, 25 MB attachments.
- Pro: $12 a month, or $10 billed yearly. 20,000 messages, 250 emails and 20 calls a day, 10 topics, 250 MB attachments, email support.
- Business: $25 a month, or $20 billed yearly. 50,000 messages, 500 emails and 50 calls a day, 50 topics, 1 GB attachments, email and chat support.
- Self-hosted: free.

## Features and where they start
- Push to Android, iOS and web: Free
- Email copy of a message: Free, 5 a day, to a verified address
- Publishing by sending an email: Free
- Scheduled messages, 10 seconds to 3 days ahead: Free
- Up to 3 action buttons: Free
- Attachments: Free, up to 15 MB, kept 3 hours
- Reserved topics: Supporter
- Phone calls: Supporter
- Own SMTP server for outgoing email: self-hosted

## Connects with
Plain HTTP requests, a command line tool and email. An email to ntfy-topic@ntfy.sh becomes a push message. Self-hosted servers can send through your SMTP server and receive email on your domain.

## Good at
- One line of code sends an alert
- Free to self-host, with your own SMTP
- Email works both in and out

## Weak spots
- Free plan stops at 5 emails a day
- One email address per message
- Emails show the sender’s IP address
- Without a reserved topic, the topic name acts as the password
- Made for alerts, not customer email

## Not found
Daily message limit on Free, custom sender on the hosted service, email templates.

Source: https://ntfy.sh, https://docs.ntfy.sh/publish/, https://docs.ntfy.sh/config/, December 2026
