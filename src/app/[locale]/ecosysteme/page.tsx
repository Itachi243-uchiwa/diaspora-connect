import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo/metadata";
import { ServicesWeave } from "@/components/layout/intro-visuals";
import { PageIntro } from "@/components/layout/page-intro";
import { Closing } from "@/features/home/closing";
import { Ecosystem } from "@/features/home/ecosystem";

export async function generateMetadata({ params }: PageProps<"/[locale]/ecosysteme">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "EcosystemPage" });
  return pageMetadata({ locale: locale as Locale, path: "/ecosysteme", title: t("kicker"), description: t("lead") });
}

export default async function EcosystemRoute({ params }: PageProps<"/[locale]/ecosysteme">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("EcosystemPage");
  return (
    <>
      <PageIntro kicker={t("kicker")} title={t("title")} lead={t("lead")} visual={<ServicesWeave />} />
      <Ecosystem header={false} />
      <div className="pt-24">
        <Closing />
      </div>
    </>
  );
}
