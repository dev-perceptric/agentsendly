import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "AgentSendly’s features";

export default function Image() {
  return shareImage("Everything you need to send good email.", "Features");
}
