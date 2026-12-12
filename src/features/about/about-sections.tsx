import { Icon, Losange } from "@/components/ui/icons";
import { getTranslations } from "next-intl/server";

const PILLARS = [
  { key: "identity", icon: "card" },
  { key: "guidance", icon: "compass" },
  { key: "opportunities", icon: "bulb" },
  { key: "network", icon: "people" },
] as const;

/** FE-B02 — pourquoi : le constat de départ, en trois manques. */
export async function Why() {
  const t = await getTranslations("About.why");
  const gaps = t.raw("gaps") as { name: string; body: string }[];
  return (
    <section aria-labelledby="pourquoi" className="container-page py-14 lg:py-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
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
              className="lg:py-8-cols-[14rem_1fr] grid gap-2 border-b border-line py-5 sm:grid sm:gap-8"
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
    <section aria-labelledby="piliers" className="dark bg-sunken py-16 text-fg lg:py-32">
      <div className="container-page">
        <h2 id="piliers" data-reveal="rise" className="m-0 max-w-[18ch] text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08]">
          {t("title")}
        </h2>
        <ul className="m-0 mt-9 grid list-none gap-px overflow-hidden rounded-[28px] bg-line p-0 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {PILLARS.map(({ key, icon }, index) => (
            <li
              key={key}
              data-reveal="rise"
              style={{ "--delay": `${index * 110}ms` } as React.CSSProperties}
              className="flex gap-5 bg-canvas p-5 sm:flex-col sm:gap-8 sm:p-8 lg:pb-14"
            >
              <Losange active className="size-14 shrink-0">
                <Icon name={icon} />
              </Losange>
              <div>
                <h3 className="m-0 text-2xl font-normal">{t(`items.${key}.name`)}</h3>
                <p className="mt-2 mb-0 text-[15px] leading-relaxed text-fg-soft sm:mt-3">{t(`items.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
