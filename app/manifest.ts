import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pattern Labs AI",
    short_name: "Pattern Labs",
    description: "El Wrapped de tu chat de WhatsApp.",
    start_url: "/analizar",
    display: "standalone",
    background_color: "#120c2e",
    theme_color: "#120c2e",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
