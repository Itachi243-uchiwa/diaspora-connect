import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { LosangePhoto } from "@/components/layout/intro-visuals";
import { PageIntro } from "@/components/layout/page-intro";
import { Pillars, Why } from "@/features/about/about-sections";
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
        kicker={t("kicker")}
        title={t("title")}
        lead={t("lead")}
        visual={<LosangePhoto src="/images/kinshasa-boulevard-30-juin.jpg" credit={t("photoCredit")} />}
      />
      <Why />
      <Manifesto />
      <Pillars />
      <Figures />
      <Ministry />
    </>
  );
}
