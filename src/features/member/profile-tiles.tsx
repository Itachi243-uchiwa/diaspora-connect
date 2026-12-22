"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Icon, iconFor } from "@/components/ui/icons";
import { itemHref, type Profile } from "./types";

/** Le profil en cases : jaune, c'est fait ; sinon, un lien vers l'endroit où la remplir. */
export function ProfileTiles({ items }: { items: Profile["completeness"]["items"] }) {
  const t = useTranslations("Member.completeness");
  const tile = "grid aspect-[4/3] place-items-center rounded-card";
  return (
    <ul className="m-0 grid w-full list-none grid-cols-5 gap-1.5 p-0">
      {items.map(({ item, done }) => (
        <li key={item}>
          {done ? (
            <span className={`${tile} bg-sun text-navy-900`}>
              <Icon name={iconFor(item)} />
              <span className="sr-only">
                {t(`items.${item}`)} {t("done")}
              </span>
            </span>
          ) : (
            <Link
              href={itemHref(item)}
              title={t(`items.${item}`)}
              className={`${tile} border-2 border-dashed border-line text-fg-soft hover:border-solid hover:border-fg hover:text-fg`}
            >
              <Icon name={iconFor(item)} />
              <span className="sr-only">
                {t(`items.${item}`)} {t("todo")}
              </span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
