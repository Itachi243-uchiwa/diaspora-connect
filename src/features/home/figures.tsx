import { getTranslations } from "next-intl/server";
import { Counter } from "@/features/voyage/counter";
import { cn } from "@/lib/cn";

/** Part de la population : 34 millions d'internautes sur 112,8, soit 30 %. Les barres sont à l'échelle. */
const FIGURES = [
  { key: "population", share: 100, fill: "bg-sky" },
  { key: "youth", share: 70, fill: "bg-sun" },
  { key: "internet", share: 30, fill: "bg-flame" },
] as const;

/** FE-B02 — la RDC en chiffres : trois barres à la même échelle, du pays entier à sa jeunesse connectée. */
export async function Figures() {
  const t = await getTranslations("Home.figures");
  return (
    <section aria-labelledby="chiffres-titre" className="container-page py-16 lg:py-28">
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16">
        <h2 id="chiffres-titre" className="m-0 max-w-[18ch] title-section">
          {t("title")}
        </h2>
        <p className="m-0 max-w-[46ch] leading-relaxed text-fg-soft">{t("legend")}</p>
      </div>
      <dl className="m-0 mt-10 grid gap-8 lg:mt-14">
        {FIGURES.map(({ key, share, fill }) => (
          <div key={key} className="flex flex-col-reverse">
            <dt className="mt-3 text-fg-soft">{t(`items.${key}.label`)}</dt>
            <dd className="m-0">
              <span className="font-display text-[clamp(2.8rem,6vw,5.6rem)] leading-none font-normal tracking-[-0.02em] tabular-nums">
                <Counter value={t(`items.${key}.value`)} />
              </span>
              <span className="ml-2 text-lg font-semibold">{t(`items.${key}.unit`)}</span>
              <span aria-hidden="true" className="mt-4 block overflow-clip rounded-full bg-sunken">
                <span className={cn("block h-10 grow rounded-full lg:h-14", fill)} style={{ width: `${share}%` }} />
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 mb-0 text-xs text-fg-soft">{t("source")}</p>
    </section>
  );
}
