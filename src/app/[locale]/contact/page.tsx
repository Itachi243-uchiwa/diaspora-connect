import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { PageIntro } from "@/components/layout/page-intro";
import { BrandMark } from "@/components/layout/brand-mark";
import { ContactForm } from "@/features/contact/contact-form";

// Adresse publique de l'équipe, fournie par Diaspora Connect au déploiement.
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Contact" });
  return pageMetadata({ locale: locale as Locale, path: "/contact", title: t("kicker"), description: t("lead") });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("Contact");
  return (
    <>
      <PageIntro kicker={t("kicker")} title={t("title")} lead={t("lead")} />
      <section className="container-page grid grid-cols-[minmax(0,1fr)] gap-12 pb-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:pb-32">
        <address className="not-italic max-lg:order-last">
          <h2 className="m-0 font-sans text-sm font-semibold tracking-normal text-fg-soft">{t("coordinates")}</h2>
          <span className="mt-8 block text-fg">
            <BrandMark size={56} />
          </span>
          <p className="mt-6 mb-0 font-display text-xl font-normal">{t("institution")}</p>
          <p className="mt-2 mb-0 text-fg-soft">{t("ministry")}</p>
          <p className="mt-2 mb-0 text-fg-soft">{t("city")}</p>
          {CONTACT_EMAIL ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-6 inline-block text-accent">
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </address>
        <ContactForm />
      </section>
    </>
  );
}
