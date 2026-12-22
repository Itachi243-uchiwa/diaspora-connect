import { getTranslations } from "next-intl/server";
import { Icon } from "@/components/ui/icons";
import { PanelStack } from "@/features/voyage/panel-stack";

const PILLARS = [
  { key: "identity", icon: "card", flat: "flat-sky" },
  { key: "guidance", icon: "compass", flat: "flat-sun" },
  { key: "opportunities", icon: "bulb", flat: "flat-flame" },
  { key: "network", icon: "people", flat: "bg-sunken text-fg" },
] as const;

/** FE-B02 — pourquoi : le constat de départ, en trois manques. */
export async function Why() {
  const t = await getTranslations("About.why");
  const gaps = t.raw("gaps") as { name: string; body: string }[];
  return (
    <section aria-labelledby="pourquoi" className="container-page py-14 lg:py-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
        <div>
          <h2 id="pourquoi" className="m-0 max-w-[16ch] title-section">
            {t("title")}
          </h2>
          <p className="mt-6 max-w-[46ch] leading-relaxed text-fg-soft">{t("body")}</p>
        </div>
        <ol className="m-0 list-none space-y-0 border-t border-line p-0">
          {gaps.map((gap) => (
            <li
              key={gap.name}
              className="grid gap-2 border-b border-line py-5 sm:grid-cols-[13rem_1fr] sm:gap-8 lg:py-9"
            >
              <h3 className="m-0 text-xl tracking-normal">{gap.name}</h3>
              <p className="m-0 leading-relaxed text-fg-soft">{gap.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** FE-B02 — piliers : ce que la plateforme apporte, en quatre engagements qui s'empilent. */
export async function Pillars() {
  const t = await getTranslations("About.pillars");
  return (
    <section aria-labelledby="piliers">
      <h2 id="piliers" className="m-0 container-page title-section pb-10 lg:pb-14">
        {t("title")}
      </h2>
      <div className="container-page">
        <PanelStack
          panels={PILLARS.map(({ key, icon, flat }) => ({
            key,
            flat,
            icon: <Icon name={icon} className="size-12" />,
            title: t(`items.${key}.name`),
            body: t(`items.${key}.body`),
          }))}
        />
      </div>
    </section>
  );
}
