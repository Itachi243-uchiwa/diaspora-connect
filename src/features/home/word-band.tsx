"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { Fragment, useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Losange de la trame Kuba, en séparateur. */
function Diamond() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="mx-[0.35em] inline-block size-[0.28em] align-middle text-gold"
    >
      <path d="M10 0 20 10 10 20 0 10Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Les verbes de la diaspora, en grand, qui glissent au rythme du défilement : une ligne vers la
 * gauche, l'autre (au trait) vers la droite. Immobile sous « mouvement réduit ».
 */
export function WordBand() {
  const t = useTranslations("Home.band");
  const words = t.raw("words") as string[];
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const rows = element.querySelectorAll<HTMLElement>("[data-row]");
      const trigger = { trigger: element, start: "top bottom", end: "bottom top", scrub: 0.4 };
      gsap.fromTo(rows[0], { xPercent: 0 }, { xPercent: -28, ease: "none", scrollTrigger: trigger });
      gsap.fromTo(rows[1], { xPercent: -28 }, { xPercent: 0, ease: "none", scrollTrigger: trigger });
    });
    return () => media.revert();
  }, []);

  const line = (outline: boolean) =>
    [...words, ...words].map((word, index) => (
      <Fragment key={index}>
        <span
          className={outline ? "text-transparent [-webkit-text-stroke:1px_var(--color-fg)]" : index % 2 ? "italic" : ""}
        >
          {word}
        </span>
        <Diamond />
      </Fragment>
    ));

  return (
    <section ref={root} aria-label={words.join(", ")} className="overflow-hidden py-16 lg:py-24">
      <div
        aria-hidden="true"
        className="font-display text-[clamp(3.2rem,9vw,8.5rem)] leading-[1.08] tracking-[-0.03em] whitespace-nowrap"
      >
        <div data-row>{line(false)}</div>
        <div data-row className="opacity-60">
          {line(true)}
        </div>
      </div>
    </section>
  );
}
