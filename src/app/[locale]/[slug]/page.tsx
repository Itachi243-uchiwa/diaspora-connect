import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Eyebrow } from "@/components/ui/card";
import { routing, type Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

// Pages du site vitrine et pages légales en attente de contenu (FE-B02, B05, B06, B07).
// Chaque page quitte cette liste dès qu'elle reçoit sa propre route.
const PLACEHOLDERS = {
  "a-propos": ["Nav", "about"],
  ecosysteme: ["Nav", "ecosystem"],
  "diaspora-id": ["Nav", "diasporaId"],
  contact: ["Nav", "contact"],
  "mentions-legales": ["Footer", "legalNotice"],
  confidentialite: ["Footer", "privacy"],
  conditions: ["Footer", "terms"],
  cookies: ["Footer", "cookies"],
} as const;

type Slug = keyof typeof PLACEHOLDERS;

function isSlug(value: string): value is Slug {
  return Object.hasOwn(PLACEHOLDERS, value);
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => Object.keys(PLACEHOLDERS).map((slug) => ({ locale, slug })));
}

async function titleFor(locale: Locale, slug: Slug) {
  const [namespace, key] = PLACEHOLDERS[slug];
  if (namespace === "Nav") return (await getTranslations({ locale, namespace }))(key);
  return (await getTranslations({ locale, namespace }))(key);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isSlug(slug)) return {};
  return pageMetadata({ locale: locale as Locale, path: `/${slug}`, title: await titleFor(locale as Locale, slug) });
}

export default async function PlaceholderPage({ params }: PageProps<"/[locale]/[slug]">) {
  const { locale, slug } = await params;
  if (!isSlug(slug)) notFound();
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Placeholder");

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-20 sm:px-7">
      <Eyebrow>{t("eyebrow")}</Eyebrow>
      <h1 className="mt-4 text-[clamp(28px,3.2vw,40px)] leading-tight">{await titleFor(locale as Locale, slug)}</h1>
      <p className="mt-4 max-w-xl text-ink-soft">{t("body")}</p>
    </section>
  );
}
