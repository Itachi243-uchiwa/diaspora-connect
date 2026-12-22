import Image from "next/image";
import { getFormatter, getTranslations } from "next-intl/server";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { FINALISTS, PITCH_PATH, PRIZES, SOURCES, STEPS, WINNER } from "./pitch";

const portrait = (file: string) => `/images/pitch/${file}-portrait.jpg`;

/** La lauréate, d'abord : c'est le résultat que l'on vient chercher. */
export async function PitchWinner() {
  const t = await getTranslations("Pitch.winner");
  return (
    <section aria-labelledby="laureate" className="flat-sun">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-12 lg:py-16">
        <Image
          src={portrait(WINNER.file)}
          alt={t("alt", { name: WINNER.name })}
          width={176}
          height={235}
          preload
          className="aspect-square h-auto w-52 rounded-full border-8 border-white object-cover object-top lg:w-80"
        />
        <div>
          <h2 id="laureate" className="m-0 max-w-[16ch] title-section">
            {WINNER.name}
          </h2>
          <p className="mt-4 mb-0 text-xl font-semibold">{t("label")}</p>
          <p className="mt-4 mb-0 max-w-[56ch] text-lg leading-relaxed text-fg-soft">
            {t("body", { province: WINNER.province })}
          </p>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 text-lg font-bold">
            <li className="flex items-center gap-3">
              <Icon name="money" />
              {t("prize")}
            </li>
            <li className="flex items-center gap-3">
              <Icon name="truck" />
              {t("vehicle")}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Le déroulé : quatre étapes datées, du lancement à la finale. */
export async function PitchSteps() {
  const t = await getTranslations("Pitch.steps");
  return (
    <section aria-labelledby="deroule" className="container-page py-16 lg:py-28">
      <h2 id="deroule" className="m-0 title-section">
        {t("title")}
      </h2>
      <ol className="m-0 mt-10 grid list-none gap-8 p-0 sm:grid-cols-2 lg:mt-14 xl:grid-cols-4">
        {STEPS.map(({ key }) => (
          <li key={key} className="border-t-4 border-fg pt-5">
            <p className="m-0 text-fg-soft">{t(`items.${key}.date`)}</p>
            <h3 className="mt-2 mb-0 text-2xl">{t(`items.${key}.name`)}</h3>
            <p className="mt-3 mb-0 max-w-[44ch] leading-relaxed text-fg-soft">{t(`items.${key}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Le palmarès : un rond par projet financé, 200 en tout. */
export async function PitchPrizes() {
  const t = await getTranslations("Pitch.prizes");
  const format = await getFormatter();
  return (
    <section aria-labelledby="palmares" className="bg-sunken">
      <div className="container-page py-16 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16">
          <h2 id="palmares" className="m-0 max-w-[16ch] title-section">
            {t("title")}
          </h2>
          <p className="m-0 max-w-[46ch] leading-relaxed text-fg-soft">{t("lead")}</p>
        </div>
        <ul className="m-0 mt-10 list-none border-t border-line p-0 lg:mt-14">
          {PRIZES.map((prize) => (
            <li
              key={prize.key}
              className="grid items-center gap-x-10 gap-y-3 border-b border-line py-5 lg:grid-cols-[17rem_1fr_9rem]"
            >
              <div>
                <p className="m-0 text-2xl font-bold tracking-[-0.02em]">
                  {"amount" in prize ? t("amount", { amount: format.number(prize.amount) }) : t(`${prize.key}.name`)}
                </p>
                {"amount" in prize ? null : (
                  <p className="mt-1 mb-0 text-sm text-fg-soft">{t(`${prize.key}.detail`)}</p>
                )}
              </div>
              <div aria-hidden="true" className="flex flex-wrap gap-1">
                {Array.from({ length: prize.winners }, (_, index) => (
                  <span
                    key={index}
                    className={cn(
                      "size-4 rounded-full",
                      prize.key === "grand" ? "bg-flame" : prize.key === "finalists" ? "bg-sun" : "bg-sky",
                    )}
                  />
                ))}
              </div>
              <p className="m-0 text-fg-soft lg:text-right">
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
    <section aria-labelledby="finalistes" className="container-page pt-16 lg:pt-28">
      <h2 id="finalistes" className="m-0 title-section">
        {t("title")}
      </h2>
      <p className="mt-5 mb-0 max-w-[58ch] leading-relaxed text-fg-soft">{t("lead")}</p>
      <ul className="m-0 mt-8 list-none max-lg:swipe max-lg:py-0 lg:mt-12 lg:grid lg:grid-cols-5 lg:gap-8 lg:p-0">
        {FINALISTS.map((finalist) => (
          <li key={finalist.file} className="max-lg:w-[39vw] max-lg:max-w-[200px]">
            <figure className="m-0">
              <Image
                src={portrait(finalist.file)}
                alt=""
                width={150}
                height={203}
                sizes="(min-width: 1024px) 220px, 45vw"
                className="aspect-square h-auto w-full rounded-full border-8 border-sun object-cover object-top"
              />
              <figcaption className="py-4 text-center">
                <span className="block text-lg leading-tight font-bold">{finalist.name}</span>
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
    <section aria-labelledby="sources" className="container-page py-16 lg:py-28">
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

/** Dans la liste des événements : le résultat, les six visages, et le chemin vers la page. */
export async function PitchCard() {
  const t = await getTranslations("Pitch");
  return (
    <article className="page-grid">
      <div className="col-[content] flex flex-col items-start justify-center py-14 lg:col-[2/8] lg:py-24 lg:pr-16">
        <p className="m-0 font-semibold text-fg-soft">{t("card.date")}</p>
        <h2 className="mt-3 mb-0 title-section">{t("title")}</h2>
        <p className="mt-5 mb-0 max-w-[50ch] text-lg leading-relaxed text-fg-soft">
          {t("card.body", { name: WINNER.name })}
        </p>
        <ButtonLink href={PITCH_PATH} className="mt-8">
          {t("card.cta")}
        </ButtonLink>
      </div>
      <ul
        aria-hidden="true"
        className="col-[full] m-0 grid list-none grid-cols-3 content-center gap-4 flat-sky p-6 lg:col-[8/full-end] lg:gap-7 lg:p-12"
      >
        {[WINNER, ...FINALISTS].map((person) => (
          <li key={person.file}>
            <Image
              src={portrait(person.file)}
              alt=""
              width={150}
              height={203}
              className="aspect-square h-auto w-full rounded-full border-6 border-white object-cover object-top"
            />
          </li>
        ))}
      </ul>
    </article>
  );
}
