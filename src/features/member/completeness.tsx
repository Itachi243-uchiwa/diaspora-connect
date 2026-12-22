"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ButtonLink } from "@/components/ui/button";
import { Icon, iconFor } from "@/components/ui/icons";
import { itemHref, type Profile } from "./types";
import { ProfileTiles } from "./profile-tiles";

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
    <section aria-labelledby="completude" className="rounded-[32px] border-2 border-fg p-6 sm:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="completude" className="m-0 text-2xl">
          {t("title")}
        </h2>
        <p className="m-0 font-display text-4xl font-normal tabular-nums">{score} %</p>
      </div>
      <div className="mt-6">
        <ProfileTiles items={items} />
      </div>
      {missing.length > 0 ? (
        <ul aria-label={t("remaining")} className="m-0 mt-6 flex list-none flex-wrap gap-x-5 gap-y-3 p-0 text-sm">
          {missing.map((item) => (
            <li key={item}>
              <Link href={itemHref(item)} className="inline-flex items-center gap-2 text-accent">
                <Icon name={iconFor(item)} className="size-[18px]" />
                {t(`items.${item}`)}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {next ? (
        <ButtonLink href={itemHref(next)} className="mt-8">
          {itemHref(next) === "/espace/questionnaire" ? t("startQuestionnaire") : t("completeProfile")}
        </ButtonLink>
      ) : (
        <p className="mt-6 mb-0 text-fg-soft">{t("full")}</p>
      )}
    </section>
  );
}
