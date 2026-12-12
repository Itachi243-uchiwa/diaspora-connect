"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { Icon, iconFor } from "@/components/ui/icons";
import { itemHref, type Profile } from "./types";

/**
 * Le profil comme une pièce de velours du Kasaï : dix losanges imbriqués sur deux rangs, un par élément
 * à remplir. Ce qui est fait est doré ; ce qui manque est un lien vers l'endroit où le remplir.
 */
export function Weave({ items }: { items: Profile["completeness"]["items"] }) {
  const t = useTranslations("Member.completeness");
  // Chaque losange fait deux demi-colonnes ; le second rang est décalé d'une demi-colonne.
  const perRow = Math.ceil(items.length / 2);
  const columns = perRow * 2 + 1;

  return (
    <ul
      className="relative m-0 w-full list-none p-0"
      // Trois demi-hauteurs pour deux rangs imbriqués.
      style={{ aspectRatio: `${columns} / 3` }}
    >
      {items.map(({ item, done }, index) => {
        const row = index < perRow ? 0 : 1;
        const column = (index % perRow) * 2 + row;
        const face = (
          <span
            className={cn(
              "grid size-full place-items-center transition-colors duration-500 clip-losange",
              done ? "bg-gold text-navy-950" : "bg-sunken text-fg-soft group-hover:bg-gold/30 group-hover:text-fg",
            )}
          >
            <Icon name={iconFor(item)} className="size-[34%] max-w-7" />
          </span>
        );
        return (
          <li
            key={item}
            className="absolute weave p-[0.4%]"
            style={
              {
                left: `${(column / columns) * 100}%`,
                top: `${(row / 3) * 100}%`,
                width: `${(2 / columns) * 100}%`,
                height: `${(2 / 3) * 100}%`,
                "--delay": `${index * 55}ms`,
              } as CSSProperties
            }
          >
            {done ? (
              <>
                {face}
                <span className="sr-only">
                  {t(`items.${item}`)} {t("done")}
                </span>
              </>
            ) : (
              <Link
                href={itemHref(item)}
                title={t(`items.${item}`)}
                className="group block size-full clip-losange focus-visible:bg-gold"
              >
                {face}
                <span className="sr-only">
                  {t(`items.${item}`)} {t("todo")}
                </span>
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
