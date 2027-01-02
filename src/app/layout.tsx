import type { Metadata, Viewport } from "next";
import { Commissioner, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { CookieConsent } from "@/components/CookieConsent";
import { DialogHost } from "@/components/Dialogs";
import { Dither } from "@/components/Dither";
import { StaleTab } from "@/components/StaleTab";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "AgentSendly",
  description: "Email you design on a canvas and send with one API call or as a campaign.",
  applicationName: "AgentSendly",
};

// Served from our own domain with the page (no Google request before the first paint), with a size-matched fallback
// so text doesn't jump when the font arrives.
const text = Hanken_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-hanken" });
const title = Commissioner({ subsets: ["latin"], display: "swap", variable: "--font-commissioner" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--font-plex-mono" });

export const viewport: Viewport = { themeColor: "#fdfcfc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The app layout's RailScript may mark <html> collapsed before React hydrates it.
    <html lang="en" suppressHydrationWarning className={`h-full ${text.variable} ${title.variable} ${mono.variable}`}>
      <body className="min-h-full font-sans antialiased">
        <Dither />
        {children}
        <DialogHost />
        <StaleTab />
        <CookieConsent />
      </body>
    </html>
  );
}
