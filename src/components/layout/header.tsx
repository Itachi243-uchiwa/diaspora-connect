import { getTranslations } from "next-intl/server";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AccountLinks } from "./account-links";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { DrcBand } from "@/components/brand/drc-flag";

export async function Header() {
  const t = await getTranslations("Nav");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur-xl backdrop-saturate-150 lg:bg-canvas/75">
      <DrcBand />
      <div className="relative container-page flex h-16 items-center justify-between gap-3 sm:gap-6 lg:h-[72px]">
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
