import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { BrandMark } from "@/components/layout/brand-mark";

const PILLARS = ["identity", "guidance", "opportunities", "network"] as const;

/** FE-B02 — pourquoi : le constat de départ, en trois manques. */
export async function Why() {
  const t = await getTranslations("About.why");
  const gaps = t.raw("gaps") as { name: string; body: string }[];
  return (
    <section aria-labelledby="pourquoi" className="container-page py-20 lg:py-28">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
        <div>
          <h2
            id="pourquoi"
            data-reveal="rise"
            className="m-0 max-w-[16ch] text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[46ch] leading-relaxed text-fg-soft">{t("body")}</p>
        </div>
        <ol className="m-0 list-none space-y-0 border-t border-line p-0">
          {gaps.map((gap, index) => (
            <li
              key={gap.name}
              data-reveal="rise"
              style={{ "--delay": `${index * 120}ms` } as React.CSSProperties}
              className="grid gap-2 border-b border-line py-8 sm:grid-cols-[14rem_1fr] sm:gap-8"
            >
              <h3 className="m-0 text-xl font-normal">{gap.name}</h3>
              <p className="m-0 leading-relaxed text-fg-soft">{gap.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** FE-B02 — piliers : ce que la plateforme apporte, en quatre engagements. */
export async function Pillars() {
  const t = await getTranslations("About.pillars");
  return (
    <section aria-labelledby="piliers" className="dark bg-sunken py-24 text-fg lg:py-32">
      <div className="container-page">
        <h2 id="piliers" data-reveal="rise" className="m-0 max-w-[18ch] text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08]">
          {t("title")}
        </h2>
        <ul className="m-0 mt-16 grid list-none gap-px overflow-hidden rounded-[28px] bg-line p-0 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((key, index) => (
            <li
              key={key}
              data-reveal="rise"
              style={{ "--delay": `${index * 110}ms` } as React.CSSProperties}
              className="flex min-h-72 flex-col justify-between gap-10 bg-canvas p-8"
            >
              <span className="h-px w-10 bg-gold" aria-hidden="true" />
              <div>
                <h3 className="m-0 text-2xl font-normal">{t(`items.${key}.name`)}</h3>
                <p className="mt-3 mb-0 text-[15px] leading-relaxed text-fg-soft">{t(`items.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** FE-B02 — gouvernance : qui porte la plateforme, et l'engagement sur les données. */
export async function Governance() {
  const t = await getTranslations("About.governance");
  return (
    <section aria-labelledby="gouvernance" className="container-page py-24 lg:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
        <div data-reveal="mask" className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sunken">
          <Image
            src="/images/diaspora-id.jpg"
            alt={t("imageAlt")}
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <span className="text-fg">
            <BrandMark size={56} />
          </span>
          <h2
            id="gouvernance"
            data-reveal="rise"
            className="mt-8 mb-0 max-w-[18ch] text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08]"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[50ch] leading-relaxed text-fg-soft">{t("body")}</p>
          <p className="mt-4 max-w-[50ch] leading-relaxed text-fg-soft">{t("data")}</p>
        </div>
      </div>
    </section>
  );
}
