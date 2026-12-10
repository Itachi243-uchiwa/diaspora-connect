import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Closing } from "@/features/home/closing";
import { DiasporaIdSection } from "@/features/home/diaspora-id-section";
import { Ecosystem } from "@/features/home/ecosystem";
import { EventSpotlight } from "@/features/home/event-spotlight";
import { Figures } from "@/features/home/figures";
import { Hero } from "@/features/home/hero";
import { Journeys } from "@/features/home/journeys";
import { Manifesto } from "@/features/home/manifesto";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/" });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <>
      <Hero />
      <EventSpotlight />
      <Journeys />
      <DiasporaIdSection />
      <Ecosystem />
      <Figures />
      <Manifesto />
      <Closing />
    </>
  );
}
