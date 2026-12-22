import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/layout/page-intro";
import { PITCH_PATH } from "@/features/events/pitch";
import { PitchFinalists, PitchPrizes, PitchSources, PitchSteps, PitchWinner } from "@/features/events/pitch-sections";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/evenements/pitch-ton-projet">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Pitch" });
  return pageMetadata({
    locale: locale as Locale,
    path: PITCH_PATH,
    title: t("title"),
    description: t("description"),
    image: "pitch",
  });
}

export default async function PitchPage({ params }: PageProps<"/[locale]/evenements/pitch-ton-projet">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Pitch");
  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} note={t("card.date")} tone="flame" />
      <PitchWinner />
      <PitchSteps />
      <PitchPrizes />
      <PitchFinalists />
      <PitchSources />
    </>
  );
}
