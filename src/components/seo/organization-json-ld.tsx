import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl, SITE_URL } from "@/lib/seo/site";

/**
 * FE-A05 — données structurées « Organisation » (schema.org), lues par les moteurs pour
 * le panneau de connaissance. Aucune donnée saisie par un utilisateur n'y entre : le contenu
 * est fixe, ce qui rend l'injection dans le script sans risque.
 */
export async function OrganizationJsonLd({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: t("siteName"),
    alternateName: t("title"),
    description: t("description"),
    url: absoluteUrl(locale, "/"),
    logo: new URL("/icons/icon-512.png", SITE_URL).toString(),
    areaServed: "CD",
  };
  return (
    <script
      type="application/ld+json"
      // Échappe « < » : une chaîne contenant </script> ne pourrait pas fermer la balise.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
