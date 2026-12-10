"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { FINALISTS } from "./event-spotlight";

gsap.registerPlugin(ScrollTrigger);

/**
 * Des visages, enfin : les finalistes de Pitch ton projet, sur un ruban qui avance avec le
 * défilement. Ce sont de vraies personnes, nommées, liées à la page Événements.
 */
export function FacesRibbon() {
  const t = useTranslations("Home.faces");
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = root.current;
    const row = track.current;
    if (!element || !row) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        row,
        { x: () => window.innerWidth * 0.25 },
        {
          x: () => -(row.scrollWidth - window.innerWidth * 0.75),
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        },
      );
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="visages-titre" className="overflow-hidden py-24 lg:py-32">
      <div className="container-page flex flex-wrap items-end justify-between gap-6">
        <h2
          id="visages-titre"
          data-reveal="rise"
          className="m-0 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
        >
          {t("title")}
        </h2>
        <Link href="/evenements" className="text-sm text-accent underline-offset-4 hover:underline">
          {t("cta")}
        </Link>
      </div>
      <ul
        ref={track}
        className="m-0 mt-14 flex w-max list-none gap-5 p-0 pl-[max(1.25rem,calc((100vw-1240px)/2+2rem))]"
      >
        {FINALISTS.map((finalist, index) => (
          <li key={finalist.file} className={index % 2 ? "mt-16" : ""}>
            <figure className="group m-0 w-[min(62vw,280px)]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-sunken">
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
                  {t("finalist")}, {finalist.province}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
