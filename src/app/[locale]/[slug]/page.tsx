import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LEGAL_SLUGS, LegalDocument, legalTitle, type LegalSlug } from "@/features/legal/legal-document";
import { routing, type Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

// FE-B07 — les quatre pages légales, liées depuis le pied de page de toutes les pages.

function isLegal(value: string): value is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => LEGAL_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLegal(slug)) return {};
  setRequestLocale(locale as Locale);
  return pageMetadata({ locale: locale as Locale, path: `/${slug}`, title: await legalTitle(slug) });
}

export default async function LegalPage({ params }: PageProps<"/[locale]/[slug]">) {
  const { locale, slug } = await params;
  if (!isLegal(slug)) notFound();
  setRequestLocale(locale as Locale);
  return <LegalDocument slug={slug} />;
}
