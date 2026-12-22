"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icons";
import type { Question } from "./types";

/**
 * Carte schématique des 26 provinces : une brique chacune, à sa place les unes par rapport aux autres,
 * toutes de la même taille donc toutes faciles à toucher (Kinshasa comme la Tshopo). Colonne et rangée
 * comptent en demi-briques, un rang sur deux décalé comme un mur.
 */
const PLACES: Record<string, [column: number, row: number]> = {
  "CD-SU": [3, 0],
  "CD-NU": [5, 0],
  "CD-MO": [4, 1],
  "CD-BU": [6, 1],
  "CD-HU": [8, 1],
  "CD-IT": [10, 1],
  "CD-EQ": [3, 2],
  "CD-TU": [5, 2],
  "CD-TO": [7, 2],
  "CD-NK": [9, 2],
  "CD-MN": [2, 3],
  "CD-KS": [4, 3],
  "CD-SA": [6, 3],
  "CD-MA": [8, 3],
  "CD-SK": [10, 3],
  "CD-KN": [1, 4],
  "CD-KL": [3, 4],
  "CD-KC": [5, 4],
  "CD-LO": [7, 4],
  "CD-TA": [9, 4],
  "CD-BC": [0, 5],
  "CD-KG": [2, 5],
  "CD-KE": [6, 5],
  "CD-HL": [8, 5],
  "CD-LU": [7, 6],
  "CD-HK": [9, 6],
};
const COLUMNS = 12;
const ROWS = 7;

const onMap = (option: { code: string }) => option.code in PLACES;

export function ProvinceMap({
  options,
  value,
  onChange,
}: {
  options: Question["options"];
  value?: string;
  onChange: (code: string) => void;
}) {
  const t = useTranslations("Member.questionnaire");
  const [hovered, setHovered] = useState<string>();
  const shown = options.find((option) => option.code === (hovered ?? value));

  return (
    <div>
      <div role="group" aria-labelledby="question" className="relative aspect-[12/7] w-full max-w-[680px]">
        {options.filter(onMap).map((option) => {
          const [column, row] = PLACES[option.code];
          const active = option.code === value;
          return (
            <button
              key={option.code}
              type="button"
              aria-pressed={active}
              aria-label={option.label}
              onClick={() => onChange(option.code)}
              onMouseEnter={() => setHovered(option.code)}
              onMouseLeave={() => setHovered(undefined)}
              onFocus={() => setHovered(option.code)}
              onBlur={() => setHovered(undefined)}
              style={
                {
                  left: `${(column / COLUMNS) * 100}%`,
                  top: `${(row / ROWS) * 100}%`,
                  width: `${(2 / COLUMNS) * 100}%`,
                  height: `${100 / ROWS}%`,
                } as React.CSSProperties
              }
              className="group absolute p-0.5"
            >
              <span
                className={cn(
                  "grid size-full place-items-center rounded-card text-center text-xs leading-[1.15] font-medium transition-colors duration-300 sm:text-xs",
                  active ? "bg-sun text-navy-950" : "bg-sunken text-fg group-hover:bg-sky group-hover:text-navy-900",
                )}
              >
                <span aria-hidden="true" className="sm:hidden">
                  {option.code.slice(3)}
                </span>
                <span aria-hidden="true" className="hidden px-1 sm:block">
                  {option.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-5 mb-0 flex min-h-10 items-baseline gap-3 font-display text-2xl font-normal" aria-live="polite">
        {shown?.label ?? <span className="font-sans text-base text-fg-soft">{t("mapHint")}</span>}
      </p>
      {/* « Pas encore décidé », et toute réponse ajoutée depuis l'administration. */}
      <div className="mt-4 flex flex-wrap gap-3">
        {options
          .filter((option) => !onMap(option))
          .map((option) => (
            <button
              key={option.code}
              type="button"
              aria-pressed={option.code === value}
              onClick={() => onChange(option.code)}
              className={cn(
                "flex h-12 items-center gap-3 rounded-pill border px-5 text-[15px] transition-colors duration-300",
                option.code === value
                  ? "border-action bg-sun text-navy-950"
                  : "border-line bg-raised hover:border-action",
              )}
            >
              <Icon name="compass" className="size-5" />
              {option.label}
            </button>
          ))}
      </div>
    </div>
  );
}
