"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Le positionnement de la charte, en quatre lignes qui s'allument au rythme du défilement,
 * puis la vision et la gouvernance. Sans animation, les lignes sont simplement pleines.
 */
export function Manifesto() {
  const t = useTranslations("Home.manifesto");
  const brand = useTranslations("Brand");
  const words = t("statement").split(" ");
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lineNodes = element.querySelectorAll("[data-line]");
      gsap.fromTo(
        lineNodes,
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: element.querySelector("[data-lines]"),
            start: "top 70%",
            end: "bottom 45%",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        element.querySelector("[data-photo]"),
        { scale: 1.14, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: element.querySelector("[data-frame]"),
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={root} aria-label={t("statement")} className="py-16 lg:py-36">
      <div data-lines className="container-page">
        {/* Une seule phrase, plein écran ; les mots s'allument au fil du défilement. */}
        <p
          aria-hidden="true"
          className="m-0 max-w-[22ch] font-display text-[clamp(2.4rem,6.4vw,6rem)] leading-[1.06] tracking-[-0.025em]"
        >
          {words.map((word, index) => (
            <span key={index} data-line>
              {word}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="container-page mt-24 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div data-frame data-reveal="mask" className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-sunken">
          <div data-photo className="absolute inset-0">
            <Image
              src="/images/engagement.jpg"
              alt={t("imageAlt")}
              fill
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div>
          <p className="m-0 max-w-[40ch] font-display text-[clamp(1.3rem,2vw,1.7rem)] leading-snug">{brand("motto")}</p>
        </div>
      </div>
    </section>
  );
}
