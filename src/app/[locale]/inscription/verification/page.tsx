import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { VerifyEmail } from "@/features/signup/verify-email";
import { SignupShell } from "@/features/signup/signup-shell";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/inscription/verification">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Signup.meta" });
  // Écran privé : jamais indexé (et exclu du sitemap comme du cache hors ligne).
  return { title: t("verify"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/inscription/verification">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <SignupShell>
      <Suspense>
        <VerifyEmail />
      </Suspense>
    </SignupShell>
  );
}
