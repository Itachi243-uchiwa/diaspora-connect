import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // FE-A07 — le service worker n'est jamais mis en cache par le navigateur : une version
  // corrigée doit remplacer l'ancienne dès la visite suivante.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
      // Version de démonstration : en ligne pour le client, absente des moteurs de recherche.
      ...(process.env.DIASPORA_DEMO === "true"
        ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
        : []),
    ];
  },
  // L'API Diaspora ID est servie sous le domaine du site (/api/…) : les cookies de session et
  // de CSRF deviennent des cookies du site, que le front peut lire et renvoyer, sans CORS.
  async rewrites() {
    const api = process.env.DIASPORA_API_URL;
    return api ? [{ source: "/api/:path*", destination: `${api.replace(/\/$/, "")}/:path*` }] : [];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(nextConfig);
