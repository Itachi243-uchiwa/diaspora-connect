import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { CardScreen } from "@/features/member/card-screen";
import { MemberShell } from "@/features/member/member-shell";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/espace/carte">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Member.meta" });
  // Écran privé : jamais indexé (et exclu du sitemap comme du cache hors ligne).
  return { title: t("card"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/espace/carte">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <MemberShell narrow>
      <Suspense>
        <CardScreen />
      </Suspense>
    </MemberShell>
  );
}
