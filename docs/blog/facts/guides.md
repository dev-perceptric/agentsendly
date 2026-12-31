# Checked facts, read from official pages on 31 December 2026

**Gmail** (https://support.google.com/a/answer/81126)
- Everyone: SPF or DKIM, valid forward and reverse DNS, TLS, spam rate in Postmaster Tools under 0.3%.
- More than 5,000 messages a day to personal Gmail: SPF and DKIM, a DMARC record (p=none is allowed), From domain aligned with SPF or DKIM, one-click unsubscribe plus a visible link for marketing and subscribed mail.
- Aim for a spam rate under 0.10% and avoid ever reaching 0.30%. DKIM keys at least 1024 bits, 2048 recommended.
- Avoid sudden spikes. Start with your most engaged people and increase slowly. Gmail's page gives no deadline for unsubscribes; don't state one for Gmail.

**Yahoo** (https://senders.yahooinc.com/best-practices/)
- Everyone: SPF or DKIM, spam rate under 0.3%. Bulk senders: SPF, DKIM and DMARC (at least p=none). List-Unsubscribe with one-click POST highly recommended. Honor unsubscribes within 2 days.

**Outlook.com**: large senders are asked for SPF, DKIM and DMARC as well. Say it in general terms, with no numbers or link.

**One-click unsubscribe, RFC 8058** (https://www.rfc-editor.org/rfc/rfc8058)
- `List-Unsubscribe: <https://...>` with one HTTPS address, and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. The mailbox provider sends an HTTPS POST with the body `List-Unsubscribe=One-Click`, with no cookies or sign-in. Don't answer with a redirect. The DKIM signature must cover both headers.

**BIMI** (https://knowledge.workspace.google.com/admin/security/set-up-bimi and https://bimigroup.org/implementation-guide/)
- DMARC must be p=quarantine or p=reject with pct=100, and the subdomain policy too. p=none doesn't work.
- Record: `default._bimi.example.com TXT "v=BIMI1; l=https://.../logo.svg; a=https://.../certificate.pem"`.
- Gmail needs a certificate: a VMC (Verified Mark Certificate, for a registered trademark) or a CMC (Common Mark Certificate). Gmail shows a checkmark beside senders with a VMC. A logo with no certificate isn't shown in Gmail.
- Logo: SVG Tiny PS (`version="1.2" baseProfile="tiny-ps"`), square, centered, solid background, 32 KB or less, width and height in pixels of at least 96, no scripts, animation or outside links. DNS changes can take up to 48 hours. Certificate prices change, so give none.

**SPF** (https://www.rfc-editor.org/rfc/rfc7208): one SPF record per domain name, at most 10 DNS lookups; more gives a permanent error.
**DMARC** (https://knowledge.workspace.google.com/admin/security/set-up-dmarc): TXT at `_dmarc`. Start with `v=DMARC1; p=none; rua=mailto:dmarc@example.com`. Give SPF and DKIM 48 hours first. Alignment is relaxed by default.

**Bounces** (https://www.rfc-editor.org/rfc/rfc3463): 4.x.x temporary, 5.x.x permanent. 5.1.1 bad mailbox, 4.2.2 mailbox full, 5.7.1 refused.

**Supabase** (https://supabase.com/docs/guides/auth/auth-smtp): the built-in email service isn't meant for production, only sends to addresses in your team, and allows 2 emails an hour. With custom SMTP turned on in the dashboard the limit starts at 30 an hour and can be raised in the rate limit settings. Fields: sender address, sender name, host, port, user, password.

**Password reset** (https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html): the same message whether or not the account exists, in the same time. Tokens single use, with an expiry (OWASP names no number), stored safely. Limit requests per account. Tell the person by email afterwards, and don't sign them in automatically. Never send a password.
**Codes** (https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html): short life, single use, strict limit on attempts.
**NIST SP 800-63B** (https://pages.nist.gov/800-63-4/sp800-63b/authenticators/): email must not be used as an out-of-band second factor under its rules; codes that confirm an email address are a different thing and are fine. Its out-of-band codes have at least six digits, last 10 minutes at most and work once.

**Idempotency**: the header is still an IETF draft, https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/ (same key with a different body: 422; still running: 409). Stripe (https://docs.stripe.com/api/idempotent_requests) keeps keys at least 24 hours, compares the parameters and errors if they differ, up to 255 characters.

**US law, CAN-SPAM** (https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business): a valid postal address, a working opt-out for at least 30 days after sending, honored within 10 business days. Other countries differ (GDPR and UK rules ask for consent in most cases). Add a plain line that this isn't legal advice.
**Reviews** (https://support.google.com/contributionpolicy/answer/7400114): Google doesn't allow incentives in exchange for reviews, or asking only happy customers. Asking everyone for an honest review is fine.

**Python** (https://docs.python.org/3/library/smtplib.html and https://docs.python.org/3/library/email.examples.html): `EmailMessage`, `set_content`, `add_alternative(html, subtype="html")`, `add_attachment`. `smtplib.SMTP(host, 587)` then `starttls(context=...)`, or `smtplib.SMTP_SSL(host, 465, context=...)`.
**SMTP ports** (https://www.rfc-editor.org/rfc/rfc8314): 465 starts encrypted and is preferred, 587 upgrades with STARTTLS. Port 25 is for server to server and is often closed by hosts.

**Images** (https://www.caniemail.com/): Outlook for Windows (older versions) shows only the first frame of a GIF, so put the message in that frame. WebP support is wide, but JPG and PNG are the safe choice. Gmail cuts off long messages at around 102 KB of HTML (widely reported, so say "around").
**Opens**: Apple Mail Privacy Protection loads pictures in the background whether or not someone reads the email, so opens are only a rough guide. Clicks and replies say more.
**Carts** (https://baymard.com/lists/cart-abandonment-rate): 70.22% average, from 50 studies.

There are no checked figures for open rates, best send times, automation revenue or the like. Don't quote any: teach the reader to measure their own.
