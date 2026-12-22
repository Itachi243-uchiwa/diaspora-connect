"use client";

import { useLocale, useTranslations } from "next-intl";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { PanelStack } from "@/features/voyage/panel-stack";
import { EVENTS, track } from "@/features/analytics/track";
import { apiPost } from "@/lib/api/client";
import { cn } from "@/lib/cn";

/**
 * FE-B03 / FE-B04 — les onze services de l'écosystème, tous « à venir ».
 *
 * L'ordre ci-dessous est l'ordre d'affichage. Il deviendra administrable avec le back-office
 * (BE-H13) ; d'ici là, il se change ici, et nulle part ailleurs.
 */
const MODULES = [
  "talent",
  "business",
  "invest",
  "marketplace",
  "housing",
  "finance",
  "projects",
  "training",
  "events",
  "network",
  "sunga",
] as const;

type ModuleKey = (typeof MODULES)[number];

// Pictogrammes au trait, dessinés pour cette grille : un seul poids, un seul gabarit.
const ICONS: Record<ModuleKey, ReactNode> = {
  talent: <path d="M12 12.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 7c.8-3.4 3.6-5 7-5s6.2 1.6 7 5" />,
  business: <path d="M4 8.5h16v10H4zM9 8.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2.5M4 13h16" />,
  invest: <path d="M4 19.5h16M6.5 16l4-4.5 3 3L19 8M15 8h4v4" />,
  marketplace: <path d="M4.5 9.5 6 4.5h12l1.5 5M4.5 9.5h15M4.5 9.5V19.5h15V9.5M10 19.5v-5h4v5" />,
  housing: <path d="M4 11 12 4.5l8 6.5M6 9.5v10h12v-10M10 19.5v-5h4v5" />,
  finance: (
    <path d="M12 4.5v15M16 8c0-1.7-1.8-2.5-4-2.5S8 6.4 8 8.2c0 3.8 8 2.1 8 5.9 0 1.8-1.8 2.9-4 2.9s-4-.9-4-2.5" />
  ),
  projects: <path d="M12 4.5a5 5 0 0 0-3 9v2.5h6V13.5a5 5 0 0 0-3-9ZM10 19.5h4" />,
  training: <path d="M3.5 9 12 5l8.5 4-8.5 4-8.5-4ZM7 10.8V15c1.3 1.3 3 2 5 2s3.7-.7 5-2v-4.2M20.5 9v5" />,
  events: <path d="M5 6.5h14v13H5zM5 10.5h14M9 4.5v4M15 4.5v4M9.5 14.5h5" />,
  network: (
    <path d="M6.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 7.5l3 8M16 7.5l-3 8M8.5 6.5h7" />
  ),
  sunga: <path d="M12 19 5.6 12.8A4 4 0 0 1 12 7.6a4 4 0 0 1 6.4 5.2L12 19Z" />,
};

function ModuleIcon({ name }: { name: ModuleKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-7"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/**
 * Alerte de lancement (FE-B04) : l'email et le module choisi partent au back-end, qui les
 * enregistre pour la priorisation et confirme par email (BE-L01).
 */
function LaunchAlert({ module }: { module: ModuleKey }) {
  const t = useTranslations("Home.ecosystem");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error" | "limited" | "invalid">("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("invalid");
      return;
    }
    setState("sending");
    const result = await apiPost("/v1/waitlist-entries", { email, module: module.toUpperCase() }, locale);
    if (result.ok) setState("done");
    else setState(result.error.status === 429 ? "limited" : "error");
  }

  if (state === "done") {
    return (
      <p role="status" className="m-0 mt-8 rounded-card bg-success-soft p-4 text-sm text-success">
        {t("done", { module: t(`modules.${module}.name`) })}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8">
      <h3 className="m-0 font-sans text-base font-semibold tracking-normal">{t("alertTitle")}</h3>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field
          name="email"
          type="email"
          autoComplete="email"
          label={t("emailLabel")}
          error={state === "invalid" ? t("invalid") : undefined}
          className="flex-1"
          required
        />
        <Button type="submit" className="max-sm:w-full" disabled={state === "sending"}>
          {state === "sending" ? t("sending") : t("submit")}
        </Button>
      </div>
      {state === "error" || state === "limited" ? (
        <p role="alert" className="m-0 mt-3 text-sm text-fg-soft">
          {t(state)}
        </p>
      ) : null}
    </form>
  );
}

// Les trois services mis au vote en premier. À ajuster avec Diaspora Connect.
const FEATURED: { key: ModuleKey; flat: string }[] = [
  { key: "talent", flat: "flat-sky" },
  { key: "business", flat: "flat-sun" },
  { key: "invest", flat: "flat-flame" },
];

/** Bouton d'ouverture d'une fiche, commun aux services en tête et à la liste. */
function useModuleOpener(setOpen: (key: ModuleKey) => void) {
  return (key: ModuleKey) => {
    setOpen(key);
    track(EVENTS.moduleOpen, { module: key });
  };
}

/**
 * FE-B03 / FE-B04 — l'écosystème comme un vote : trois services en tête, les huit autres en
 * liste. S'inscrire à l'alerte d'un service, c'est voter pour son ouverture. Aucun compteur
 * n'est affiché tant que le back-end (BE-L01) ne fournit pas les vrais chiffres.
 */
export function Ecosystem({ header = true }: { header?: boolean }) {
  const t = useTranslations("Home.ecosystem");
  const [open, setOpen] = useState<ModuleKey | null>(null);
  const openModule = useModuleOpener(setOpen);
  const titleId = useId();
  const others = MODULES.filter((key) => !FEATURED.some((featured) => featured.key === key));

  return (
    <section id="ecosysteme" aria-labelledby={titleId} className="container-page scroll-mt-20 py-16 lg:py-28">
      {header ? (
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16">
          <h2 id={titleId} className="m-0 max-w-[16ch] title-section">
            {t("title")}
          </h2>
          <p className="m-0 max-w-[46ch] leading-relaxed text-fg-soft">{t("lead")}</p>
        </div>
      ) : (
        <h2 id={titleId} className="sr-only">
          {t("title")}
        </h2>
      )}

      <h3 className={cn("mb-0 text-lg tracking-normal", header ? "mt-10 lg:mt-14" : "mt-0")}>{t("featuredTitle")}</h3>
      <div className="mt-6">
        <PanelStack
          titleAs="h4"
          panels={FEATURED.map(({ key, flat }) => ({
            key,
            flat,
            icon: <ModuleIcon name={key} />,
            title: t(`modules.${key}.name`),
            body: t(`modules.${key}.line`),
            action: (
              <Button type="button" aria-haspopup="dialog" onClick={() => openModule(key)}>
                {t("vote")}
              </Button>
            ),
          }))}
        />
      </div>

      <h3 className="mt-16 mb-0 text-lg tracking-normal">{t("othersTitle")}</h3>
      <ul className="m-0 mt-4 grid list-none border-t border-line p-0 md:grid-cols-2 md:gap-x-12">
        {others.map((key) => (
          <li key={key} className="border-b border-line">
            <button
              type="button"
              onClick={() => openModule(key)}
              aria-haspopup="dialog"
              className="group grid min-h-14 w-full grid-cols-[2rem_1fr_auto] items-center gap-4 py-4 text-left transition-[padding,background-color] duration-300 ease-luxe hover:bg-sun hover:px-4 hover:text-navy-900 hover:[&_*]:text-navy-900"
            >
              <ModuleIcon name={key} />
              <span>
                <span className="block font-display text-2xl leading-tight">{t(`modules.${key}.name`)}</span>
                <span className="block text-[15px] text-fg-soft">{t(`modules.${key}.line`)}</span>
              </span>
              <span className="font-semibold text-accent group-hover:underline sm:pr-3">{t("voteShort")}</span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ? t(`modules.${open}.name`) : ""}
        closeLabel={t("close")}
      >
        {open ? (
          <div>
            <span className="inline-flex rounded-pill bg-sun px-3 py-1 text-sm font-semibold text-navy-900">
              {t("dialogSoon")}
            </span>
            <p className="mt-5 leading-relaxed text-fg-soft">{t(`modules.${open}.body`)}</p>
            <p className="mt-3 text-sm leading-relaxed text-fg-soft">{t("voteNote")}</p>
            <LaunchAlert key={open} module={open} />
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
