import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/card";

// Première section de l'accueil. La page complète (sections, chiffres, écosystème) relève de FE-B01.
export async function HomeHero() {
  const t = await getTranslations("Home");

  return (
    <section className="bg-navy-900 text-white">
      <div className="mx-auto max-w-[1180px] px-4 pt-20 pb-22 sm:px-7">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h1 className="my-6 max-w-3xl text-[clamp(34px,4.4vw,54px)] leading-[1.12] font-extralight">
          {t("title")} <b className="font-medium text-gold-soft">{t("titleHighlight")}</b>
        </h1>
        <p className="mb-9 max-w-[520px] text-[17px] leading-relaxed text-navy-100">{t("lede")}</p>
        <div className="flex flex-wrap gap-3.5">
          <ButtonLink href="/inscription">{t("primaryCta")}</ButtonLink>
          <ButtonLink href="/ecosysteme" variant="ghost">
            {t("secondaryCta")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
