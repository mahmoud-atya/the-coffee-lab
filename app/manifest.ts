import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Coffee Lab — Astoria, NYC",
    short_name: "Coffee Lab",
    description: "Book café offers, pick up or sit in, reserve a table and browse the full menu.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f2ee",
    theme_color: "#0c0c0c",
    icons: [
      { src: "/brand/logo-circle.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
