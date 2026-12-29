// Prints the test database's schema: what Supabase brings, then every migration (tests/db.ts). Roles belong to the whole
// server, so one that's already there is kept.
import { SCHEMA } from "../tests/db";

process.stdout.write(SCHEMA.replace(/create role (\w+)([^;]*);/g, (_a, role: string, rest: string) => `do $$ begin create role ${role}${rest}; exception when duplicate_object then null; end $$;`));
