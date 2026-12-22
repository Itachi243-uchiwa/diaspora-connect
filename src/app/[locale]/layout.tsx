import type { Metadata, Viewport } from "next";
import { Figtree, Gloock, Montserrat } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { OrganizationJsonLd } from "@/components/seo/organization-json-ld";
import { Analytics } from "@/features/analytics/analytics";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { InstallPrompt } from "@/features/pwa/install-prompt";
import { ServiceWorkerRegistrar } from "@/features/pwa/service-worker-registrar";
import { routing } from "@/i18n/routing";
import { BRAND } from "@/lib/seo/brand-colors";
import { pageMetadata } from "@/lib/seo/metadata";
import { SITE_URL } from "@/lib/seo/site";
import "../globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-montserrat",
  display: "swap",
});

// Gloock pour les titres, Figtree pour tout le reste.
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-gloock", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const viewport: Viewport = { themeColor: BRAND.navy900 };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = hasLocale(routing.locales, raw) ? raw : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    ...(await pageMetadata({ locale, path: "/" })),
    metadataBase: SITE_URL,
    title: { default: t("title"), template: `%s · ${t("siteName")}` },
    applicationName: t("siteName"),
    appleWebApp: { capable: true, title: t("siteName"), statusBarStyle: "black-translucent" },
    icons: { apple: "/icons/apple-touch-icon.png" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Nav");

  return (
    <html
      lang={locale}
      className={`${montserrat.variable} ${gloock.variable} ${figtree.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <NextIntlClientProvider>
            <a
              href="#contenu"
              className="sr-only z-50 rounded-pill bg-sun px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
              {t("skipToContent")}
            </a>
            <Header />
            <main id="contenu" className="flex-1">
              {children}
            </main>
            <Footer />
            <InstallPrompt />
            <Analytics />
          </NextIntlClientProvider>
        </ThemeProvider>
        <ServiceWorkerRegistrar />
        <OrganizationJsonLd locale={locale} />
      </body>
    </html>
  );
}
