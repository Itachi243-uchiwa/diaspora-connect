import { routing, type Locale } from "@/i18n/routing";

/**
 * FE-A05 — adresse publique du site, d'où partent les URL canoniques, le plan de site et les
 * aperçus de partage. Fixée par l'environnement (Vercel : NEXT_PUBLIC_SITE_URL) : une URL
 * canonique fausse en production ferait indexer le mauvais domaine.
 */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");

/**
 * Pages publiques et indexables du site vitrine. Les espaces privés (espace membre,
 * back-office, parcours de connexion et de consentement) n'y figurent pas et sont refusés
 * aux robots dans robots.ts.
 */
export const PUBLIC_PATHS = [
  "/",
  "/a-propos",
  "/ecosysteme",
  "/diaspora-id",
  "/evenements",
  "/evenements/pitch-ton-projet",
  "/contact",
  "/mentions-legales",
  "/confidentialite",
  "/conditions",
  "/cookies",
] as const;

export type PublicPath = (typeof PUBLIC_PATHS)[number];

/** Chemins jamais indexés : comptes, administration, parcours OAuth. */
export const PRIVATE_PATHS = [
  "/espace",
  "/admin",
  "/connexion",
  "/mot-de-passe-oublie",
  "/reinitialisation",
  "/inscription",
  "/verification-email",
  "/verification-carte",
  "/bienvenue",
  "/autorisation",
] as const;

/**
 * Chemin localisé : le français reste sans préfixe (`localePrefix: "as-needed"`), l'anglais
 * prend /en.
 */
export function localizedPath(locale: Locale, path: string): string {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function absoluteUrl(locale: Locale, path: string): string {
  return new URL(localizedPath(locale, path), SITE_URL).toString();
}

/** Toutes les versions linguistiques d'une page, plus x-default vers le français. */
export function languageAlternates(path: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const locale of routing.locales) alternates[locale] = absoluteUrl(locale, path);
  alternates["x-default"] = absoluteUrl(routing.defaultLocale, path);
  return alternates;
}
