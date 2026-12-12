import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Icon, Losange } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { FINALISTS, PITCH_PATH, PRIZES, SOURCES, STEPS, WINNER } from "./pitch";

const portrait = (file: string) => `/images/pitch/${file}-portrait.jpg`;

/** La lauréate, d'abord : c'est le résultat que l'on vient chercher. Toujours sombre. */
export async function PitchWinner() {
  const t = await getTranslations("Pitch.winner");
  return (
    <section aria-labelledby="laureate" className="container-page">
      <div className="dark relative overflow-hidden rounded-[30px] bg-navy-900 text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.1]" />
        <div className="relative grid items-center gap-6 p-6 sm:grid-cols-[auto_1fr] sm:gap-12 sm:p-12 lg:px-16">
          <div className="w-44 overflow-hidden rounded-[22px] ring-2 ring-gold">
            <Image
              src={portrait(WINNER.file)}
              alt={t("alt", { name: WINNER.name })}
              width={176}
              height={235}
              preload
              className="aspect-[3/4] h-auto w-full object-cover"
            />
          </div>
          <div>
            <p className="m-0 text-gold-soft">{t("label")}</p>
            <h2 id="laureate" className="mt-3 mb-0 max-w-[16ch] text-[clamp(2rem,4vw,3.4rem)] leading-[1.05]">
              {WINNER.name}
            </h2>
            <p className="mt-5 mb-0 max-w-[56ch] leading-relaxed text-navy-200">
              {t("body", { province: WINNER.province })}
            </p>
            <ul className="m-0 mt-7 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 font-display text-xl">
              <li className="flex items-center gap-3">
                <Icon name="money" className="text-gold-soft" />
                {t("prize")}
              </li>
              <li className="flex items-center gap-3">
                <Icon name="truck" className="text-gold-soft" />
                {t("vehicle")}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Le déroulé : quatre étapes sur un fil d'or, du lancement à la finale. */
export async function PitchSteps() {
  const t = await getTranslations("Pitch.steps");
  return (
    <section aria-labelledby="deroule" className="container-page py-16 lg:py-32">
      <h2 id="deroule" className="m-0 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08]">
        {t("title")}
      </h2>
      <ol className="m-0 mt-9 grid list-none p-0 lg:mt-14 lg:grid-cols-4">
        {STEPS.map(({ key, icon }, index) => (
          <li
            key={key}
            className={cn(
              "relative grid grid-cols-[3.5rem_1fr] gap-x-5 pb-8 lg:block lg:pr-8 lg:pb-0",
              // Le fil relie une étape à la suivante : la dernière n'en a pas.
              index < STEPS.length - 1 &&
                "before:absolute before:top-7 before:left-7 before:h-full before:w-px before:bg-gold lg:before:h-px lg:before:w-full",
            )}
          >
            <span className="relative bg-canvas lg:inline-block lg:pr-3">
              <Losange active={index === STEPS.length - 1} className="size-14">
                <Icon name={icon} />
              </Losange>
            </span>
            <div className="lg:mt-6">
              <p className="m-0 text-sm text-accent">{t(`items.${key}.date`)}</p>
              <h3 className="mt-2 mb-0 text-2xl">{t(`items.${key}.name`)}</h3>
              <p className="mt-3 mb-0 max-w-[40ch] leading-relaxed text-fg-soft">{t(`items.${key}.body`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Le palmarès : un losange par projet financé, 200 en tout. */
export async function PitchPrizes() {
  const t = await getTranslations("Pitch.prizes");
  const format = await getFormatter();
  return (
    <section aria-labelledby="palmares" className="dark bg-navy-950 py-16 text-white lg:py-32">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="palmares" className="m-0 max-w-[16ch] text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08]">
            {t("title")}
          </h2>
          <p className="m-0 max-w-[40ch] leading-relaxed text-navy-200">{t("lead")}</p>
        </div>
        <ul className="m-0 mt-9 list-none border-t border-white/15 p-0 lg:mt-14">
          {PRIZES.map((prize) => (
            <li
              key={prize.key}
              className="grid items-center gap-x-10 gap-y-3 border-b border-white/15 py-5 lg:grid-cols-[17rem_1fr_9rem] lg:py-6"
            >
              <div>
                <p className={cn("m-0 font-display", prize.key === "grand" ? "text-3xl text-gold-soft" : "text-2xl")}>
                  {"amount" in prize ? t("amount", { amount: format.number(prize.amount) }) : t(`${prize.key}.name`)}
                </p>
                {"amount" in prize ? null : (
                  <p className="mt-1 mb-0 text-sm text-navy-200">{t(`${prize.key}.detail`)}</p>
                )}
              </div>
              <div aria-hidden="true" className="flex flex-wrap gap-1">
                {Array.from({ length: prize.winners }, (_, index) => (
                  <span
                    key={index}
                    className={cn(
                      "clip-losange",
                      prize.key === "grand"
                        ? "size-10 bg-gold"
                        : prize.key === "finalists"
                          ? "size-6 bg-gold"
                          : "size-4",
                      "amount" in prize && "bg-gold-deep",
                    )}
                  />
                ))}
              </div>
              <p className="m-0 text-navy-200 lg:text-right">
                {t(prize.key === "finalists" ? "finalists.count" : "winners", { count: prize.winners })}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Les cinq autres finalistes. */
export async function PitchFinalists() {
  const t = await getTranslations("Pitch.finalists");
  return (
    <section aria-labelledby="finalistes" className="container-page pt-16 lg:pt-32">
      <h2 id="finalistes" className="m-0 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08]">
        {t("title")}
      </h2>
      <p className="mt-5 mb-0 max-w-[58ch] leading-relaxed text-fg-soft">{t("lead")}</p>
      <ul className="m-0 mt-8 list-none max-lg:swipe max-lg:py-0 lg:mt-12 lg:grid lg:grid-cols-5 lg:gap-5 lg:p-0">
        {FINALISTS.map((finalist, index) => (
          <li
            key={finalist.file}
            className="max-lg:w-[39vw] max-lg:max-w-[200px]"
            data-reveal="rise"
            style={{ "--delay": `${index * 80}ms` } as CSSProperties}
          >
            <figure className="m-0">
              <Image
                src={portrait(finalist.file)}
                alt=""
                width={150}
                height={203}
                sizes="(min-width: 1024px) 220px, 45vw"
                className="aspect-[3/4] h-auto w-full rounded-[22px] object-cover"
              />
              <figcaption className="mt-4">
                <span className="block font-display text-xl leading-tight">{finalist.name}</span>
                <span className="mt-1 block text-sm text-fg-soft">{finalist.province}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** D'où viennent ces informations, et où aller ensuite. */
export async function PitchSources() {
  const t = await getTranslations("Pitch.sources");
  return (
    <section aria-labelledby="sources" className="container-page py-16 lg:py-32">
      <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 id="sources" className="m-0 text-2xl">
            {t("title")}
          </h2>
          <a
            href="https://www.pitchtonprojet.com"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: "quiet" }, "mt-6")}
          >
            {t("site")}
          </a>
        </div>
        <ul className="m-0 grid list-none gap-4 p-0">
          {SOURCES.map(({ key, url }) => (
            <li key={key}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-4">
                {t(`items.${key}`)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Dans la liste des événements : le résultat en une image, et le chemin vers la page. */
export async function PitchCard() {
  const t = await getTranslations("Pitch");
  return (
    <article className="dark relative overflow-hidden rounded-[30px] bg-navy-900 text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.1]" />
      <div className="relative grid items-center gap-8 p-6 sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:p-16">
        <div>
          <Image src="/images/pitch/logo.png" alt="" width={117} height={76} className="h-14 w-auto" />
          <p className="mt-8 mb-0 text-sm text-gold-soft">{t("card.date")}</p>
          <h2 className="mt-3 mb-0 text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08]">{t("title")}</h2>
          <p className="mt-5 mb-0 max-w-[50ch] leading-relaxed text-navy-200">
            {t("card.body", { name: WINNER.name })}
          </p>
          <ButtonLink href={PITCH_PATH} className="mt-8">
            {t("card.cta")}
          </ButtonLink>
        </div>
        {/* Les six finalistes, la lauréate devant. */}
        <ul aria-hidden="true" className="m-0 grid list-none grid-cols-3 gap-3 p-0">
          {[WINNER, ...FINALISTS].map((person) => (
            <li
              key={person.file}
              className={cn("overflow-hidden rounded-2xl", person.file === WINNER.file && "ring-2 ring-gold")}
            >
              <Image
                src={portrait(person.file)}
                alt=""
                width={150}
                height={203}
                className="aspect-[3/4] h-auto w-full object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
