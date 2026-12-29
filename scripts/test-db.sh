#!/usr/bin/env bash
# Database tests: builds a throwaway database from the migrations, then sends, blocks, retries and cancels on it with
# the real worker code and a fake mail service. Needs a local Postgres you can reach as a superuser.
#   DATABASE_URL=postgres://postgres@localhost/postgres npm run test:db
# PG_TESTS picks the tests/pg files to run (all by default).
set -euo pipefail
cd "$(dirname "$0")/.."
ADMIN="${DATABASE_URL:-postgres://postgres@localhost/postgres}"
DB="agentsendly_test_$$"
psql "$ADMIN" -qX -v ON_ERROR_STOP=1 -c "create database $DB" >/dev/null
trap 'psql "$ADMIN" -qX -c "drop database if exists $DB with (force)" >/dev/null' EXIT
# The same database with another name, whatever comes before and after it in the address.
URL="$(node -p 'const u = new URL(process.argv[1].replace("//postgres@/", "//postgres@localhost/")); u.pathname = "/" + process.argv[2]; u.href' "$ADMIN" "$DB")"
npx tsx scripts/test-schema.ts | psql "$URL" -qX -v ON_ERROR_STOP=1 >/dev/null
psql "$URL" -qX -c "alter database $DB set search_path = mail, public, extensions"
# shellcheck disable=SC2086
PG_URL="$URL" npx tsx --conditions=react-server --test --test-concurrency=1 ${PG_TESTS:-tests/pg/*.pg.ts}
