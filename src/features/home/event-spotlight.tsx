import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { buttonClasses } from "@/components/ui/button";

const STATS = [
  { value: "9 092", key: "applicants" },
  { value: "26", key: "provinces" },
  { value: "100 000 $", key: "prize" },
  { value: "200", key: "funded" },
] as const;

/** Résultat du 12 décembre 2026, annoncé par la RTNC. */
export const WINNER = { file: "matondo", name: "Noellie Matondo Kuanzambi", province: "Kongo-Central" } as const;
const WINNER_SOURCE =
  "https://rtnc.cd/entrepreneuriat-en-rdc-noellie-matondo-kuanzambi-remporte-le-grand-prix-pitch-ton-projet/";

/** Les cinq autres finalistes. */
export const FINALISTS = [
  { file: "tolini", name: "Pitie Tolini Lilanga", province: "Kinshasa" },
  { file: "mudiantu", name: "Patient Mudiantu Nsanga", province: "Haut-Katanga" },
  { file: "lyeke", name: "Kesia Lyeke Mbuli", province: "Kinshasa" },
  { file: "mbembe", name: "Guillaume Mbembe Bakange", province: "Mai-Ndombe" },
  { file: "katala", name: "Giscard Katala Mulumba", province: "Kasaï-Central" },
] as const;

/**
 * L'événement du moment : Pitch ton projet. Panneau toujours sombre, quel que soit le thème —
 * c'est le seul aplat bleu nuit de la page claire, il doit se remarquer.
 */
export async function EventSpotlight() {
  const t = await getTranslations("Home.event");

  return (
    <section id="evenement" aria-labelledby="evenement-titre" className="container-page scroll-mt-24 py-10">
      <div
        data-reveal="mask"
        className="relative overflow-hidden rounded-[28px] bg-navy-950 text-white ring-1 ring-white/10"
      >
        <div className="relative overflow-hidden border-b border-white/10 bg-navy-900">
          <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.1]" />
          <div className="relative grid items-center gap-8 p-8 sm:grid-cols-[220px_1fr] sm:gap-12 sm:p-12 lg:px-16">
            <div className="max-w-[220px] overflow-hidden rounded-[22px] ring-2 ring-gold">
              <Image
                src={`/images/pitch/${WINNER.file}-portrait.jpg`}
                alt={t("winnerAlt", { name: WINNER.name })}
                width={300}
                height={400}
                sizes="220px"
                className="aspect-[3/4] h-auto w-full object-cover"
              />
            </div>
            <div>
              <p className="m-0 text-gold-soft">{t("winnerLabel")}</p>
              <h2 className="mt-3 mb-0 max-w-[16ch] text-[clamp(2rem,4vw,3.4rem)] leading-[1.05]">{WINNER.name}</h2>
              <p className="mt-5 mb-0 max-w-[52ch] leading-relaxed text-navy-200">
                {t("winnerBody", { province: WINNER.province })}
              </p>
              <a
                href={WINNER_SOURCE}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block text-sm text-gold-soft underline underline-offset-4"
              >
                {t("winnerSource")}
              </a>
            </div>
          </div>
        </div>

        <div className="relative grid gap-12 overflow-hidden p-8 sm:p-12 lg:grid-cols-[1.25fr_1fr] lg:p-16">
          {/* La traînée de l'avion du logo, en filigrane : un seul trait d'or. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 800 400"
            className="pointer-events-none absolute -top-10 right-0 h-[130%] w-auto opacity-40"
            fill="none"
          >
            <path d="M40 380 C 260 330, 520 210, 760 30" stroke="#c4822b" strokeWidth="1.2" />
            <path d="M120 390 C 330 340, 560 230, 790 70" stroke="#c4822b" strokeOpacity="0.35" strokeWidth="0.8" />
          </svg>

          <div className="relative">
            <Image
              src="/images/pitch/logo.png"
              alt={t("logoAlt")}
              width={117}
              height={76}
              className="mb-8 h-14 w-auto"
            />
            <p className="m-0 text-sm text-gold-soft">{t("kicker")}</p>
            <h2
              data-reveal="rise"
              id="evenement-titre"
              className="mt-6 max-w-[20ch] text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08]"
            >
              {t("title")}
            </h2>
            <p className="mt-6 max-w-[56ch] leading-relaxed text-navy-200">{t("body")}</p>
            <dl className="mt-8 grid max-w-md gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="text-navy-300">{t("date")}</dt>
              <dd className="m-0 text-white">{t("place")}</dd>
            </dl>
            <a
              href="https://pitchtonprojet.com"
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "gold" }, "mt-10")}
            >
              {t("cta")}
            </a>
          </div>

          <div className="relative flex flex-col justify-end">
            <dl className="m-0 grid grid-cols-2 gap-px overflow-hidden rounded-card bg-white/10">
              {STATS.map((stat) => (
                <div key={stat.key} className="flex flex-col-reverse bg-navy-950 p-6">
                  <dt className="mt-2 text-sm text-navy-300">{t(`stats.${stat.key}`)}</dt>
                  <dd className="m-0 font-display text-[clamp(1.6rem,2.6vw,2.4rem)] font-normal text-white tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-navy-300">{t("source")}</p>
          </div>
        </div>

        <div className="relative border-t border-white/10 p-8 sm:p-12 lg:px-16">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h3 className="m-0 font-display text-xl font-normal">{t("finalistsTitle")}</h3>
            <p className="m-0 text-sm text-navy-300">{t("finalistsNote")}</p>
          </div>
          <ul className="m-0 mt-8 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-5">
            {FINALISTS.map((finalist, index) => (
              <li
                key={finalist.file}
                data-reveal="rise"
                style={{ "--delay": `${index * 90}ms` } as React.CSSProperties}
              >
                <figure className="group m-0">
                  <div className="overflow-hidden rounded-xl ring-1 ring-white/10">
                    <Image
                      src={`/images/pitch/${finalist.file}-portrait.jpg`}
                      alt=""
                      width={150}
                      height={203}
                      sizes="(min-width: 1024px) 180px, 45vw"
                      className="aspect-[3/4] h-auto w-full object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="mt-3">
                    <span className="block text-sm text-white">{finalist.name}</span>
                    <span className="block text-xs text-navy-300">{finalist.province}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
