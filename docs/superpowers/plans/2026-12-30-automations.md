# Automations: plan

Design: `docs/superpowers/specs/2026-12-30-automations-design.md`.

1. `006_automations.sql`: tables, publish, the step engine, triggers, the claim, the reads. Every step is one database
   transaction, so a restart can't repeat one. Tests in `tests/pg/automations.pg.ts`.
2. Worker: `campaign_send` steps and claims automations before campaigns. `automation_held` note to owners.
3. `POST /api/v1/events` (spec, route, MCP tool, docs) and `/api/automations` (builds the emails, publishes).
4. `src/mail/lib/automations`: types and tree edits, what's left to do, words, recipes. Unit tests.
5. Screens: list, recipes, flow with its side panel, people, design. Sidebar.
6. Feature page, FAQ and blog lines that say there are none, export, CLAUDE.md.
7. Lint, types, unit, database, build, pictures. Push the branch. Ask before it goes live: it adds tables.
