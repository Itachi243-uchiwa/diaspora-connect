import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { PageIntro } from "@/components/layout/page-intro";
import { Faq } from "@/features/diaspora-id/faq";
import { Closing } from "@/features/home/closing";
import { DiasporaIdSection } from "@/features/home/diaspora-id-section";

export async function generateMetadata({ params }: PageProps<"/[locale]/diaspora-id">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "IdPage" });
  return pageMetadata({ locale: locale as Locale, path: "/diaspora-id", title: t("kicker"), description: t("lead") });
}

export default async function DiasporaIdPage({ params }: PageProps<"/[locale]/diaspora-id">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("IdPage");
  return (
    <>
      <PageIntro kicker={t("kicker")} title={t("title")} lead={t("lead")} />
      <DiasporaIdSection />
      <Faq />
      <Closing />
    </>
  );
}
