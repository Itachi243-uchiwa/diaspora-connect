"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { apiDelete } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/icons";
import { setSignedIn } from "./session-hint";

const ITEMS = [
  { href: "/espace", key: "dashboard", icon: "home" },
  { href: "/espace/profil", key: "profile", icon: "person" },
  { href: "/espace/carte", key: "card", icon: "card" },
  { href: "/espace/questionnaire", key: "questionnaire", icon: "compass" },
] as const;

export function MemberNav() {
  const t = useTranslations("Member.nav");
  const pathname = usePathname();
  const [failed, setFailed] = useState(false);

  async function signOut() {
    const result = await apiDelete("/v1/sessions/current");
    if (!result.ok) return setFailed(true);
    setSignedIn(false);
    // Rechargement complet : rien de l'espace ne reste en mémoire dans l'onglet.
    window.location.assign(window.location.pathname.startsWith("/en") ? "/en" : "/");
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-line pb-2 sm:gap-y-3 sm:pb-4">
      <nav aria-label={t("label")} className="w-full sm:w-auto">
        <ul className="m-0 grid list-none grid-cols-[repeat(4,auto)] gap-1 p-0 sm:flex">
          {ITEMS.map(({ href, key, icon }) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-medium whitespace-nowrap no-underline transition-colors duration-300 sm:flex-row sm:gap-2 sm:rounded-pill sm:px-4 sm:text-sm",
                  pathname === href ? "bg-fg text-canvas" : "text-fg-soft hover:bg-gold/15 hover:text-fg",
                )}
              >
                <Icon name={icon} className="size-5" />
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-4 max-sm:ml-auto">
        {failed ? (
          <span role="alert" className="text-sm text-danger">
            {t("signOutError")}
          </span>
        ) : null}
        <button type="button" onClick={signOut} className="py-2 text-sm text-accent underline-offset-4 hover:underline">
          {t("signOut")}
        </button>
      </div>
    </div>
  );
}
