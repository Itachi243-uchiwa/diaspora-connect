"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Bascule vers l'autre langue en restant sur la même page. */
export function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const pathname = usePathname();
  const other = routing.locales.find((candidate) => candidate !== locale) ?? routing.defaultLocale;

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      className="text-xs font-semibold tracking-button text-navy-200 uppercase no-underline transition-colors hover:text-gold-soft"
    >
      {t("switchTo")}
    </Link>
  );
}
