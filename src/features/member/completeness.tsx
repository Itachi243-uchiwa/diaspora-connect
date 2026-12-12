"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { itemHref, type Profile } from "./types";

/**
 * Complétude (FE-C05, FE-F01) : le score calculé par le back-end, ce qui manque, et un seul bouton
 * vers l'étape suivante.
 */
export function Completeness({ completeness }: { completeness: Profile["completeness"] }) {
  const t = useTranslations("Member.completeness");
  const { score, missing, items } = completeness;
  // Le questionnaire d'abord : quatre-vingt-dix secondes, et il oriente tout le reste.
  const next = missing.find((item) => item === "MOTIVATIONS" || item === "SECTOR") ?? missing[0];

  return (
    <section aria-labelledby="completude" className="rounded-[22px] border border-line bg-raised p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="completude" className="m-0 text-xl">
          {t("title")}
        </h2>
        <p className="m-0 font-display text-3xl tabular-nums">{score} %</p>
      </div>
      <div
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-labelledby="completude"
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-700 motion-reduce:transition-none"
          style={{ width: `${score}%` }}
        />
      </div>
      <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
        {items.map(({ item, done }) => (
          <li key={item} className={cn("flex items-center gap-3 text-sm", done ? "text-fg" : "text-fg-soft")}>
            <span
              aria-hidden="true"
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border text-[11px]",
                done ? "border-gold bg-gold text-navy-950" : "border-line",
              )}
            >
              {done ? "✓" : ""}
            </span>
            {done ? (
              <span>
                {t(`items.${item}`)} <span className="sr-only">{t("done")}</span>
              </span>
            ) : (
              <Link href={itemHref(item)} className="text-accent">
                {t(`items.${item}`)} <span className="sr-only">{t("todo")}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
      {next ? (
        <ButtonLink href={itemHref(next)} className="mt-8">
          {itemHref(next) === "/espace/questionnaire" ? t("startQuestionnaire") : t("completeProfile")}
        </ButtonLink>
      ) : (
        <p className="mt-6 mb-0 text-sm text-fg-soft">{t("full")}</p>
      )}
    </section>
  );
}
