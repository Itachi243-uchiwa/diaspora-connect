"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";
import { cn } from "@/lib/cn";
import { INTENTS, type Intent } from "./diaspora-cities";

const IMAGES: Record<Intent, { src: string; credit?: string }> = {
  return: {
    src: "/images/kinshasa-boulevard-30-juin.jpg",
    credit: "Boulevard du 30 Juin, Kinshasa. Photo MONUSCO / Myriam Asmani, CC BY-SA 2.0",
  },
  business: { src: "/images/entreprendre.jpg" },
  job: { src: "/images/emploi.jpg" },
  invest: { src: "/images/investir.jpg" },
  study: { src: "/images/etudier.jpg" },
  project: { src: "/images/projet.jpg" },
};

function intentFromHash(): Intent | null {
  const match = /^#parcours-(\w+)$/.exec(window.location.hash);
  return match && (INTENTS as readonly string[]).includes(match[1]) ? (match[1] as Intent) : null;
}

/**
 * Les six parcours. Survol, focus clavier ou toucher choisissent le parcours ; la photo répond en fondu. Chaque parcours mène à l'inscription, intention
 * pré-remplie. Le lien « Voir mon parcours » du hero ouvre directement le bon.
 */
export function Journeys() {
  const t = useTranslations("Home.journeys");
  const [active, setActive] = useState<Intent>("return");

  useEffect(() => {
    const sync = () => {
      const intent = intentFromHash();
      if (intent) setActive(intent);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <section id="parcours" aria-labelledby="parcours-titre" className="container-page scroll-mt-24 py-16 lg:py-36">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <h2
            id="parcours-titre"
            data-reveal="rise"
            className="m-0 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[48ch] leading-relaxed text-fg-soft">{t("lead")}</p>

          {/* Téléphone : les six parcours en photos, à faire glisser. */}
          <ul className="m-0 swipe mt-8 list-none py-0 lg:hidden">
            {INTENTS.map((key) => (
              <li key={key} className="w-[76vw] max-w-[320px]">
                <Link
                  href={{ pathname: "/inscription", query: { intention: key } }}
                  className="flex h-full flex-col text-fg no-underline"
                  {...signupStartAttributes(`parcours-${key}`)}
                >
                  <span className="relative block aspect-[5/4] overflow-hidden rounded-[22px] bg-sunken">
                    <Image src={IMAGES[key].src} alt="" fill sizes="320px" className="object-cover" />
                  </span>
                  <span className="mt-4 block font-display text-2xl">{t(`items.${key}.name`)}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-fg-soft">{t(`items.${key}.body`)}</span>
                  <span className="mt-auto block pt-3 text-sm font-semibold text-accent">{t("start")}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 mb-0 text-xs text-fg-soft lg:hidden">{IMAGES.return.credit}</p>

          <ul className="m-0 mt-12 list-none border-t border-line p-0 max-lg:hidden">
            {INTENTS.map((key) => {
              const selected = key === active;
              return (
                <li key={key} id={`parcours-${key}`} className="scroll-mt-28 border-b border-line">
                  <button
                    type="button"
                    aria-expanded={selected}
                    aria-controls={`parcours-${key}-detail`}
                    onClick={() => setActive(key)}
                    onMouseEnter={() => setActive(key)}
                    onFocus={() => setActive(key)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span
                      className={cn(
                        "font-display text-[clamp(1.25rem,2vw,1.6rem)] transition-colors duration-500",
                        selected ? "text-fg" : "text-fg-soft group-hover:text-fg",
                      )}
                    >
                      {t(`items.${key}.name`)}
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
                    id={`parcours-${key}-detail`}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-700 ease-luxe",
                      selected ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-8">
                        <p className="m-0 max-w-[52ch] leading-relaxed text-fg-soft">{t(`items.${key}.body`)}</p>
                        <ButtonLink
                          href={{ pathname: "/inscription", query: { intention: key } }}
                          variant="quiet"
                          size="sm"
                          className="mt-5"
                          tabIndex={selected ? undefined : -1}
                          {...signupStartAttributes(`parcours-${key}`)}
                        >
                          {t("start")}
                        </ButtonLink>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative hidden lg:block">
          <figure data-reveal="mask" className="sticky top-28 m-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-sunken">
              {INTENTS.map((key) => (
                <Image
                  key={key}
                  src={IMAGES[key].src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className={cn(
                    "object-cover transition-[opacity,transform] duration-[1200ms] ease-luxe",
                    key === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                  )}
                />
              ))}
            </div>
            {IMAGES[active].credit ? (
              <figcaption className="mt-3 text-xs text-fg-soft">{IMAGES[active].credit}</figcaption>
            ) : null}
          </figure>
        </div>
      </div>
    </section>
  );
}
