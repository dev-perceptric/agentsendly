import { notFound } from "next/navigation";
import { featureBy } from "@/content/features";
import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "An AgentSendly feature";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const f = featureBy((await params).slug);
  if (!f) notFound();
  return shareImage(f.title, f.name);
}
