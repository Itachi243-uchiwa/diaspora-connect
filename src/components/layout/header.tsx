import { getTranslations } from "next-intl/server";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { signupStartAttributes } from "@/features/analytics/track";
import { DrcBand } from "@/components/brand/drc-flag";

export async function Header() {
  const t = await getTranslations("Nav");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/75 backdrop-blur-xl backdrop-saturate-150">
      <DrcBand />
      <div className="relative container-page flex h-[72px] items-center justify-between gap-6">
        <Brand />
        <nav aria-label={t("label")} className="hidden xl:block">
          <NavLinks />
        </nav>
        <div className="hidden items-center gap-3 xl:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <ButtonLink href="/connexion" variant="quiet" size="sm">
            {t("login")}
          </ButtonLink>
          <ButtonLink href="/inscription" variant="gold" size="sm" {...signupStartAttributes("header")}>
            {t("register")}
          </ButtonLink>
        </div>
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
