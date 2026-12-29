import { logged } from "@/mail/lib/api/log";
import { openApi } from "@/mail/lib/api/spec";
import { appBase } from "@/mail/lib/site";

// Every /api/v1 route as OpenAPI 3.1, made from src/mail/lib/api/spec.ts. Open to anyone: it holds no data.
async function get() {
  return Response.json(openApi(appBase()), { headers: { "cache-control": "public, max-age=300" } });
}

export const GET = logged("/api/v1/openapi.json", get);
