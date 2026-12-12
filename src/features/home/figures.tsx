"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Chaque figure : sa valeur, et la part de la population qu'elle représente — un point vaut 1 %.
 * Internautes : 34 millions sur 112,8, soit 30 points.
 */
const FIGURES = [
  { key: "population", dots: 100 },
  { key: "youth", dots: 70 },
  { key: "internet", dots: 30 },
] as const;

/**
 * FE-B02 — la RDC en chiffres, rendue visible : trois grilles de cent points, les mêmes points
 * que le globe, qui s'allument en or au défilement pendant que les valeurs défilent. Les valeurs
 * sont écrites dans le HTML : lisibles sans JavaScript et sans animation.
 */
export function Figures() {
  const t = useTranslations("Home.figures");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const format = new Intl.NumberFormat(locale);
      element.querySelectorAll<HTMLElement>("[data-figure]").forEach((figure) => {
        const dots = figure.querySelectorAll("[data-on]");
        const counter = figure.querySelector<HTMLElement>("[data-count]");
        const target = Number(counter?.dataset.count ?? 0);
        const decimals = (counter?.dataset.count?.split(".")[1] ?? "").length;
        const state = { value: 0 };
        const timeline = gsap.timeline({ scrollTrigger: { trigger: figure, start: "top 78%", once: true } });
        timeline
          .from(
            dots,
            { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(2.4)", stagger: { each: 0.012, from: "start" } },
            0,
          )
          .to(
            state,
            {
              value: target,
              duration: 1.8,
              ease: "power3.out",
              onUpdate: () => {
                if (counter) counter.textContent = format.format(Number(state.value.toFixed(decimals)));
              },
            },
            0,
          );
      });
    });
    return () => media.revert();
  }, [locale]);

  return (
    <section
      ref={root}
      aria-labelledby="chiffres-titre"
      className="dark relative overflow-hidden bg-sunken py-16 text-fg lg:py-36"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-kuba opacity-[0.04]" />
      <div className="relative container-page">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="m-0 text-sm text-accent">{t("kicker")}</p>
            <h2
              id="chiffres-titre"
              data-reveal="rise"
              className="mt-5 mb-0 max-w-[16ch] text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.05]"
            >
              {t("title")}
            </h2>
          </div>
          <p className="m-0 max-w-[40ch] text-fg-soft lg:justify-self-end">{t("legend")}</p>
        </div>

        <dl className="m-0 mt-10 grid gap-9 md:mt-20 md:grid-cols-3 md:gap-10">
          {FIGURES.map(({ key, dots }) => {
            const raw = t(`items.${key}.value`);
            return (
              <div
                key={key}
                data-figure
                className="max-md:grid max-md:grid-cols-[minmax(0,1fr)_6.5rem] max-md:items-center max-md:gap-x-5 md:flex md:flex-col"
              >
                <div
                  aria-hidden="true"
                  className="grid w-full grid-cols-10 gap-[3px] max-md:col-start-2 max-md:row-span-2 max-md:row-start-1 md:max-w-[280px] md:gap-[7px]"
                >
                  {Array.from({ length: 100 }, (_, index) => (
                    <span
                      key={index}
                      {...(index < dots ? { "data-on": "" } : {})}
                      className={`aspect-square rounded-full ${index < dots ? "bg-gold" : "bg-fg/12"}`}
                    />
                  ))}
                </div>
                <dd className="m-0 flex items-baseline gap-2 font-display max-md:col-start-1 max-md:row-start-1 max-md:self-end md:order-first md:mb-8">
                  <span
                    data-count={raw.replace(",", ".")}
                    className="text-[clamp(2.9rem,6.4vw,6rem)] leading-none tracking-[-0.03em] tabular-nums"
                  >
                    {raw}
                  </span>
                  <span className="text-lg text-accent md:text-2xl">{t(`items.${key}.unit`)}</span>
                </dd>
                <dt className="mt-2 max-w-[24ch] self-start text-[15px] leading-relaxed text-fg-soft max-md:col-start-1 md:mt-6 md:max-w-[24ch]">
                  {t(`items.${key}.label`)}
                </dt>
              </div>
            );
          })}
        </dl>
        <p className="mt-10 mb-0 text-xs text-fg-soft lg:mt-16">{t("source")}</p>
      </div>
    </section>
  );
}
