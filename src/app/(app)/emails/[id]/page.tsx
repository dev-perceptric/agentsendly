import type { Metadata } from "next";
import { EditorView } from "@/components/MailViews";

export const metadata: Metadata = { title: "Email" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditorView id={id} />;
}
