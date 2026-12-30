**Status: still marked as beta in Cloudflare’s docs (updated May 2026).**

A free DMARC report viewer inside the Cloudflare dashboard. For anyone whose domain already uses Cloudflare DNS. Cloudflare, Inc., US.

## Plans
- Included on every Cloudflare plan at no extra cost, as long as the domain uses Cloudflare DNS.
- No email volume limit is stated.

## Features and where they start
All included on every plan:
- Reading DMARC reports for you
- Adding a DMARC record, or adding Cloudflare’s address to the one you have
- Graph of email volume, for up to 30 days
- Pass and fail results for DMARC, SPF and DKIM
- Top 10 sending sources
- A list of every source, with details for each
- Reports by date
- Creating SPF, DKIM and DMARC records on one page
- A page on the SPF DNS lookup limit

## Connects with
- Cloudflare DNS, which is required
- Cloudflare lists general MCP servers in its docs; nothing found ties one to DMARC reports

## Good at
- Free, with nothing extra to buy
- Switched on in a few clicks if you’re on Cloudflare
- It can edit the DNS record for you
- Shows every source, where Postmark’s free tool stops at 10

## Weak spots
- Works only with Cloudflare DNS
- Only for main domains, not for subdomain setups
- The graph goes back 30 days at most
- It can’t change SPF records when a CNAME in your zone points to an outside domain
- Still in beta
- The first report can take up to 24 hours

## Not found
- Email digests, alerts, team reports or exports
- Failure (forensic) reports
- Guidance for moving to a stricter policy step by step

Source: https://developers.cloudflare.com/dmarc-management/, https://developers.cloudflare.com/dmarc-management/enable/, https://developers.cloudflare.com/dmarc-management/statistics/, https://developers.cloudflare.com/dmarc-management/security-records/, December 2026
