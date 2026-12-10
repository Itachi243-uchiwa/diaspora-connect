import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { GlobeStage } from "./globe/globe-stage";
import { signupStartAttributes } from "@/features/analytics/track";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * FE-B01 — le projet compris en trente secondes : le message et l'appel à l'action sont
 * visibles sans défilement, en texte rendu au serveur. Le globe s'ajoute ensuite.
 */
export async function Hero() {
  const t = await getTranslations("Home.hero");
  // Le titre est découpé en lignes pour la montée depuis le masque ; le lecteur d'écran lit
  // la phrase entière par l'aria-label.
  const lines = t.raw("titleLines") as string[];

  return (
    <section className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(100svh,960px)] lg:left-[47%]">
        <div className="absolute inset-0 translate-y-[18%] scale-[1.25] lg:translate-x-[7%] lg:translate-y-0 lg:scale-100">
          <GlobeStage />
        </div>
        <p className="sr-only">{t("globe")}</p>
      </div>

      <div className="container-page flex min-h-[min(calc(100svh-72px),888px)] flex-col justify-end pt-24 pb-14 lg:justify-center lg:pb-24">
        <p className="m-0 max-w-md settle text-sm text-fg-soft" style={delay(100)}>
          {t("institution")}
        </p>
        <h1
          aria-label={t("title")}
          className="mt-6 text-[clamp(2.3rem,3.6vw,3.25rem)] leading-[1.06] font-light lg:[&>span>span]:whitespace-nowrap"
        >
          {lines.map((line, index) => (
            <span key={index} aria-hidden="true" className="block overflow-hidden pb-[0.08em]">
              <span className="block rise" style={delay(180 + index * 110)}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p className="mt-8 max-w-[46ch] settle text-[17px] leading-relaxed text-fg-soft" style={delay(620)}>
          {t("lead")}
        </p>
        <div className="mt-10 flex settle flex-wrap gap-3" style={delay(760)}>
          <ButtonLink href="/inscription" {...signupStartAttributes("hero")}>
            {t("primary")}
          </ButtonLink>
          <ButtonLink href="/ecosysteme" variant="quiet">
            {t("secondary")}
          </ButtonLink>
        </div>
        <Link
          href="/#evenement"
          className="group mt-14 inline-flex w-fit settle items-center gap-3 text-sm text-fg-soft no-underline transition-colors hover:text-fg"
          style={delay(900)}
        >
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-gold opacity-60 motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-gold" />
          </span>
          {t("event")}
        </Link>
      </div>
    </section>
  );
}
