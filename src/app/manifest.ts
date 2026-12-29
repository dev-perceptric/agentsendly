import type { MetadataRoute } from "next";

// For "Add to Home Screen": the app icon from brand/ (public/brand).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgentSendly",
    short_name: "AgentSendly",
    start_url: "/emails",
    display: "standalone",
    background_color: "#fdfcfc",
    theme_color: "#fdfcfc",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
