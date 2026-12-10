import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";
import { Brand } from "./brand";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export async function Header() {
  const t = await getTranslations("Nav");

  return (
    <header className="sticky top-0 z-40 border-b border-white/12 bg-navy-900">
      <div className="relative mx-auto flex max-w-[1180px] items-center justify-between gap-7 px-4 py-4 sm:px-7">
        <Brand />
        <nav aria-label={t("label")} className="hidden lg:block">
          <NavLinks />
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <ButtonLink href="/connexion" variant="ghost">
            {t("login")}
          </ButtonLink>
          <ButtonLink href="/inscription" variant="gold">
            {t("register")}
          </ButtonLink>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
