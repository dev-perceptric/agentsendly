"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getCtx, WORKSPACE_COOKIE } from "@/lib/session";

const YEAR = 60 * 60 * 24 * 365;

/** Open another workspace this person belongs to. */
export async function switchWorkspace(id: string): Promise<{ error?: string }> {
  const ctx = await getCtx();
  if (!ctx.workspaces.some((w) => w.id === id)) return { error: "Workspace not found" };
  (await cookies()).set(WORKSPACE_COOKIE, id, { path: "/", maxAge: YEAR, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  revalidatePath("/", "layout");
  return {};
}
