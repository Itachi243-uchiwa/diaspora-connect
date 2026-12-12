"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { FINALISTS, PITCH_PATH, WINNER } from "@/features/events/pitch";

/**
 * Des visages, enfin : la lauréate et les finalistes de Pitch ton projet, en grille.
 * Ce sont de vraies personnes, nommées, liées à la page Événements.
 */
export function FacesRibbon() {
  const t = useTranslations("Home.faces");
  return (
    <section aria-labelledby="visages-titre" className="overflow-x-clip py-16 lg:py-32">
      <div className="container-page flex flex-wrap items-end justify-between gap-6">
        <h2
          id="visages-titre"
          data-reveal="rise"
          className="m-0 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
        >
          {t("title")}
        </h2>
        <Link href={PITCH_PATH} className="py-1.5 text-sm text-accent underline-offset-4 hover:underline">
          {t("cta")}
        </Link>
      </div>
      <div className="container-page">
        <ul className="m-0 mt-8 list-none max-lg:swipe max-lg:py-1 lg:mt-14 lg:grid lg:grid-cols-6 lg:gap-5 lg:p-0">
          {[WINNER, ...FINALISTS].map((finalist) => (
            <li key={finalist.file} className="max-lg:w-[39vw] max-lg:max-w-[200px]">
              <figure className="group m-0">
                <div
                  className={cn(
                    "relative aspect-[3/4] overflow-hidden rounded-[22px] bg-sunken",
                    finalist.file === WINNER.file && "ring-3 ring-gold",
                  )}
                >
                  <Image
                    src={`/images/pitch/${finalist.file}-portrait.jpg`}
                    alt=""
                    fill
                    sizes="280px"
                    className="object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.06]"
                  />
                </div>
                <figcaption className="mt-4">
                  <span className="block font-display text-xl">{finalist.name}</span>
                  <span className="mt-1 block text-sm text-fg-soft">
                    {t(finalist.file === WINNER.file ? "winner" : "finalist")}, {finalist.province}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
