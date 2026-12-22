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
    <section aria-labelledby="ministere-titre" className="page-grid bg-sunken">
      <div className="relative col-[full] aspect-square iris lg:col-[1/7] lg:aspect-auto lg:min-h-[680px]">
        <Image
          src="/images/ministre-grace-kutino-portrait.jpg"
          alt={t("portraitAlt")}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-[50%_20%]"
        />
      </div>
      <div className="col-[content] py-12 lg:col-[7/content-end] lg:py-20 lg:pl-16">
        <h2 id="ministere-titre" className="m-0 max-w-[20ch] title-section">
          {t("title")}
        </h2>
        <div className="mt-8 flex items-center gap-5">
          <DrcFlag className="h-11 w-auto shrink-0" label={t("flag")} />
          <div>
            <p className="m-0 text-xl font-bold">{t("name")}</p>
            <p className="m-0 mt-1 text-sm text-fg-soft">{t("role")}</p>
          </div>
        </div>
        <p className="mt-8 mb-0 max-w-[58ch] leading-relaxed text-fg-soft">{t("body")}</p>
        <ul className="m-0 mt-8 list-none p-0">
          {actions.map((action) => (
            <li key={action} className="border-t border-line py-4 leading-relaxed">
              {action}
            </li>
          ))}
        </ul>
        <Link href="/evenements/pitch-ton-projet" className="mt-4 inline-block py-2 font-semibold text-accent">
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}
