"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

// Trois chiffres, pas six : ceux qui parlent à quelqu'un qui pense à revenir ou investir.
const KEYS = ["population", "youth", "internet"] as const;

/**
 * FE-B02 — chiffres clés, sources affichées dessous. Les valeurs sont écrites en clair dans
 * le HTML (lisibles sans JavaScript, et par les moteurs) ; le décompte ne fait que les rejouer
 * une fois, à l'entrée à l'écran.
 */
export function Figures() {
  const t = useTranslations("Home.figures");
  const locale = useLocale();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const format = new Intl.NumberFormat(locale);
    const context = gsap.context(() => {
      element.querySelectorAll<HTMLElement>("[data-count]").forEach((node) => {
        const target = Number(node.dataset.count);
        const decimals = (node.dataset.count?.split(".")[1] ?? "").length;
        const state = { value: 0 };
        gsap.to(state, {
          value: target,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 75%", once: true },
          onUpdate: () => {
            node.textContent = format.format(Number(state.value.toFixed(decimals)));
          },
        });
      });
    }, element);
    return () => context.revert();
  }, [locale]);

  return (
    <section ref={root} aria-labelledby="chiffres-titre" className="container-page py-28 lg:py-36">
      <p className="m-0 text-sm text-accent">{t("kicker")}</p>
      <h2
        data-reveal="rise"
        id="chiffres-titre"
        className="mt-5 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
      >
        {t("title")}
      </h2>
      <dl className="m-0 mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {KEYS.map((key) => {
          const raw = t(`items.${key}.value`);
          return (
            <div key={key} className="flex flex-col-reverse border-t border-line pt-6">
              <dt className="mt-3 max-w-[26ch] text-[15px] leading-relaxed text-fg-soft">{t(`items.${key}.label`)}</dt>
              <dd className="m-0 flex items-baseline gap-2 font-display font-normal">
                <span
                  data-count={raw.replace(",", ".")}
                  className="text-[clamp(3rem,5.4vw,4.8rem)] leading-none tabular-nums"
                >
                  {raw}
                </span>
                <span className="text-xl text-fg-soft">{t(`items.${key}.unit`)}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-12 max-w-[70ch] text-xs leading-relaxed text-fg-soft">{t("source")}</p>
    </section>
  );
}
