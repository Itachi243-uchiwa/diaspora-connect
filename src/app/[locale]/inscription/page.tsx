import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { SignupForm } from "@/features/signup/signup-form";
import { SignupShell } from "@/features/signup/signup-shell";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/inscription">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Signup.meta" });
  // Écran privé : jamais indexé (et exclu du sitemap comme du cache hors ligne).
  return { title: t("signup"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/inscription">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <SignupShell>
      <Suspense>
        <SignupForm />
      </Suspense>
    </SignupShell>
  );
}
