"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, type CSSProperties } from "react";
import { useCityChoice } from "@/features/voyage/city-choice";
import { ease, KINSHASA, mix, span, type Globe } from "@/features/voyage/globe";
import { createGlobe } from "@/features/voyage/globe-spot";
import { Cloud } from "@/features/voyage/shapes";
import { pinned, prefersCalm, useScene } from "@/features/voyage/use-scene";
import { cn } from "@/lib/cn";
import { DIASPORA_CITIES, type Intent } from "./diaspora-cities";
import { HeroSentence } from "./hero-sentence";

const CLOUDS = [
  { from: -90, to: 110, className: "top-[8%] w-[62vw]" },
  { from: 110, to: -90, className: "top-[34%] w-[80vw]" },
  { from: -110, to: 100, className: "top-[62%] w-[70vw]" },
  { from: 120, to: -110, className: "top-[74%] w-[58vw]" },
];

const CHIPS: { intent: Intent; src: string; className: string }[] = [
  { intent: "business", src: "/images/entreprendre.jpg", className: "top-[21%] left-[51%]" },
  { intent: "study", src: "/images/etudier.jpg", className: "top-[31%] right-[3%]" },
  { intent: "job", src: "/images/emploi.jpg", className: "right-[4%] bottom-[17%]" },
  { intent: "project", src: "/images/projet.jpg", className: "bottom-[11%] left-[53%]" },
];

function show(element: HTMLElement | null, opacity: number, shift: number) {
  if (!element) return;
  element.style.opacity = String(opacity);
  element.style.transform = `translateY(${shift}px)`;
  element.style.visibility = opacity < 0.01 ? "hidden" : "visible";
}

type Texts = {
  lines: string[];
  welcome: string;
  welcomeGloss: string;
  roots: string;
  future: string;
  credit: string;
};

/** Le globe au repos : à droite du titre, ou sous le texte sur téléphone. Jamais plus large que sa place. */
function openingView() {
  const narrow = window.innerWidth < 1024;
  return {
    x: narrow ? 0.5 : 0.73,
    y: narrow ? 0.88 : 0.55,
    r: Math.min(narrow ? 0.27 : 0.4, ((narrow ? 0.56 : 0.255) * window.innerWidth) / window.innerHeight),
    sun: true,
  };
}

/**
 * La section est plus haute que l'écran, son contenu reste épinglé : en défilant, on plonge vers la
 * RDC, on traverse les nuages, on arrive au-dessus du boulevard du 30 Juin. Sans mouvement demandé,
 * elle reprend la hauteur de l'écran et seul le globe reste, immobile.
 */
export function HeroVoyage({ lines, welcome, welcomeGloss, roots, future, credit }: Texts) {
  const journeys = useTranslations("Home.journeys");
  const choice = useCityChoice();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const globe = useRef<Globe | null>(null);
  const center = useRef({ lat: 16, lon: 6 });
  const opening = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLUListElement>(null);
  const clouds = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLParagraphElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const arrival = useRef<HTMLDivElement>(null);
  const city = DIASPORA_CITIES.find((candidate) => candidate.id === choice);

  useEffect(() => {
    let gone = false;
    if (canvas.current)
      void createGlobe(canvas.current).then((created) => {
        if (gone) return created.destroy();
        globe.current = created;
        if (prefersCalm()) created.draw(1, { ...openingView(), lat: 16, lon: 6 });
      });
    return () => {
      gone = true;
      globe.current?.destroy();
      globe.current = null;
    };
  }, []);

  useScene(section, (element, now) => {
    const p = pinned(element);
    const dive = ease(span(p, 0.08, 0.56));
    const start = openingView();

    // La ville choisie et Kinshasa se partagent le centre du globe.
    const target = city
      ? { lat: (city.lat + KINSHASA.lat) / 2, lon: (city.lon + KINSHASA.lon) / 2 }
      : { lat: 16, lon: 6 + Math.sin(now / 5200) * 13 };
    center.current.lat += (target.lat - center.current.lat) * 0.05;
    center.current.lon += (target.lon - center.current.lon) * 0.05;
    if (p < 0.8)
      globe.current?.draw(
        now,
        {
          x: mix(start.x, 0.5, dive),
          y: mix(start.y, 0.5, dive),
          r: mix(start.r, 2.4, dive * dive),
          lat: mix(center.current.lat, KINSHASA.lat, dive),
          lon: mix(center.current.lon, KINSHASA.lon, dive),
          sun: true,
        },
        city?.id,
      );

    const leave = span(p, 0.05, 0.16);
    show(opening.current, 1 - leave, -120 * leave);
    show(chips.current, 1 - leave, 60 * leave);
    const pass = span(p, 0.26, 0.74);
    [...(clouds.current?.children ?? [])].forEach((cloud, index) => {
      const { from, to } = CLOUDS[index];
      (cloud as HTMLElement).style.transform = `translateX(${mix(from, to, pass)}vw) scale(${1 + pass * 0.9})`;
    });
    if (clouds.current) clouds.current.style.visibility = pass > 0 && pass < 1 ? "visible" : "hidden";
    if (strip.current) {
      // Le bandeau traverse l'écran, il ne se fond pas.
      const slide = mix(-110, 0, ease(span(p, 0.2, 0.32))) + mix(0, 110, ease(span(p, 0.42, 0.54)));
      strip.current.style.transform = `translateX(${slide}%) rotate(-2deg)`;
      strip.current.style.visibility = Math.abs(slide) < 109 ? "visible" : "hidden";
    }
    if (photo.current) {
      photo.current.style.clipPath = `circle(${ease(span(p, 0.5, 0.74)) * 76}% at 50% 50%)`;
      photo.current.style.setProperty("--zoom", String(mix(1.5, 1.02, span(p, 0.5, 1))));
    }
    const landed = ease(span(p, 0.72, 0.86));
    show(arrival.current, landed, 160 * (1 - landed));
  });

  return (
    <section
      ref={section}
      className="relative -mt-[var(--header)] flat-sky motion-safe:h-[400svh] lg:motion-safe:h-[460svh]"
    >
      <div className="sticky top-0 h-svh min-h-[600px] overflow-clip">
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full cursor-grab touch-pan-y" />

        <div
          ref={photo}
          className="pointer-events-none absolute inset-0 [clip-path:circle(0)] motion-reduce:hidden"
          aria-hidden="true"
        >
          <Image
            src="/images/kinshasa-boulevard-30-juin.jpg"
            alt=""
            fill
            sizes="100vw"
            className="[transform:scale(var(--zoom,1.5))] object-cover"
          />
        </div>
        <div ref={clouds} aria-hidden="true" className="invisible motion-reduce:hidden">
          {CLOUDS.map(({ className, from }) => (
            <div
              key={className}
              className={cn("pointer-events-none absolute left-1/2 -ml-[35vw]", className)}
              style={{ transform: `translateX(${from}vw)` }}
            >
              <Cloud className="w-full" />
            </div>
          ))}
        </div>

        <div
          ref={opening}
          className="pointer-events-none absolute inset-x-0 top-0 container-page pt-[calc(var(--header)+1.25rem)] lg:flex lg:h-full lg:flex-col lg:justify-center lg:pt-[var(--header)] lg:pb-8 [&_a]:pointer-events-auto [&_select]:pointer-events-auto"
        >
          <p className="m-0 text-base lg:text-lg">
            <span lang="ln" className="font-bold">
              {welcome}
            </span>
            <span className="ml-2">{welcomeGloss}</span>
          </p>
          <h1 className="mt-4 mb-0 text-[clamp(3.2rem,min(6.7vw,13.5svh),6.4rem)] leading-[0.95] tracking-[-0.03em] lg:mt-6">
            {lines.map((line, index) => (
              <span key={line} className="-mb-[0.14em] block overflow-clip pb-[0.18em]">
                <span className="block origin-left line-up" style={{ "--delay": `${index * 0.12}s` } as CSSProperties}>
                  {line}{" "}
                </span>
              </span>
            ))}
          </h1>
          <HeroSentence />
        </div>

        <ul ref={chips} className="pointer-events-none absolute inset-0 m-0 hidden list-none p-0 xl:block">
          {CHIPS.map(({ intent, src, className }, index) => (
            <li key={intent} className={cn("pointer-events-auto absolute", className)}>
              <a
                href={`#parcours-${intent}`}
                className="flex float items-center gap-3 rounded-full bg-white py-2 pr-6 pl-2 font-semibold text-navy-900 no-underline shadow-[0_12px_0_-4px_rgb(8_29_72/0.18)] transition-colors hover:bg-sun"
                style={{ "--delay": `${index * -1.3}s` } as CSSProperties}
              >
                <Image src={src} alt="" width={96} height={96} className="size-12 rounded-full object-cover" />
                {journeys(`items.${intent}.name`)}
              </a>
            </li>
          ))}
        </ul>

        <p
          ref={strip}
          className="invisible absolute inset-x-[-3vw] bottom-[16%] m-0 bg-sun py-5 text-center font-display text-[clamp(2.3rem,6.4vw,6.2rem)] leading-tight tracking-[-0.02em] motion-reduce:hidden"
        >
          {roots}
        </p>
        <div
          ref={arrival}
          className="absolute bottom-0 left-0 max-w-[min(100%,860px)] rounded-tr-[44px] flat-flame px-5 pt-8 pb-8 opacity-0 motion-reduce:hidden sm:px-12 lg:pt-12 lg:pr-20 lg:pb-12 lg:pl-[max(2rem,calc((100vw-1256px)/2))]"
        >
          <p className="m-0 font-display text-[clamp(2.4rem,5.4vw,5.2rem)] leading-[0.98] tracking-[-0.02em]">
            {future}
          </p>
          <p className="mt-5 mb-0 text-xs">{credit}</p>
        </div>
      </div>
    </section>
  );
}
