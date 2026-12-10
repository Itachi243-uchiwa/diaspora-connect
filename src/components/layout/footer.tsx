import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandMark } from "./brand-mark";
import { DotBand } from "./dot-band";
import { NAV_ITEMS } from "./nav-items";
import { DrcFlag } from "@/components/brand/drc-flag";

// Pages légales (FE-B07) : accessibles depuis toutes les pages.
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

// Comptes officiels de Diaspora Connect, renseignés au déploiement ; un compte absent n'est
// simplement pas listé (aucun lien mort).
const SOCIAL_LINKS = [
  { name: "Instagram", url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM },
  { name: "Facebook", url: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK },
  { name: "LinkedIn", url: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN },
  { name: "X", url: process.env.NEXT_PUBLIC_SOCIAL_X },
].filter((link): link is { name: string; url: string } => Boolean(link.url));

export async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const brand = await getTranslations("Brand");

  return (
    <footer className="border-t border-line bg-sunken text-fg-soft">
      <DotBand />
      <div className="container-page grid gap-14 py-20 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-4 text-fg">
            <BrandMark size={56} />
            <p className="m-0 font-brand text-sm font-light tracking-wordmark uppercase">
              {brand("name")}
              <span className="mt-2 block text-[0.62em] tracking-[0.3em] text-accent">{brand("tagline")}</span>
            </p>
          </div>
          <p className="mt-8 font-display text-xl leading-snug font-normal text-fg">{brand("motto")}</p>
          <p className="mt-6 text-sm leading-relaxed">{t("institution")}</p>
          <p className="mt-6 flex items-center gap-3 text-sm text-fg">
            <DrcFlag className="h-5 w-auto rounded-[2px] ring-1 ring-line" />
            {t("country")}
          </p>
        </div>

        <nav aria-label={t("siteLabel")}>
          <h2 className="m-0 font-sans text-sm font-semibold tracking-normal text-fg">{t("site")}</h2>
          <ul className="m-0 mt-5 flex list-none flex-col gap-3 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm no-underline transition-colors hover:text-fg">
                  {nav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t("label")}>
          <h2 className="m-0 font-sans text-sm font-semibold tracking-normal text-fg">{t("legal")}</h2>
          <ul className="m-0 mt-5 flex list-none flex-col gap-3 p-0">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm no-underline transition-colors hover:text-fg">
                  {t(link.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="m-0 font-sans text-sm font-semibold tracking-normal text-fg">{t("follow")}</h2>
          <ul className="m-0 mt-5 flex list-none flex-col gap-3 p-0">
            {SOCIAL_LINKS.map((link) => (
              <li key={link.name}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm no-underline transition-colors hover:text-fg"
                >
                  {link.name}
                </a>
              </li>
            ))}
            <li>
              <Link href="/contact" className="text-sm text-accent no-underline hover:underline">
                {t("write")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="m-0 container-page py-6 text-xs">{t("copyright", { year: await copyrightYear() })}</p>
      </div>
    </footer>
  );
}
