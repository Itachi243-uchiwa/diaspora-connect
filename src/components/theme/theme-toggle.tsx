"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Bascule clair / sombre. Rendue après hydratation : le thème réel n'est connu qu'au client. */
export function ThemeToggle() {
  const t = useTranslations("Theme");
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? t("toLight") : t("toDark")}
      title={dark ? t("toLight") : t("toDark")}
      className="relative grid size-10 place-items-center rounded-pill border border-line text-fg transition-colors duration-300 hover:border-gold hover:text-accent"
    >
      <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
        {/* Un seul disque : la lune n'est que le soleil dont une ombre recouvre la moitié. */}
        <circle cx="12" cy="12" r="5" fill="currentColor" />
        <circle
          cx="12"
          cy="12"
          r="5"
          fill="var(--canvas)"
          className="transition-transform duration-500 ease-luxe"
          style={{ transform: dark ? "translate(3px, -3px)" : "translate(9px, -9px)" }}
        />
        <g
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="origin-center transition-[opacity,transform] duration-500 ease-luxe"
          style={{ opacity: dark ? 0 : 1, transform: dark ? "rotate(-45deg) scale(0.6)" : "none" }}
        >
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
