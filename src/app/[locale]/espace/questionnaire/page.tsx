import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { MemberShell } from "@/features/member/member-shell";
import { Questionnaire } from "@/features/member/questionnaire";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/espace/questionnaire">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Member.meta" });
  // Écran privé : jamais indexé (et exclu du sitemap comme du cache hors ligne).
  return { title: t("questionnaire"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/espace/questionnaire">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <MemberShell narrow>
      <Suspense>
        <Questionnaire />
      </Suspense>
    </MemberShell>
  );
}
