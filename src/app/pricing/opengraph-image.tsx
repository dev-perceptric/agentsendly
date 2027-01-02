import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "AgentSendly’s pricing";

export default function Image() {
  return shareImage("Pay for the emails you send.", "Pricing");
}
