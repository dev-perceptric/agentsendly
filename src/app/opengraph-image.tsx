import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "AgentSendly: email for apps and AI agents";

export default function Image() {
  return shareImage("Email for apps and AI agents.", "agentsendly.com");
}
