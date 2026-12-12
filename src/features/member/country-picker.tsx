"use client";

import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icons";
import type { Question } from "./types";

// Principaux pays de résidence de la diaspora, montrés sans rien taper.
const FREQUENT = ["BE", "FR", "GB", "DE", "CA", "US", "ZA", "AO", "CG", "CD"];
const MAX_RESULTS = 12;

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Choix d'un pays parmi 249 : les plus fréquents d'abord, les autres en tapant quelques lettres. */
export function CountryPicker({
  options,
  value,
  onChange,
}: {
  options: Question["options"];
  value?: string;
  onChange: (code: string) => void;
}) {
  const t = useTranslations("Member.questionnaire");
  const [query, setQuery] = useState("");
  // Le pays proposé au départ reste en tête, même s'il n'est pas dans la liste courte.
  const [initial] = useState(value);

  const shown = useMemo(() => {
    const wanted = plain(query.trim());
    if (wanted) {
      const starts = options.filter((option) => plain(option.label).startsWith(wanted));
      const contains = options.filter((option) => !starts.includes(option) && plain(option.label).includes(wanted));
      return [...starts, ...contains].slice(0, MAX_RESULTS);
    }
    return [...new Set([initial, ...FREQUENT])].flatMap((code) => options.find((option) => option.code === code) ?? []);
  }, [options, query, initial]);

  return (
    <div>
      <label className="relative block max-w-md">
        <span className="sr-only">{t("searchCountry")}</span>
        <Icon
          name="search"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-accent"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchCountry")}
          autoComplete="off"
          className="h-14 w-full rounded-pill border border-line bg-raised pr-5 pl-12 text-base text-fg placeholder:text-fg-soft focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
        />
      </label>
      <div role="group" aria-labelledby="question" className="mt-6 flex flex-wrap gap-3">
        {shown.map((option, index) => {
          const active = option.code === value;
          return (
            <button
              key={option.code}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.code)}
              style={{ "--delay": `${index * 25}ms` } as React.CSSProperties}
              className={cn(
                "flex h-12 tile-in items-center gap-3 rounded-pill border pr-5 pl-2 text-[15px] transition-colors duration-300",
                active ? "border-gold bg-gold text-navy-950" : "border-line bg-raised hover:border-gold",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 place-items-center rounded-full text-[11px] font-semibold",
                  active ? "bg-navy-950 text-gold-soft" : "bg-gold/15 text-accent",
                )}
              >
                {active ? <Icon name="check" className="size-4" /> : option.code}
              </span>
              {option.label}
            </button>
          );
        })}
        {shown.length === 0 ? (
          <p role="status" className="m-0 text-fg-soft">
            {t("noCountry")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
