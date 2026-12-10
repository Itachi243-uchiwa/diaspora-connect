"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

const JOURNEYS = [
  { key: "return", image: "/images/revenir.jpg" },
  { key: "business", image: "/images/entreprendre.jpg" },
  { key: "job", image: "/images/emploi.jpg" },
  { key: "invest", image: "/images/investir.jpg" },
  { key: "study", image: "/images/etudier.jpg" },
  { key: "project", image: "/images/projet.jpg" },
] as const;

type JourneyKey = (typeof JOURNEYS)[number]["key"];

/**
 * Les six parcours. Une liste, pas une grille de cartes : on lit une intention, on la choisit,
 * la photo et le détail répondent. Survol, focus clavier ou toucher ont le même effet.
 */
export function Journeys() {
  const t = useTranslations("Home.journeys");
  const [active, setActive] = useState<JourneyKey>("return");
  const baseId = useId();

  return (
    <section aria-labelledby={`${baseId}-title`} className="container-page py-28 lg:py-36">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <h2
            data-reveal="rise"
            id={`${baseId}-title`}
            className="max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[48ch] leading-relaxed text-fg-soft">{t("lead")}</p>

          <ul className="m-0 mt-12 list-none border-t border-line p-0">
            {JOURNEYS.map((journey) => {
              const selected = journey.key === active;
              return (
                <li key={journey.key} className="border-b border-line">
                  <button
                    type="button"
                    aria-expanded={selected}
                    aria-controls={`${baseId}-${journey.key}`}
                    onClick={() => setActive(journey.key)}
                    onMouseEnter={() => setActive(journey.key)}
                    onFocus={() => setActive(journey.key)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span
                      className={cn(
                        "font-display text-[clamp(1.25rem,2vw,1.6rem)] font-light transition-colors duration-500",
                        selected ? "text-fg" : "text-fg-soft group-hover:text-fg",
                      )}
                    >
                      {t(`items.${journey.key}.name`)}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-px bg-gold transition-[width] duration-700 ease-luxe",
                        selected ? "w-14" : "w-0 group-hover:w-6",
                      )}
                    />
                  </button>
                  <div
                    id={`${baseId}-${journey.key}`}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-700 ease-luxe",
                      selected ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <p className="m-0 max-w-[52ch] overflow-hidden pb-0 leading-relaxed text-fg-soft">
                      <span className="block pb-6">{t(`items.${journey.key}.body`)}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative hidden lg:block">
          <div data-reveal="mask" className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[28px] bg-sunken">
            {JOURNEYS.map((journey) => (
              <Image
                key={journey.key}
                src={journey.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className={cn(
                  "object-cover transition-[opacity,transform] duration-[1200ms] ease-luxe",
                  journey.key === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
