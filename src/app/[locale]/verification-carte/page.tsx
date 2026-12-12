import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { VerifyCard } from "@/features/member/verify-card";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/verification-carte">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Member.meta" });
  // Atteinte par le QR d'une carte, jamais par un moteur de recherche.
  return { title: t("verify"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/verification-carte">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <div className="container-page max-w-[640px] py-10 lg:py-20">
      <Suspense>
        <VerifyCard />
      </Suspense>
    </div>
  );
}
