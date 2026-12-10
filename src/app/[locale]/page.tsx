import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { HomeHero } from "@/features/marketing/home-hero";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <HomeHero />;
}
