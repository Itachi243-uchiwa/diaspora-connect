"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { chooseCity, useCityChoice, type City } from "@/features/voyage/city-choice";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { signupStartAttributes } from "@/features/analytics/track";
import { DIASPORA_CITIES, INTENTS, type Intent } from "./diaspora-cities";

/** Un choix au fil de la phrase : un vrai <select>, habillé comme un mot souligné. */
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
        className="[field-sizing:content] max-w-full cursor-pointer appearance-none rounded-none border-0 border-b-3 border-fg bg-transparent py-0.5 pr-8 pl-0 font-bold text-[inherit] text-fg"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-white text-base font-normal text-navy-900">
            {option.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-1 size-4 -translate-y-1/2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
      </svg>
    </span>
  );
}

/**
 * « Je vis à … et je veux … en RDC. » Le bouton d'inscription emporte le pays et l'intention, que le
 * profil Diaspora ID demande justement.
 */
export function HeroSentence() {
  const t = useTranslations("Home.hero");
  const city = useCityChoice() ?? "brussels";
  const [intent, setIntent] = useState<Intent>("business");
  const country = DIASPORA_CITIES.find((candidate) => candidate.id === city)?.country;

  return (
    <>
      <p className="mt-6 mb-0 max-w-[30ch] text-[clamp(1.2rem,1.7vw,1.6rem)] leading-[1.7] font-medium lg:mt-9">
        {t("livePrefix")}{" "}
        <InlineSelect<City>
          label={t("cityLabel")}
          value={city}
          onChange={chooseCity}
          options={[
            ...DIASPORA_CITIES.map((candidate) => ({ value: candidate.id, label: t(`cities.${candidate.id}`) })),
            { value: "elsewhere", label: t("cities.elsewhere") },
          ]}
        />{" "}
        {t("wantPrefix")}{" "}
        <InlineSelect<Intent>
          label={t("intentLabel")}
          value={intent}
          onChange={setIntent}
          options={INTENTS.map((candidate) => ({ value: candidate, label: t(`intents.${candidate}`) }))}
        />{" "}
        {t("suffix")}
      </p>
      <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
        <ButtonLink
          href={{ pathname: "/inscription", query: { intention: intent, ...(country ? { pays: country } : {}) } }}
          {...signupStartAttributes("hero")}
        >
          {t("primary")}
        </ButtonLink>
        <a href={`#parcours-${intent}`} className={buttonClasses({ variant: "quiet" }, "border-fg max-lg:hidden")}>
          {t("secondary")}
        </a>
      </div>
    </>
  );
}
