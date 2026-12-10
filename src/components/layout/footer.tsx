import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "./brand-mark";

// Pages légales (FE-B07). Les routes existent dès maintenant pour que le pied de page soit stable.
const LEGAL_LINKS = [
  { href: "/mentions-legales", key: "legalNotice" },
  { href: "/confidentialite", key: "privacy" },
  { href: "/conditions", key: "terms" },
  { href: "/cookies", key: "cookies" },
] as const;

/**
 * Année du copyright. Mise en cache à la journée : sous Cache Components, lire l'horloge en
 * plein rendu empêcherait de pré-rendre les pages, et l'année ne change qu'une fois par an.
 */
async function copyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function Footer() {
  const t = await getTranslations("Footer");
  const brand = await getTranslations("Brand");

  return (
    <footer className="bg-navy-950 text-navy-300">
      <div className="mx-auto flex max-w-[1180px] flex-col gap-8 px-4 py-10 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 text-white">
          <BrandMark size={34} background="var(--color-navy-950)" />
          <span className="font-display text-xs font-light tracking-wordmark uppercase">{brand("name")}</span>
        </div>
        <nav aria-label={t("label")}>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm no-underline transition-colors hover:text-gold-soft">
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/8">
        <p className="m-0 mx-auto max-w-[1180px] px-4 py-5 text-xs sm:px-7">
          {t("copyright", { year: await copyrightYear() })}
        </p>
      </div>
    </footer>
  );
}
