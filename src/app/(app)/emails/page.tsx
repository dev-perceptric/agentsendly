import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EmailsView } from "@/components/MailViews";
import { getCtx } from "@/lib/session";
import { welcomeFirst } from "@/lib/welcome";

export const metadata: Metadata = { title: "Emails" };

// Everyone lands here after signing in. Someone setting up a new workspace sees the first steps before it.
export default async function Page() {
  if (await welcomeFirst(await getCtx())) redirect("/welcome");
  return <EmailsView />;
}
