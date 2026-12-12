import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { absoluteUrl, languageAlternates, SITE_URL } from "./site";

/** Images de public/og, produites par scripts/generate-share-images.mjs. */
export type ShareImage = "accueil" | "pitch";
/** À incrémenter quand les images changent : WhatsApp garde longtemps celles d'une même adresse. */
const SHARE_VERSION = 1;

/**
 * FE-A05 — titre, description, URL canonique, versions linguistiques et aperçu de partage
 * d'une page. Chaque page passe par ici : une page oubliée hériterait de la description de
 * l'accueil, et les moteurs la verraient comme un doublon.
 */
export async function pageMetadata({
  locale,
  path,
  title,
  description,
  image: shareImage = "accueil",
}: {
  locale: Locale;
  path: string;
  title?: string;
  description?: string;
  image?: ShareImage;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const resolvedDescription = description ?? t("description");
  const url = absoluteUrl(locale, path);
  const shareTitle = title ? `${title} · ${t("siteName")}` : t("title");
  // Déclarée ici à chaque page : un bloc openGraph remplace celui du parent au lieu de s'y
  // ajouter, et une page sans image s'afficherait sans aperçu une fois partagée.
  const image = {
    url: new URL(`/og/${shareImage}-${locale}.jpg?v=${SHARE_VERSION}`, SITE_URL).toString(),
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: shareTitle,
  };

  return {
    ...(title ? { title } : {}),
    description: resolvedDescription,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      locale: locale === "fr" ? "fr_FR" : "en_GB",
      url,
      title: shareTitle,
      description: resolvedDescription,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: resolvedDescription,
      images: [image.url],
    },
  };
}
