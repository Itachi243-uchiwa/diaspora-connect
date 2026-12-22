"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { HEADER_ITEMS, isActive, SITE_ITEMS } from "./nav-items";

type NavLinksProps = {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
};

export function NavLinks({ orientation = "horizontal", onNavigate }: NavLinksProps) {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <ul className={cn("m-0 flex list-none p-0", orientation === "horizontal" ? "gap-5" : "flex-col")}>
      {(orientation === "horizontal" ? HEADER_ITEMS : SITE_ITEMS).map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "decoration-3 underline-offset-8 transition-colors duration-200 hover:text-fg",
                orientation === "horizontal"
                  ? "text-[15px] font-semibold whitespace-nowrap"
                  : "block border-b border-line py-4 font-display text-4xl font-normal tracking-[-0.02em]",
                active ? "text-fg underline decoration-action" : "text-fg-soft no-underline",
              )}
            >
              {t(item.key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
