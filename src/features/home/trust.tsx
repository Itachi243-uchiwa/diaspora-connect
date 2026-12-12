import { getTranslations } from "next-intl/server";
import { ConsentDemo } from "./consent-demo";

// Chaque promesse correspond à une capacité réelle du back-end (consentement par service,
// révocation, effacement, absence de pièce d'identité) : rien ici n'est un slogan.
const PROMISES = ["see", "minimum", "revoke", "erase"] as const;

/**
 * Confiance : ce qu'un service partenaire voit de vous, et pourquoi c'est vous qui décidez.
 * Le visuel est l'écran d'autorisation lui-même, manipulable.
 */
export async function Trust() {
  const t = await getTranslations("Home.trust");
  return (
    <section aria-labelledby="confiance-titre" className="container-page py-16 lg:py-36">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-24">
        <div>
          <p className="m-0 text-sm text-accent">{t("kicker")}</p>
          <h2
            data-reveal="rise"
            id="confiance-titre"
            className="mt-5 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[50ch] leading-relaxed text-fg-soft">{t("lead")}</p>

          <dl className="m-0 mt-12 grid gap-x-10 gap-y-9 max-lg:hidden sm:grid-cols-2">
            {PROMISES.map((key, index) => (
              <div key={key} className="border-t border-line pt-5">
                <dt className="flex items-baseline gap-3 font-sans text-base font-semibold">
                  <span className="font-display text-sm text-accent tabular-nums">0{index + 1}</span>
                  {t(`promises.${key}.name`)}
                </dt>
                <dd className="m-0 mt-2 text-[15px] leading-relaxed text-fg-soft">{t(`promises.${key}.body`)}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-5 max-w-[56ch] text-sm text-fg-soft lg:mt-10">{t("noKyc")}</p>
        </div>

        <div className="lg:sticky lg:top-28">
          <ConsentDemo />
        </div>
      </div>
    </section>
  );
}
