import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";
import { SignupShell } from "@/features/signup/signup-shell";
import type { Locale } from "@/i18n/routing";

export async function generateMetadata({ params }: PageProps<"/[locale]/connexion">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Auth.meta" });
  // Écran privé : jamais indexé (et exclu du sitemap comme du cache hors ligne).
  return { title: t("login"), robots: { index: false, follow: false } };
}

export default async function Page({ params }: PageProps<"/[locale]/connexion">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <SignupShell>
      <Suspense>
        <LoginForm />
      </Suspense>
    </SignupShell>
  );
}
