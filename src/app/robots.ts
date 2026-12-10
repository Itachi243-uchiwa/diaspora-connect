import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { localizedPath, PRIVATE_PATHS, SITE_URL } from "@/lib/seo/site";

/**
 * FE-A05 — robots. Les espaces privés sont fermés aux robots. Ce n'est pas une protection
 * (elle relève de l'authentification) : c'est ce qui évite qu'une page de connexion soit
 * proposée dans les résultats à la place de l'accueil.
 *
 * Hors production (aperçus Vercel), tout est fermé : un aperçu indexé ferait doublon.
 */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  const disallow = routing.locales.flatMap((locale) => PRIVATE_PATHS.map((path) => localizedPath(locale, path)));
  return {
    rules: { userAgent: "*", allow: "/", disallow },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
    host: SITE_URL.origin,
  };
}
