import type { Metadata, Viewport } from "next";
import { Fraunces, Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { OrganizationJsonLd } from "@/components/seo/organization-json-ld";
import { Analytics } from "@/features/analytics/analytics";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { RevealObserver } from "@/features/motion/reveal-observer";
import { SmoothScroll } from "@/features/motion/smooth-scroll";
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

// Titres : un caractère à empattements, chaleureux et lisible dès la graisse normale.
const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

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
      className={`${montserrat.variable} ${fraunces.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <ThemeProvider>
          <NextIntlClientProvider>
            <a
              href="#contenu"
              className="sr-only z-50 rounded-pill bg-gold px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
              {t("skipToContent")}
            </a>
            <Header />
            <main id="contenu" className="flex-1">
              {children}
            </main>
            <Footer />
            <InstallPrompt />
            <SmoothScroll />
            <RevealObserver />
            <Analytics />
          </NextIntlClientProvider>
        </ThemeProvider>
        <ServiceWorkerRegistrar />
        <OrganizationJsonLd locale={locale} />
      </body>
    </html>
  );
}
