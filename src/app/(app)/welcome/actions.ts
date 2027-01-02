"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCtx } from "@/lib/session";
import { SKIP_SECONDS, skipCookie } from "@/lib/welcomeRules";

/** "Skip setup": Emails opens first from now on, in this browser. */
export async function skipWelcome() {
  const ctx = await getCtx();
  (await cookies()).set(skipCookie(ctx.workspaceId), "1", { path: "/", maxAge: SKIP_SECONDS, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  redirect("/emails");
}
