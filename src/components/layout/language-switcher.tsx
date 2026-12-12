"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";

/**
 * FR | EN : les deux langues visibles, la courante marquée. Le lien vers l'autre garde la page
 * en cours ; son nom complet est donné aux lecteurs d'écran.
 */
export function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="inline-flex h-9 items-center rounded-pill border border-line p-0.5 text-xs font-semibold">
      {routing.locales.map((candidate) =>
        candidate === locale ? (
          <span
            key={candidate}
            aria-current="true"
            className="grid h-full min-w-9 place-items-center rounded-pill bg-fg px-2 text-canvas uppercase"
          >
            {candidate}
          </span>
        ) : (
          <Link
            key={candidate}
            href={pathname}
            locale={candidate}
            hrefLang={candidate}
            lang={candidate}
            aria-label={t("switchTo")}
            className={cn(
              "grid h-full min-w-9 place-items-center rounded-pill px-2 text-fg-soft uppercase no-underline",
              "transition-colors duration-300 hover:text-fg",
            )}
          >
            {candidate}
          </Link>
        ),
      )}
    </div>
  );
}
