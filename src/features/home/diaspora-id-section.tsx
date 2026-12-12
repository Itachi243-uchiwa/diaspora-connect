"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { signupStartAttributes } from "@/features/analytics/track";

gsap.registerPlugin(ScrollTrigger);

const STEPS = ["one", "two", "three"] as const;

/** La carte, objet de matière : bleu nuit profond, emblème et filets dorés, reflet mobile. */
function IdCard({
  cardRef,
  sheenRef,
}: {
  cardRef: React.RefObject<HTMLDivElement | null>;
  sheenRef: React.RefObject<HTMLDivElement | null>;
}) {
  const t = useTranslations("Home.id.card");
  return (
    <div className="[perspective:1400px]">
      <div
        ref={cardRef}
        role="img"
        aria-label={t("alt")}
        className="relative aspect-[1.586] w-[min(100%,460px)] [transform:rotateY(-24deg)_rotateX(14deg)] overflow-hidden rounded-[22px] bg-navy-900 text-white shadow-[0_40px_80px_-30px_rgb(4_12_34/0.65)] ring-1 ring-white/10 will-change-transform [transform-style:preserve-3d]"
      >
        {/* Reflet : une bande de lumière qui glisse avec la rotation. */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-white/[0.07] blur-xl"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.07]" />
        <svg aria-hidden="true" viewBox="0 0 460 290" className="absolute inset-0 h-full w-full" fill="none">
          <path d="M-20 250 C 120 220, 300 130, 480 20" stroke="#c4822b" strokeOpacity="0.45" strokeWidth="0.8" />
          <path d="M-20 270 C 140 240, 320 150, 480 50" stroke="#c4822b" strokeOpacity="0.2" strokeWidth="0.6" />
        </svg>
        <div aria-hidden="true" className="relative flex h-full flex-col justify-between p-6 sm:p-7">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <BrandMark size={40} tone="dark" />
              <span className="font-brand text-[11px] font-normal tracking-[0.32em] uppercase">{t("label")}</span>
            </div>
            {/* Puce : la matière d'une vraie carte. */}
            <div className="grid h-8 w-11 grid-cols-3 gap-px overflow-hidden rounded-md bg-gold/70 p-px">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} className="bg-gold-soft/80" />
              ))}
            </div>
          </div>
          <div>
            <p className="m-0 font-brand text-[clamp(1.4rem,3.4vw,1.9rem)] font-normal tracking-[0.12em] tabular-nums">
              DC-7K3Q9M
            </p>
            <div className="mt-4 flex items-end justify-between gap-4 text-[11px]">
              <div>
                <p className="m-0 text-sm text-white">{t("holder")}</p>
                <p className="m-0 mt-1 text-navy-300">{t("since")}</p>
              </div>
              <dl className="m-0 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-right">
                <dt className="text-navy-300">{t("residence")}</dt>
                <dd className="m-0">{t("residenceValue")}</dd>
                <dt className="text-navy-300">{t("intent")}</dt>
                <dd className="m-0">{t("intentValue")}</dd>
                <dt className="text-navy-300">{t("sector")}</dt>
                <dd className="m-0">{t("sectorValue")}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * FE-B05 — le Diaspora ID en trois étapes, avec le visuel de la carte et le bouton vers le
 * vrai parcours d'inscription.
 *
 * Sur grand écran, la section reste épinglée le temps du défilement : la carte pivote jusqu'à
 * se présenter de face, et les étapes s'allument une à une — c'est une vraie séquence.
 *
 * `intro` : la section ouvre la page Diaspora ID et en porte le titre.
 */
export function DiasporaIdSection({ intro }: { intro?: { title: string; lead: string } }) {
  const t = useTranslations("Home.id");
  const Title = intro ? "h1" : "h2";
  const section = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tween = gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3.2))),
          },
        })
        .fromTo(card.current, { rotateY: -32, rotateX: 18, z: -80 }, { rotateY: 6, rotateX: -4, z: 0, ease: "none" }, 0)
        .fromTo(sheen.current, { xPercent: 0 }, { xPercent: 420, ease: "none" }, 0);
      return () => tween.kill();
    });
    media.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      gsap.set(card.current, { rotateY: -10, rotateX: 6 });
      setStep(-1);
    });
    return () => media.revert();
  }, []);

  return (
    <section
      ref={section}
      aria-labelledby="diaspora-id-titre"
      className="relative lg:h-[160vh] motion-reduce:lg:h-auto"
    >
      <div
        className={cn(
          "container-page grid items-center gap-10 lg:sticky lg:top-0 lg:h-svh lg:grid-cols-2 lg:gap-16 lg:py-0",
          intro ? "py-12" : "py-16",
        )}
      >
        <div>
          <p className="m-0 text-sm text-accent">{t("kicker")}</p>
          <Title
            data-reveal={intro ? undefined : "rise"}
            id="diaspora-id-titre"
            className="mt-5 max-w-[16ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {intro?.title ?? t("title")}
          </Title>
          <p className="mt-6 max-w-[46ch] leading-relaxed text-fg-soft">{intro?.lead ?? t("lead")}</p>

          <ol className="m-0 mt-8 list-none space-y-6 p-0 lg:mt-10">
            {STEPS.map((key, index) => {
              const lit = step === -1 || index <= step;
              return (
                <li key={key} className="grid grid-cols-[2.5rem_1fr] gap-4">
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-full border font-display text-sm tabular-nums transition-colors duration-500",
                      lit ? "border-gold bg-gold text-navy-950" : "border-line text-fg-soft",
                    )}
                  >
                    {index + 1}
                  </span>
                  <div className={cn("transition-opacity duration-500", lit ? "opacity-100" : "opacity-45")}>
                    <h3 className="m-0 font-sans text-base font-semibold tracking-normal">{t(`steps.${key}.name`)}</h3>
                    <p className="m-0 mt-1 max-w-[44ch] text-[15px] leading-relaxed text-fg-soft">
                      {t(`steps.${key}.body`)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          <ButtonLink
            href="/inscription"
            className="mt-9 max-sm:w-full lg:mt-12"
            {...signupStartAttributes("diaspora-id")}
          >
            {t("cta")}
          </ButtonLink>
        </div>

        <figure className={cn("m-0 flex flex-col items-center lg:items-end", !intro && "max-lg:order-first")}>
          <IdCard cardRef={card} sheenRef={sheen} />
          {/* Pas de KYC dans ce projet : la carte ne doit jamais passer pour un document officiel. */}
          <figcaption className="mt-6 max-w-[40ch] text-center text-sm text-fg-soft lg:text-right">
            {t("notId")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
