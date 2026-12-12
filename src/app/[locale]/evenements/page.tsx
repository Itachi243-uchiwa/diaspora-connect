import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/layout/page-intro";
import { PitchCard } from "@/features/events/pitch-sections";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/evenements">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Home.event" });
  return pageMetadata({
    locale: locale as Locale,
    path: "/evenements",
    title: t("pageTitle"),
    description: t("pageLead"),
  });
}

export default async function EventsPage({ params }: PageProps<"/[locale]/evenements">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Home.event");
  return (
    <>
      <PageIntro title={t("pageTitle")} lead={t("pageLead")} />
      <div className="container-page pb-28">
        <PitchCard />
      </div>
    </>
  );
}
