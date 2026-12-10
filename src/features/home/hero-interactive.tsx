"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";
import { DIASPORA_CITIES, INTENTS, type CityId, type Intent } from "./diaspora-cities";
import { GlobeStage } from "./globe/globe-stage";

gsap.registerPlugin(ScrollTrigger);

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

type City = CityId | "elsewhere";

/** Un choix au fil de la phrase : un vrai <select>, habillé comme un mot souligné d'or. */
function InlineSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <span className="relative inline-block">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="cursor-pointer appearance-none rounded-none border-0 border-b border-gold bg-transparent py-0.5 pr-7 pl-0 font-display text-[inherit] text-fg transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-canvas text-base text-fg">
            {option.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-1 size-3 -translate-y-1/2 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
      </svg>
    </span>
  );
}

/**
 * Le hero comme une phrase à compléter : « Je vis à … et je veux … en RDC. » Le fil d'or de
 * la ville choisie s'allume vers Kinshasa ; le bouton d'inscription emporte le pays et
 * l'intention, que le profil Diaspora ID demande justement.
 */
export function HeroInteractive({ children }: { children: ReactNode }) {
  const t = useTranslations("Home.hero");
  const [city, setCity] = useState<City>("brussels");
  const [intent, setIntent] = useState<Intent>("business");
  // Tant que le visiteur n'a rien choisi, tous les fils vivent ; ensuite, seul le sien.
  const [touched, setTouched] = useState(false);

  const globe = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  // En quittant le hero, le globe s'avance et tourne, le texte s'efface vers le haut.
  useEffect(() => {
    const section = globe.current?.closest("section");
    if (!section) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = { trigger: section, start: "top top", end: "bottom top", scrub: 0.6 };
      gsap.to(globe.current, { scale: 1.35, yPercent: 12, rotate: -8, ease: "none", scrollTrigger: trigger });
      gsap.to(content.current, { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: trigger });
    });
    return () => media.revert();
  }, []);

  const cityIndex = DIASPORA_CITIES.findIndex((candidate) => candidate.id === city);
  const country = cityIndex >= 0 ? DIASPORA_CITIES[cityIndex].country : undefined;

  return (
    <>
      <div
        ref={globe}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(100svh,960px)] opacity-35 lg:left-[47%] lg:opacity-100"
      >
        <div className="absolute inset-0 translate-y-[30%] scale-[1.2] lg:translate-x-[7%] lg:translate-y-0 lg:scale-100">
          <GlobeStage focus={touched && cityIndex >= 0 ? cityIndex : null} />
        </div>
        <p className="sr-only">{t("globe")}</p>
      </div>

      <div
        ref={content}
        className="container-page flex min-h-[min(calc(100svh-72px),888px)] flex-col justify-center pt-16 pb-16 lg:pb-24"
      >
        {children}

        <p
          className="mt-10 max-w-[30ch] settle font-display text-[clamp(1.3rem,2.1vw,1.75rem)] leading-[1.6] text-fg-soft"
          style={delay(560)}
        >
          {t("livePrefix")}{" "}
          <InlineSelect<City>
            label={t("cityLabel")}
            value={city}
            onChange={(value) => {
              setCity(value);
              setTouched(true);
            }}
            options={[
              ...DIASPORA_CITIES.map((candidate) => ({ value: candidate.id, label: t(`cities.${candidate.id}`) })),
              { value: "elsewhere", label: t("cities.elsewhere") },
            ]}
          />{" "}
          {t("wantPrefix")}{" "}
          <InlineSelect<Intent>
            label={t("intentLabel")}
            value={intent}
            onChange={(value) => {
              setIntent(value);
              setTouched(true);
            }}
            options={INTENTS.map((candidate) => ({ value: candidate, label: t(`intents.${candidate}`) }))}
          />{" "}
          {t("suffix")}
        </p>

        <div className="mt-10 flex settle flex-wrap gap-3" style={delay(720)}>
          <ButtonLink
            href={{ pathname: "/inscription", query: { intention: intent, ...(country ? { pays: country } : {}) } }}
            {...signupStartAttributes("hero")}
          >
            {t("primary")}
          </ButtonLink>
          <a href={`#parcours-${intent}`} className={buttonClasses({ variant: "quiet" })}>
            {t("secondary")}
          </a>
        </div>

        <p className="mt-12 max-w-md settle text-sm text-fg-soft" style={delay(860)}>
          {t("institution")}
        </p>
      </div>
    </>
  );
}
