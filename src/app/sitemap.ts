import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates, PUBLIC_PATHS } from "@/lib/seo/site";

// FE-A05 — plan de site : chaque page publique dans chaque langue, avec ses équivalents.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: path === "/" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : 0.6,
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
