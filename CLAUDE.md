# AgentSendly

Email for apps: design it on a canvas, send it with one API call as a campaign to many people, or in an automation, see what happened to it. Next.js and Supabase, with Amazon SES for the sending. Audience holds the people a workspace may email: contacts, lists and segments.

## Look
- Warm paper, near-black ink, hairlines and one blue (`signal`), all from the tokens in `globals.css`. Blue marks the one thing that's on, live or chosen. Red, amber and green only tell a state.
- Commissioner (`font-title`) for titles and big numbers, Hanken Grotesk 14px for everything you read or press, IBM Plex Mono for counts, times, keys and state words.
- Screens are flat and split by hairlines, with a small plus (`.plus`) where two cross. Only cards, menus and dialogs have a shadow. Buttons are pills; the one primary action is ink and turns blue on hover. State marks are squares.
- Texture is made of pixels: the 4px dither (`.px-fill`, `Dither.tsx`), fields of plus marks (`PixelField`), meters of 6px blocks (`Meter`), a dashed blue marker for what's selected (`.dash-l`, `.dash-b`).
- Drawings are the blocky line figures in `hairlineFigures.ts`, from our copy of Hairline in `src/vendor/hairline`. One for each empty screen, never as decoration on a busy one.
- Things move in steps, about 16 a second (`src/lib/pixels.ts`), stop when off screen and rest with reduced motion. Nothing you do all day waits for an animation.
- The homepage is `src/app/page.tsx` with `src/components/home`. Its CSS is scoped under `.home`. Prices come from `plans.ts`, and it only says what the app does today.
- A new top-level page goes in `OPEN` or `PRIVATE` in `src/proxy.ts`, or signed-out visitors get a 404 for it (`tests/welcome.test.ts` checks). `/pricing` and the homepage share `src/content/pricing.ts`. Each public page's share picture is its `opengraph-image.tsx`, drawn by `src/lib/shareImage.tsx`.
- New owners land on `/welcome` until they're live or skip it. What counts as done is in `src/lib/welcomeRules.ts`.
- Each feature has a page at `/features/<slug>`. The words, limits and menu lines are in `src/content/features`, the demos in `src/components/features`. A new feature gets its page when it works, and a changed limit is changed there too (`tests/features.test.ts` checks the ones it can).
- In a CSS file, don't give a rule both values and nested rules: the build has dropped the values.
- Use the shared parts in `src/components/ui.tsx`, `Overlay.tsx`, `Select.tsx` and `Dialogs.tsx`. No `<select>`, `window.prompt`, `window.confirm` or `window.alert`.
- A screen has one primary action; its variants sit in the arrow beside it (`SplitButton`). A row shows at most one button, and the rest go in its "..." menu.
- An icon with no word beside it always has a tooltip and a label (`IconButton`).

## Words
- People read "email" for a design and "send" for one email that went out. The database says `mail.emails` and `mail.email_messages`.
- Working screens have labels, buttons and real errors only. Explain once, on a tool's first screen (`ToolIntro`).
- Plain, short and professional. No hype, jokes, idioms or chatty asides. A page's title says what the product is or does.

## Where the code came from
- The shell, sign-in, billing, teams and homepage are Xcalibruh's. Everything about email (`src/mail`, `worker`, `relay`, the `mail` schema) is Claritia's. The two products are ours, and nothing here runs on either of them.
- `src/mail` keeps its own shared parts (`src/mail/components/app/ui.tsx`), drawn to look like the ones above. Use the ones the folder you're in uses.

## Sending
- `POST /api/v1/emails/send` checks the call (`src/mail/lib/emails/transactional.ts`) and queues it in one database call, `mail.transactional_send_v2`. The worker (`worker/jobs`) sends it and delivers webhooks.
- An email must never go out twice. SES has no idempotency key, so a send that may have gone is never tried again (`src/mail/lib/email/ses.ts`). A change there adds a case to `tests/ses.test.ts`.
- API keys are made, replaced and changed only through `mail.create_api_key_v3`, `mail.replace_api_key` and `mail.api_key_ips` (`014_api_keys.sql`), which write the audit log. `requireKey` (`src/mail/lib/apiAuth.ts`) checks a key's addresses. The docs' "Keep your key safe" promises what these do, so change them together.
- Caps, blocked addresses, the test sender and the domain check are in the database, so every way in gets them. A plan's numbers are in `src/lib/plans.ts` and in `mail.tx_month_cap`; a test keeps them the same.
- The worker has its own loops for sends, webhooks and campaigns (`worker/index.ts`), and workspaces take turns (`mail.jobs_waiting`). A new job kind goes in the group it can't hold up.
- `send_settings.per_day` and `per_second` follow the plan (`mail.plan_day_cap`, `mail.plan_per_second`), and a number set by hand stays.
- A body or an answer from outside is read through `src/mail/lib/readLimited.ts`, never with a plain `text()` or `arrayBuffer()`.
- `worker` and `relay` run as they are with Node: import with the `.ts` ending, no `@/`, and no enums.

## Audience
- One address is one contact in a workspace. Whether they're subscribed is read from `mail.suppressions` alone, never stored on the contact, and no import ever unblocks an address.
- A segment's rule becomes SQL in `mail.segment_sql`, from a fixed list of kinds, with every value quoted. A new kind goes there, in `src/mail/lib/contacts/rules.ts` and in `tests/pg/audience.pg.ts`.
- Someone who unsubscribed comes back only through the link in an email we sent them (`mail.email_resubscribe`, `src/app/u/[token]`), by pressing a button, never on a GET. `suppressions.left_at` keeps an unsubscribe when a bounce or a complaint lands on top of it. Members, imports and the API can't clear either.
- A topic (`mail.topics`) is what a campaign (`audience.topic`) or an automation (`draft.topic`) is about. `mail.topic_optouts` holds who turned one off. `mail.topic_blocked` is asked right before an email goes, and a full unsubscribe wins over every topic.
- Bought and collected lists are refused, by the screen and by `mail.contacts_import`.

## Campaigns
- A campaign is a `mail.emails` row of kind `broadcast` plus its `mail.campaigns` row (`005_campaigns.sql`). Its page is `src/components/campaigns`, and its checklist is `src/mail/lib/campaigns/ready.ts`. The database checks the same again in `mail.campaign_check`.
- Nobody gets a campaign twice: one row per address, unique in the workspace. Each person counts as one email in the plan, and one who is skipped is given back.
- Campaigns need a paid plan, a verified domain and a postal address, and every one has an unsubscribe link. They have a day limit of their own and go after transactional email, so a receipt never waits for them.
- An A/B test (`010_goals.sql`) has a second `mail.emails` row, `campaigns.b_email_id`, that isn't a campaign. Anything that looks up a campaign's messages looks for both IDs. Both versions use the campaign's own key for a person, so nobody gets both.
- In a test, everyone is queued at the start and held with `send_after = 'infinity'`. `mail.campaigns_step` lets the test out, picks the winner, and moves the rest to it. While it only waits it answers false, or the worker would spin.
- Too many bounces or complaints hold a workspace's campaigns only. Its transactional email keeps going.

## Automations
- An automation is a trigger and steps (`006_automations.sql`). The database runs it: `mail.automations_step` moves people on, and `mail.automation_claim` hands their emails to the worker's `campaign_send` job, before any campaign's.
- `mail.automation_advance` is where a step happens. Its change, its log line and its message are one transaction, and a message's key is the run and the step. Keep it that way: it's what stops a second copy.
- A `raise exception` in there pauses the automation with those words and tells the owners. Anything else is tried again five times for that one person.
- Publishing freezes a version and a copy of each email. People inside finish the version they started. An email that didn't change keeps its copy, and its results.
- Its emails are `mail.emails` rows of kind `journey`, and they follow the campaign rules: paid plan, address, unsubscribe link, day limit, pause.
- What an app sends us has a screen: API requests in Logs (`/logs/requests`) and events in Automations (`/automations/events`), from `015_log_screens.sql`.
- A new kind of step goes in `mail.automation_flow`, `automation_check` and `automation_advance`, in `src/mail/lib/automations` (`steps.ts`, `ready.ts`), in `Flow.tsx` and `StepPanel.tsx`, and in `tests/pg/automations.pg.ts`.

## Goals
- A goal is an app event on a campaign (`campaigns.goal`) or in an automation's draft (`goal`). Its shape is in `src/mail/lib/campaigns/goal.ts` and `mail.goal_clean`.
- `mail.goal_event` runs after each row of `mail.app_events` and writes `mail.goal_hits`: once for a person in a campaign, once for each time through an automation. It never stops the event.

## Inbox
- An answer to an email of ours comes to `r-<message>@<REPLY_DOMAIN>`, through SES and SNS, to `src/app/api/email/replies/route.ts`. SNS carries emails up to about 150 KB. With S3 set up (`worker/setupSes.ts`) the email waits in a bucket and any size works. Keep both ways working.
- `mail.inbox_take` (`007_inbox.sql`) decides who hears about it: webhooks for an API send, the Inbox when it's on. It takes the same message once.
- A new answer queues the `inbox_note` job, which emails whoever looks after it, or the members who want them (`mail.inbox_notify`). `mail.inbox_note_take` takes each answer once and leaves out automatic notes and our own addresses, so it can't loop.
- One conversation per email of ours, one row per message, answer or note. Our answers are transactional sends of the hidden "Inbox answer" email, with the key `inbox:<draft>`, so pressing Send twice sends once.
- What people send us is not to be trusted. Show it as text. The original goes through `src/mail/lib/inbox/original.ts` only, which fetches nothing. Files are always downloads, from a private bucket.

## API and MCP
- The REST API is described once, in `src/mail/lib/api/spec.ts`. The MCP tools, the OpenAPI file and the guide at `/docs` are made from it. A new action is a new route there, then a line in `src/lib/api/mcpTools.ts`.
- SMTP (`relay/smtp.mjs`) turns each message into the same API call.
- A key or a connected app holds scopes (`src/mail/lib/apiScopes.ts`), checked by the route and again by the database. A new kind of action gets a scope of its own, so older keys and apps don't gain it. A test key checks a change and doesn't make it.
- Anything the server fetches for people (webhook URLs, pictures, websites) goes through `src/mail/lib/safeFetch.ts` or `src/lib/safefetch.ts`. Never call a person's URL with plain `fetch`.

## Database
- `001_init.sql` is accounts, teams and billing (`public`). `002_mail.sql` is email (`mail`). Changes go in new numbered files. Never edit one that has run on a real server.
- The server lists what ran in `deploy.migrations` (`ops/lib.sh`). The version before must work on the changed database, because a deploy can go back.
- Every table has row level security on. A new table with a `workspace_id` is added to `exportRules.ts`; a test checks.

## Running it
- `/api/health` is for an outside monitor: the site, the worker, the oldest waiting send and Amazon. `?for=web` is the site alone, which Docker asks. A deploy waits for the web, worker and relay containers.
- What breaks goes through `mail.ops_fail` to `OPS_EMAIL` (`worker/jobs/opsAlerts.ts`). A new kind gets its words there.
- The live server updates itself from `main` with the new version's `ops/lib.sh`, so a change in `ops` must work with nobody there.

## Before you push
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:db` and `npm run build`. GitHub runs the same.
- The repository is public: no keys, server addresses or customer data.
