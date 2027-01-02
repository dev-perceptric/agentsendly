import { SHARE_SIZE, shareImage } from "@/lib/shareImage";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "AgentSendly’s API guide";

export default function Image() {
  return shareImage("Send email with one API call.", "API guide");
}
