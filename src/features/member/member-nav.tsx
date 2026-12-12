"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { apiDelete } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { Icon } from "./icons";
import { setSignedIn } from "./session-hint";

const ITEMS = [
  { href: "/espace", key: "dashboard" },
  { href: "/espace/profil", key: "profile" },
  { href: "/espace/carte", key: "card" },
  { href: "/espace/questionnaire", key: "questionnaire" },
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
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-line pb-4">
      <nav aria-label={t("label")}>
        <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-2 p-0 sm:gap-x-6">
          {ITEMS.map(({ href, key }) => (
            <li key={key}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={cn(
                  "inline-block border-b-2 py-2 text-[13px] font-medium whitespace-nowrap no-underline sm:text-sm",
                  pathname === href ? "border-gold text-fg" : "border-transparent text-fg-soft hover:text-fg",
                )}
              >
                {t(key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-4">
        {failed ? (
          <span role="alert" className="text-sm text-danger">
            {t("signOutError")}
          </span>
        ) : null}
        <Link href="/" className="inline-flex items-center gap-2 py-2 text-sm text-fg-soft no-underline hover:text-fg">
          <Icon name="home" className="size-4" />
          {t("site")}
        </Link>
        <button type="button" onClick={signOut} className="py-2 text-sm text-accent underline-offset-4 hover:underline">
          {t("signOut")}
        </button>
      </div>
    </div>
  );
}
