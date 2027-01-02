# AgentSendly

Email for apps. Design it on a canvas, send it with one API call as a campaign to many people, or in an automation, see what happened to it.

- **Design:** an email editor with blocks, brand kits, templates, versions, comments and live editing.
- **Send:** a REST API, SMTP and an MCP server for AI agents, with scheduling, attachments and idempotency keys.
- **Know:** deliveries, opens, clicks, bounces and spam reports, on screen and as signed webhooks.

## Run it on your computer

You need Node 22 and a [self-hosted Supabase](https://supabase.com/docs/guides/self-hosting/docker) (or a Supabase project). Add `mail` to the schemas its API serves (`PGRST_DB_SCHEMAS: public,storage,mail`).

1. Install the packages.

   ```bash
   npm install
   ```

2. Copy the settings file, then fill in the "Needed" part. Each line says what it's for.

   ```bash
   cp .env.example .env.local
   ```

3. Set up the database. Use your database's address.

   ```bash
   for f in supabase/migrations/*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -f "$f" || break; done
   ```

4. Start the app and open http://localhost:3000.

   ```bash
   npm run dev
   ```

5. Start the worker, which sends the emails and webhooks, in another terminal.

   ```bash
   node --env-file=.env.local worker/index.ts
   ```

SMTP and live editing are a third program, `relay/server.mjs`. The rest works without it.

## Hosting

One server with Docker and a Traefik that already gives other apps their HTTPS. Point `@`, `www`, `db` and `smtp` of the domain at it (A records), then, on the server:

```bash
curl -fsSL https://raw.githubusercontent.com/dev-perceptric/agentsendly/main/ops/setup.sh -o agentsendly-setup.sh
```

```bash
sudo bash agentsendly-setup.sh
```

It makes every secret itself and starts the app, the worker, the relay and their database in `/docker/agentsendly`. Run it again any time to add what you skipped. Another domain: `sudo DOMAIN=example.com bash agentsendly-setup.sh`.

- **Updates:** a push to `main` goes live by itself within about 10 minutes, once GitHub's checks pass. It counts as live when the site, the worker and the relay are all healthy. If they aren't, the one before comes back. New files in `supabase/migrations` run on their own, and `deploy.migrations` in the database lists them. The version before must still work on the changed database, so don't drop or rename what it uses. The log is `/docker/agentsendly/deploy.log`.
- **Payments:** `sudo bash /docker/agentsendly/src/ops/stripe.sh`. It asks for a Stripe secret key and makes the plans, webhook and billing page there. Use a test key first, then run it again with the live one. After changing a price in `src/lib/plans.ts`, run it with `update`: people who already pay keep their old price.
- **Other keys** (AI): add them to `/docker/agentsendly/app.env`, then run setup again.
- **Sign in with Google:** make an OAuth client (Web application) in Google Cloud with the redirect URI `https://db.<your domain>/auth/v1/callback`, then `sudo bash /docker/agentsendly/src/ops/google.sh`. It asks for the client ID and secret.
- **When something breaks:** setup asks for your email and saves it as `OPS_EMAIL` (failed jobs, updates and backups, Amazon pausing or filling up) and `ALERT_EMAIL` (server errors) in `/docker/agentsendly/app.env`. On a server set up before it asked, run setup again. Those emails need the server itself, so also point an uptime monitor outside it at `https://<your domain>/api/health`. It answers 503 when the site, the database or the worker is down, when a send has waited 5 minutes, or when Amazon stopped your email. With a `HEALTH_TOKEN` in `app.env` and `Authorization: Bearer <it>`, it says which.
- **Backups:** the database, every night and before each update, 7 days, in `/docker/agentsendly/backups`. For a copy that survives the server, with the uploaded files and the settings, run `sudo bash /docker/agentsendly/src/ops/offsite.sh`. It needs a bucket at any S3 storage and a key for that bucket. It encrypts everything here first, sends it every night and deletes it after 7 days. Keep its password, and a copy of `/docker/agentsendly/.env`, in a password manager: without its `TOKEN_KEY` and `SECRETS_KEY`, saved webhook secrets can't be read and old unsubscribe links stop working.
- **Putting one back:** `sudo bash /docker/agentsendly/src/ops/restore.sh` lists them, and with a name, or `offsite`, it restores. Nothing that may have gone out since is sent again, and campaigns and automations wait, paused. On a new server: make `/docker/agentsendly`, put your `.env` and `app.env` in it, run setup, then `restore.sh offsite`.
- **Busier servers:** the worker has 4 loops for sends, 6 for webhooks and 2 for campaigns. Change them with `SEND_LOOPS`, `WEBHOOK_LOOPS` and `CAMPAIGN_LOOPS` in `app.env`. Each takes a database connection.

### Sending

Amazon SES sends everything. Use an AWS region where nothing else sends, because domains, limits and Amazon's approval belong to a region: two products in one region would share a list of domains. An account that already has another product is fine. These steps use `us-east-1`.

1. In IAM, make a user with no console access and this policy, then an access key for it.

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       { "Effect": "Allow", "Action": "ses:*", "Resource": "*", "Condition": { "StringEquals": { "aws:RequestedRegion": "us-east-1" } } },
       { "Effect": "Allow", "Action": ["sns:CreateTopic", "sns:SetTopicAttributes", "sns:Subscribe", "sns:ListSubscriptionsByTopic", "sns:SetSubscriptionAttributes"], "Resource": "arn:aws:sns:us-east-1:*:agentsendly-*" },
       { "Effect": "Allow", "Action": ["sqs:CreateQueue", "sqs:SetQueueAttributes", "sqs:ReceiveMessage", "sqs:DeleteMessage"], "Resource": "arn:aws:sqs:us-east-1:*:agentsendly-*" },
       { "Effect": "Allow", "Action": ["s3:CreateBucket", "s3:PutBucketPolicy", "s3:PutBucketPublicAccessBlock", "s3:PutLifecycleConfiguration", "s3:GetObject", "s3:DeleteObject"], "Resource": ["arn:aws:s3:::agentsendly-*", "arn:aws:s3:::agentsendly-*/*"] }
     ]
   }
   ```

2. On the server, run this. It asks for the key, sets up SES, lists the DNS records to add, waits for them and turns emails on.

   ```bash
   sudo bash /docker/agentsendly/src/ops/emails.sh
   ```

   The SQS line keeps what Amazon reports while the app is down, and the worker reads it later. A key made before it was here works without it: add the line, and `sns:SetSubscriptionAttributes`, then run this again.

3. Ask Amazon for production access in that region (Amazon SES, Account dashboard), even if the account has it in another one. Until they agree, SES only sends to addresses you've verified there.

### SMTP

Traefik takes port 465 and ends its TLS there, so it needs an entry point for it. Add this to Traefik's command and publish the port, then restart Traefik:

```yaml
command:
  - --entrypoints.smtps.address=:465
ports:
  - "465:465"
```

Another name than `smtps`: set `TRAEFIK_SMTP` in `/docker/agentsendly/.env` and run setup again. Without the entry point everything but SMTP works.

## Supabase Auth settings

`ops/docker-compose.yml` already has these.

- **Sign-in emails:** the send email hook at `APP_URL/api/email/signin`, with its secret in `SEND_EMAIL_HOOK_SECRET`. Without SES, point the mail templates at `APP_URL/email-templates/<name>.html` (`confirmation`, `magic-link`, `recovery`, `invite`, `email-change`, `reauthentication`) and use a mailbox.
- **Limits on guessing:** the password hook `pg-functions://postgres/public/hook_password_verification_attempt` and the two-factor hook `pg-functions://postgres/public/hook_mfa_verification_attempt`.
- **Redirects:** allow `APP_URL/**`.

## Checks

```bash
npm run lint && npm run typecheck && npm test && npm run test:db && npm run build
```

GitHub runs these on every pull request and every push to `main`. The database tests need a Postgres you can reach as its superuser: `DATABASE_URL=postgres://postgres@localhost/postgres`.

## Where things are

| Folder | What's in it |
|---|---|
| `src/app` | Pages, API routes |
| `src/components` | The shell, sign-in, settings, billing. `home` is the homepage |
| `src/lib` | Accounts, teams, billing, the MCP server |
| `src/mail` | Email: the editor, the API's rules, sending |
| `worker` | Sends emails, checks domains, delivers webhooks |
| `relay` | SMTP and live editing |
| `supabase/migrations` | The database |
| `ops` | Hosting: setup, updates, backups, Amazon SES |
| `claude-plugin` | The plugin for Claude |
