"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { isActive, NAV_ITEMS } from "./nav-items";

type NavLinksProps = {
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
};

export function NavLinks({ orientation = "horizontal", onNavigate }: NavLinksProps) {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <ul className={cn("m-0 flex list-none p-0", orientation === "horizontal" ? "gap-6" : "flex-col gap-1")}>
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "text-sm font-medium whitespace-nowrap no-underline transition-colors hover:text-gold-soft",
                orientation === "vertical" && "block rounded-card px-3 py-3 text-base",
                active ? "text-gold-soft" : "text-navy-200",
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
