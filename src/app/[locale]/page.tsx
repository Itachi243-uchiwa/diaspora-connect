import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Closing } from "@/features/home/closing";
import { DiasporaIdSection } from "@/features/home/diaspora-id-section";
import { Ecosystem } from "@/features/home/ecosystem";
import { EventBanner } from "@/features/home/event-banner";
import { StickySignup } from "@/features/home/sticky-signup";
import { FacesRibbon } from "@/features/home/faces-ribbon";
import { Figures } from "@/features/home/figures";
import { Hero } from "@/features/home/hero";
import { Journeys } from "@/features/home/journeys";
import { Manifesto } from "@/features/home/manifesto";
import { Ministry } from "@/features/home/ministry";
import { Partners } from "@/features/home/partners";
import { Trust } from "@/features/home/trust";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale: locale as Locale, path: "/" });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  // L'ordre répond aux questions d'un visiteur : qu'est-ce que c'est, qu'est-ce que j'y fais, qui le
  // porte, comment j'entre, qu'advient-il de mes données, quels services, et pour quel pays.
  return (
    <>
      <EventBanner />
      <Hero />
      <Journeys />
      <Ministry />
      <FacesRibbon />
      <DiasporaIdSection />
      <Trust />
      <Ecosystem />
      {/* Téléphone : l'essentiel seulement. Chiffres et vision restent lisibles sur « À propos »,
          l'offre aux partenaires sur « Diaspora ID ». */}
      <div className="max-lg:hidden">
        <Manifesto photo="youth" />
        <Figures />
        <Partners />
      </div>
      <Closing />
      <StickySignup />
    </>
  );
}
