import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/button";

const FACTS = ["standard", "stable", "consent"] as const;

// Le vrai contrat d'intégration du back-end (docs/INTEGRATION-OIDC.md) : mêmes chemins, mêmes
// claims. Ce bloc est du code, il ne se traduit pas.
const REQUEST = `GET /userinfo
Authorization: Bearer eyJraWQiOi…`;

const RESPONSE: [string, string][] = [
  ["sub", '"DC-4K7P2M"'],
  ["given_name", '"Patient"'],
  ["family_name", '"Nsanga"'],
  ["assurance_level", '"basic"'],
];

/**
 * Pour les services partenaires : Diaspora ID est un fournisseur OpenID Connect. Montrer la
 * requête et la réponse dit plus vite qu'un paragraphe ce qu'un intégrateur obtient.
 */
export async function Partners() {
  const t = await getTranslations("Home.partners");
  return (
    <section aria-labelledby="partenaires-titre" className="container-page py-28 lg:py-36">
      <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
        <div>
          <p className="m-0 text-sm text-accent">{t("kicker")}</p>
          <h2
            data-reveal="rise"
            id="partenaires-titre"
            className="mt-5 max-w-[18ch] text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[48ch] leading-relaxed text-fg-soft">{t("lead")}</p>
          <ul className="m-0 mt-10 list-none space-y-5 p-0">
            {FACTS.map((key) => (
              <li key={key} className="grid grid-cols-[1.25rem_1fr] gap-3">
                <span aria-hidden="true" className="mt-2 size-1.5 rotate-45 bg-gold" />
                <p className="m-0 text-[15px] leading-relaxed text-fg-soft">
                  <strong className="font-semibold text-fg">{t(`facts.${key}.name`)}</strong> {t(`facts.${key}.body`)}
                </p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/contact" variant="quiet" className="mt-12">
            {t("cta")}
          </ButtonLink>
        </div>

        <figure className="m-0">
          <div className="overflow-hidden rounded-card bg-navy-950 text-navy-200 ring-1 ring-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
              <span className="flex items-center gap-2">
                <span className="rounded-md bg-gold/15 px-2 py-0.5 font-mono font-semibold text-gold-soft">GET</span>
                <span className="font-mono text-white">/userinfo</span>
              </span>
              <span className="font-mono text-success-soft">200 OK</span>
            </div>
            <pre className="m-0 overflow-x-auto border-b border-white/10 p-5 font-mono text-[13px] leading-relaxed text-navy-300">
              <code>{REQUEST}</code>
            </pre>
            <pre className="m-0 overflow-x-auto p-5 font-mono text-[13px] leading-relaxed">
              <code>
                {"{\n"}
                {RESPONSE.map(([key, value], index) => (
                  <span key={key}>
                    {"  "}
                    <span className="text-gold-soft">&quot;{key}&quot;</span>:{" "}
                    <span className="text-white">{value}</span>
                    {index < RESPONSE.length - 1 ? "," : ""}
                    {"\n"}
                  </span>
                ))}
                {"}"}
              </code>
            </pre>
          </div>
          <figcaption className="mt-5 max-w-[52ch] text-sm text-fg-soft">{t("caption")}</figcaption>
        </figure>
      </div>
    </section>
  );
}
