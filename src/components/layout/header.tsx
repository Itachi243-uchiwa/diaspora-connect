import { getTranslations } from "next-intl/server";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AccountLinks } from "./account-links";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { DrcBand } from "@/components/brand/drc-flag";

/** Une pastille posée sur la page : la couleur de chaque rubrique monte derrière elle. */
export async function Header() {
  const t = await getTranslations("Nav");

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-[var(--header)] text-fg">
      <DrcBand />
      <div className="pointer-events-auto mx-auto mt-2.5 flex h-16 w-[calc(100%-1.25rem)] max-w-[1320px] items-center justify-between gap-3 rounded-full border border-line bg-canvas pr-3 pl-5 sm:gap-6 sm:pl-7">
        <Brand />
        <nav aria-label={t("label")} className="hidden xl:block">
          <NavLinks />
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <AccountLinks source="header" size="sm" />
        </div>
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
