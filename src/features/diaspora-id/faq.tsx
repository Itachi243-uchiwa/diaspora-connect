import { getTranslations } from "next-intl/server";

/**
 * Questions fréquentes sur le Diaspora ID. Des <details> natifs : ouverture au clavier et sans
 * JavaScript, contenu trouvable par la recherche du navigateur.
 */
export async function Faq() {
  const t = await getTranslations("IdPage.faq");
  const items = t.raw("items") as { q: string; a: string }[];
  return (
    <section aria-labelledby="faq" className="container-page py-24 lg:py-32">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
        <h2 id="faq" data-reveal="rise" className="m-0 max-w-[14ch] text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08]">
          {t("title")}
        </h2>
        <div className="border-t border-line">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-lg font-normal [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-current after:transition-transform after:duration-500 after:ease-luxe group-open:after:scale-y-0"
                />
              </summary>
              <p className="m-0 max-w-[60ch] pb-7 leading-relaxed text-fg-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
