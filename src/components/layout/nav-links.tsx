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
    <ul
      className={cn(
        "m-0 flex list-none p-0",
        orientation === "horizontal" ? "gap-4 min-[1400px]:gap-6" : "flex-col gap-1",
      )}
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative text-sm font-medium whitespace-nowrap no-underline transition-colors duration-300 hover:text-fg",
                orientation === "vertical" && "block rounded-card px-3 py-3 text-base",
                active
                  ? "text-fg after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:bg-gold"
                  : "text-fg-soft",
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
