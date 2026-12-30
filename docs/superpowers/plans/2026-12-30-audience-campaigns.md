# Audience and Campaigns Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep contacts, lists and segments in AgentSendly, and send one email to many of them safely.

**Architecture:** A campaign is a `mail.emails` row of kind `broadcast` plus a `mail.campaigns` row, so the canvas, versions, comments, events, opens, clicks and unsubscribes work as they do for other emails. Its messages are `email_messages` with `tx = false`, claimed by a function and job of their own, so transactional sending isn't touched. Every rule lives in the database.

**Tech Stack:** Postgres functions (Supabase), Next.js, the Node worker, Amazon SES.

**Spec:** `docs/superpowers/specs/2026-12-30-audience-campaigns-design.md`

## Global Constraints
- CLAUDE.md, whole. New migrations only: `004_audience.sql`, `005_campaigns.sql`.
- A campaign never sends twice to one person: `dedupe = 'camp:' || email id || ':' || address`, unique per workspace.
- Skipped always, at Send and again as each email goes: every address in `suppressions`, whatever the reason.
- Sending needs a paid plan. Tests go to teammates only and work on Free.
- Each recipient counts in `tx_month` when Send is pressed; one skipped, failed or canceled is given back.
- Campaigns have a day limit of their own (the same ramp), so they never use up a workspace's transactional day.
- Bought lists are refused by the database as well as the screen.

## Review Focus
1. Send pressed twice, or two people at once: one set of messages, counted once.
2. Someone unsubscribes after a campaign is scheduled: they're skipped, and the plan gets the email back.
3. The month hasn't room for everyone: refused whole, nothing queued and nothing counted.
4. A CSV from another tool holds people who unsubscribed there: they're blocked from campaigns here.
5. A list or segment a campaign names is deleted: Send is refused, never sent to everyone.

### Task 1: Audience in the database
**Files:** create `supabase/migrations/004_audience.sql`, `tests/pg/audience.pg.ts`; modify `src/lib/exportRules.ts`.
**Produces:** tables `contacts`, `lists`, `list_members`, `segments`; `contacts_in(ws, audience) → setof contacts`; `audience_overview(ws)`, `contacts_page(ws, list, segment, q, before, before_id, limit)`, `contact_save(ws, id, values)`, `contacts_delete(ws, ids)`, `contacts_import(ws, source, list, rows)`, `contact_activity(ws, id)`, `list_save`, `list_delete`, `list_members_set(ws, list, ids, add)`, `segment_save`, `segment_delete`, `segment_count(ws, rule)`.
- [ ] Tests: another workspace sees and changes nothing; one address is one contact however it's typed; an import adds, updates without blanking, and says how many of each; a bought list is refused; an unsubscribed row is blocked; segment rules (all, any, each kind) pick the right people; a rule with an unknown kind or another workspace's list is refused; SQL in a value is only text.
- [ ] Migration until they pass. Commit.

### Task 2: Contacts in the API and MCP
**Files:** create `src/app/api/v1/contacts/route.ts`, `src/app/api/v1/lists/route.ts`; modify `spec.ts`, `apiScopes.ts`, `accessLevels.ts`, `mcpTools.ts`, `src/app/docs/page.tsx`, and `api_scopes()` in 004.
**Produces:** `GET/POST/DELETE /api/v1/contacts`, `GET /api/v1/lists`; scopes `contacts:read`, `contacts:write`.
- [ ] `tests/apiV4.test.ts` and `tests/mcpTools.test.ts` cover the new routes. Commit.

### Task 3: Audience screens
**Files:** create `src/mail/lib/contacts/{csv,columns,rules}.ts` with tests, `src/components/audience/*`, `src/app/(app)/audience/**`; modify `Sidebar.tsx`, `MailViews.tsx`, `mailRoutes.ts`.
- [ ] Table of Everyone, lists and segments; one audience's people; a person's panel; import; segment editor. Checked in a browser. Commit.

### Task 4: Campaigns in the database and worker
**Files:** create `supabase/migrations/005_campaigns.sql`, `tests/pg/campaigns.pg.ts`; modify `worker/index.ts`, `worker/jobs/email.ts`, `render.ts`.
**Produces:** `campaign_new`, `campaign_save`, `campaign_delete`, `campaign_overview`, `campaign_get`, `campaign_preview`, `campaign_send`, `campaign_test`, `campaign_pause`, `campaign_cancel`, `campaign_claim`, `campaign_people`, `campaigns_resume`, `sender_address_save`; job kind `campaign_send`.
- [ ] Tests: every line of Global Constraints and Review Focus 1, 2, 3 and 5; pause, resume and cancel; a paused workspace still sends receipts; the real worker sends each once with the unsubscribe headers and the address.
- [ ] Migration and worker until they pass. Commit.

### Task 5: Campaign screens
**Files:** create `src/components/campaigns/*`, `src/mail/lib/campaigns/ready.ts` with tests, `src/app/(app)/campaigns/**`, `src/app/api/campaigns/route.ts`; modify the canvas to open a campaign's design.
- [ ] Table, a campaign's page with its checklist, its design, results. Checked in a browser. Commit.

### Task 6: Words
**Files:** `src/app/terms/page.tsx`, `src/app/page.tsx`, `CLAUDE.md`, `README.md`.
- [ ] They say what the app now does and what stays banned (bought lists, cold email). All checks, a fresh review, then live.
