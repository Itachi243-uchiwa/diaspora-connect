"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { PITCH_PATH } from "@/features/events/pitch";
import { Link } from "@/i18n/navigation";

// Le résultat reste à l'accueil une semaine (jusqu'au 20 décembre 2026, 0 h à Kinshasa).
const EXPIRES = Date.UTC(2026, 11, 19, 23, 0, 0);

const subscribe = () => () => {};

/**
 * Un événement daté ne doit pas occuper l'accueil après sa date : une ligne au-dessus du hero,
 * qui disparaît seule. Le détail vit sur la page Événements.
 */
export function EventBanner() {
  const t = useTranslations("Home.event");
  const live = useSyncExternalStore(
    subscribe,
    () => Date.now() < EXPIRES,
    () => false,
  );
  if (!live) return null;
  return (
    <div className="border-b border-line bg-sunken">
      <Link
        href={PITCH_PATH}
        className="group container-page flex min-h-11 items-center gap-3 py-2 text-sm text-fg no-underline"
      >
        <span aria-hidden="true" className="size-2 shrink-0 bg-flame" />
        <span>{t("banner")}</span>
        <span className="ml-auto hidden shrink-0 text-accent underline-offset-4 group-hover:underline sm:inline">
          {t("bannerCta")}
        </span>
      </Link>
    </div>
  );
}
