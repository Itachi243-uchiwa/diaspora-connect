import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { DrcFlag } from "@/components/brand/drc-flag";
import { Link } from "@/i18n/navigation";

/**
 * Qui porte la plateforme : le ministère de la Jeunesse et de l'Éveil patriotique, et sa
 * ministre. Uniquement des faits publics (fonction, actions annoncées) ; aucune citation prêtée.
 */
export async function Ministry() {
  const t = await getTranslations("Home.ministry");
  const actions = t.raw("actions") as string[];
  return (
    <section aria-labelledby="ministere-titre" className="container-page py-16 lg:py-32">
      <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <figure data-reveal="mask" className="relative m-0">
          <div className="relative aspect-square overflow-hidden rounded-[28px] bg-sunken lg:aspect-[4/5]">
            <Image
              src="/images/ministre-grace-kutino-portrait.jpg"
              alt={t("portraitAlt")}
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover object-[50%_20%]"
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-gold" />
          </div>
        </figure>

        <div>
          <p className="m-0 text-sm text-accent">{t("kicker")}</p>
          <h2
            id="ministere-titre"
            data-reveal="rise"
            className="mt-5 mb-0 max-w-[20ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <div className="mt-7 flex items-center gap-5 border-y border-line py-5 lg:mt-10 lg:py-6">
            <DrcFlag className="h-10 w-auto shrink-0 rounded-[3px] ring-1 ring-line" label={t("flag")} />
            <div>
              <p className="m-0 font-display text-2xl">{t("name")}</p>
              <p className="m-0 mt-1 text-sm text-fg-soft">{t("role")}</p>
            </div>
          </div>
          <p className="mt-6 max-w-[54ch] leading-relaxed text-fg-soft lg:mt-8">{t("body")}</p>
          <ul className="m-0 mt-8 grid list-none gap-4 p-0 max-lg:hidden">
            {actions.map((action) => (
              <li key={action} className="grid grid-cols-[1.25rem_1fr] gap-3 leading-relaxed">
                <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-1.5 size-3 text-gold">
                  <path d="M10 0 20 10 10 20 0 10Z" fill="currentColor" />
                </svg>
                <span>{action}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/evenements/pitch-ton-projet"
            className="mt-4 inline-block py-2 text-sm text-accent underline-offset-4 hover:underline lg:mt-10"
          >
            {t("cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
