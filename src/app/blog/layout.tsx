import type { Metadata } from "next";

// The blog's pages are made at build time, when APP_URL isn't known, so their canonical links and sharing pictures
// name the public site here.
export const metadata: Metadata = { metadataBase: new URL("https://agentsendly.com") };

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
