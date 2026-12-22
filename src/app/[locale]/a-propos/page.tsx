import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { PageIntro } from "@/components/layout/page-intro";
import { Pillars, Why } from "@/features/about/about-sections";
import { Closing } from "@/features/home/closing";
import { Ministry } from "@/features/home/ministry";
import { Figures } from "@/features/home/figures";
import { Manifesto } from "@/features/home/manifesto";

export async function generateMetadata({ params }: PageProps<"/[locale]/a-propos">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "About" });
  return pageMetadata({ locale: locale as Locale, path: "/a-propos", title: t("kicker"), description: t("lead") });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/a-propos">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("About");
  return (
    <>
      <PageIntro
        title={t("title")}
        lead={t("lead")}
        tone="sky"
        photo={{
          src: "/images/projet.jpg",
          position: "object-[50%_42%]",
        }}
      />
      <Why />
      <Pillars />
      <Figures />
      <Manifesto />
      <Ministry />
      <Closing />
    </>
  );
}
