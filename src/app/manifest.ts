import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/seo/brand-colors";

// FE-A07 — manifeste : l'application s'installe et s'ouvre en fenêtre autonome.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Diaspora Connect — Jeunesse RDC",
    short_name: "Diaspora Connect",
    description: "Un seul endroit pour tous vos projets en République démocratique du Congo. Créez votre Diaspora ID.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: BRAND.navy900,
    theme_color: BRAND.navy900,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
