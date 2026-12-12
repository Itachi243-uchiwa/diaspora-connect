"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { CardPreview } from "./card-preview";
import { Completeness } from "./completeness";
import { Icon, iconFor, Losange } from "@/components/ui/icons";
import { Loading } from "./loading";
import { Place, Route } from "./trip";
import type { Card, Profile } from "./types";
import { useMemberData } from "./use-member-data";
import { useOrientation, type Orientation } from "./use-orientation";

/** FE-F01 — accueil du membre : son voyage et sa carte, ce qu'il reste à faire, les services attendus. */
export function Dashboard() {
  const t = useTranslations("Member.dashboard");
  const trip = useTranslations("Member.trip");
  const { data: profile, failed } = useMemberData<Profile>("/v1/members/me/profile");
  const { data: card, failed: cardFailed } = useMemberData<Card>("/v1/members/me/card");
  const orientation = useOrientation(profile);

  if (!profile) return <Loading failed={failed} />;

  return (
    <div>
      <section className="dark relative overflow-hidden rounded-[30px] bg-navy-900 text-white">
        <Image
          src="/images/kinshasa-boulevard-30-juin.jpg"
          alt=""
          fill
          preload
          sizes="(min-width: 1240px) 1180px, 100vw"
          className="object-cover opacity-25 mix-blend-luminosity"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-kuba opacity-[0.08]" />
        <div className="relative grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:p-14">
          <div>
            <h1 className="m-0 text-[clamp(2.4rem,4.4vw,3.8rem)] leading-[1.05]">
              {t("hello", { name: profile.identity.firstName })}
            </h1>
            <div className="mt-8 min-h-[150px] max-w-[420px]">
              {orientation ? (
                <>
                  <Route progress={orientation.trip.progress} />
                  <div className="mt-2 flex items-start justify-between gap-6">
                    <Place caption={trip("from")} name={orientation.trip.from} />
                    <Place caption={trip("to")} name={orientation.trip.to ?? trip("drc")} end />
                  </div>
                </>
              ) : null}
            </div>
          </div>
          <div>
            {card ? (
              <div className="card-in">
                <CardPreview card={card} />
              </div>
            ) : (
              <Loading failed={cardFailed} />
            )}
            <ButtonLink href="/espace/carte" variant="quiet" className="mt-6">
              <Icon name="card" className="size-5" />
              {t("openCard")}
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
        <Completeness completeness={profile.completeness} />
        <Expected orientation={orientation} />
      </div>
      <p className="mt-6 mb-0 text-xs text-fg-soft">{t("photoCredit")}</p>
    </div>
  );
}

/** Les services demandés par la personne, ou l'invitation à les choisir. */
function Expected({ orientation }: { orientation: Orientation | null }) {
  const t = useTranslations("Member.dashboard");
  const soon = useTranslations("Member.questionnaire");
  const services = orientation?.choices("PRIORITY_SERVICES") ?? [];

  return (
    <section aria-labelledby="a-venir" className="p-6 sm:p-8">
      <h2 id="a-venir" className="m-0 text-2xl">
        {services.length > 0 ? t("expectedTitle") : t("comingTitle")}
      </h2>
      <p className="mt-3 mb-0 max-w-[52ch] leading-relaxed text-fg-soft">{t("comingBody")}</p>
      {services.length > 0 ? (
        <ol className="m-0 mt-6 list-none border-t border-line p-0">
          {services.map((service) => (
            <li key={service.code} className="flex items-center gap-4 border-b border-line py-3">
              <Losange>
                <Icon name={iconFor(service.code)} className="size-[22px]" />
              </Losange>
              <span className="flex-1 font-display text-lg">{service.label}</span>
              <span className="text-sm text-fg-soft">{soon("soon")}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        {orientation ? (
          <Link href="/espace/questionnaire" className="text-accent">
            {services.length > 0 ? t("changeServices") : t("chooseServices")}
          </Link>
        ) : null}
        <Link href="/ecosysteme" className="text-accent">
          {t("comingLink")}
        </Link>
      </div>
    </section>
  );
}
