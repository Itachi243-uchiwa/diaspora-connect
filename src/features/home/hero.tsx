import { getTranslations } from "next-intl/server";
import { HeroVoyage } from "./hero-voyage";

/** FE-B01 — l'ouverture : de là où l'on vit jusqu'à Kinshasa. Les textes sont servis, la scène s'y ajoute. */
export async function Hero() {
  const t = await getTranslations("Home.hero");
  const about = await getTranslations("About");
  return (
    <HeroVoyage
      lines={t.raw("titleLines") as string[]}
      welcome={t("welcome")}
      welcomeGloss={t("welcomeGloss")}
      roots={t("voyage.roots")}
      future={t("voyage.future")}
      credit={about("photoCredit")}
    />
  );
}
