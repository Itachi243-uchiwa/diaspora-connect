import { getFormatter, getTranslations } from "next-intl/server";
import { Fragment, type ReactNode } from "react";

export const LEGAL_SLUGS = ["mentions-legales", "confidentialite", "cookies", "conditions"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

const KEYS: Record<LegalSlug, "notice" | "privacy" | "cookies" | "terms"> = {
  "mentions-legales": "notice",
  confidentialite: "privacy",
  cookies: "cookies",
  conditions: "terms",
};

// Date de la version en ligne des quatre documents (FE-B07). Toute modification du fond la
// change, et une nouvelle version des conditions déclenche une nouvelle acceptation (BE-K02).
export const LEGAL_UPDATED = new Date(Date.UTC(2026, 11, 10));

type Section = { title: string; paragraphs: string[] };

/**
 * Les informations que seul Diaspora Connect peut fournir sont écrites [[ainsi]] dans les
 * messages : elles s'affichent comme des champs à compléter, jamais comme de fausses valeurs.
 */
function withPlaceholders(text: string, label: string): ReactNode {
  return text.split(/(\[\[[^\]]+\]\])/).map((part, index) => {
    const match = /^\[\[(.+)\]\]$/.exec(part);
    if (!match) return <Fragment key={index}>{part}</Fragment>;
    return (
      <span
        key={index}
        className="rounded-md border border-dashed border-action px-1.5 py-0.5 text-accent"
        title={label}
      >
        {match[1]}
      </span>
    );
  });
}

export async function legalTitle(slug: LegalSlug) {
  const t = await getTranslations("Legal");
  return t(`${KEYS[slug]}.title`);
}

export async function LegalDocument({ slug }: { slug: LegalSlug }) {
  const t = await getTranslations("Legal");
  const format = await getFormatter();
  const key = KEYS[slug];
  const sections = t.raw(`${key}.sections`) as Section[];
  const placeholder = t("placeholder");

  return (
    <article className="container-page grid gap-12 pt-20 pb-32 lg:grid-cols-[16rem_1fr] lg:gap-20 lg:pt-28">
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <p className="m-0 text-sm text-fg-soft">
          {t("updated", { date: format.dateTime(LEGAL_UPDATED, { dateStyle: "long", timeZone: "UTC" }) })}
        </p>
        <nav aria-label={t("tocLabel")} className="mt-8 hidden lg:block">
          <ol className="m-0 list-none space-y-3 border-l border-line p-0 pl-5 text-sm">
            {sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#section-${index + 1}`} className="text-fg-soft no-underline hover:text-fg">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <div className="max-w-[68ch]">
        <h1 className="m-0 text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.05]">{t(`${key}.title`)}</h1>
        <p className="mt-8 text-lg leading-relaxed text-fg-soft">{withPlaceholders(t(`${key}.intro`), placeholder)}</p>
        {sections.map((section, index) => (
          <section
            key={section.title}
            id={`section-${index + 1}`}
            className="mt-12 scroll-mt-28 border-t border-line pt-10"
          >
            <h2 className="m-0 text-2xl">{section.title}</h2>
            {section.paragraphs.map((paragraph, p) => (
              <p key={p} className="mt-4 mb-0 leading-relaxed text-fg-soft">
                {withPlaceholders(paragraph, placeholder)}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
