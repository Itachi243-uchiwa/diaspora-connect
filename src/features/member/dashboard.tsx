"use client";

import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { CardPreview } from "./card-preview";
import { Completeness } from "./completeness";
import { Loading } from "./loading";
import type { Card, Profile } from "./types";
import { useMemberData } from "./use-member-data";

/** FE-F01 — tableau de bord : salutation, prochaine action, carte, services à venir. */
export function Dashboard() {
  const t = useTranslations("Member.dashboard");
  const { data: profile, failed } = useMemberData<Profile>("/v1/members/me/profile");
  const { data: card, failed: cardFailed } = useMemberData<Card>("/v1/members/me/card");

  if (!profile) return <Loading failed={failed} />;

  return (
    <div>
      <h1 className="m-0 text-[clamp(2.2rem,3.8vw,3.2rem)] leading-[1.08]">
        {t("hello", { name: profile.identity.firstName })}
      </h1>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <Completeness completeness={profile.completeness} />
        <section aria-labelledby="ma-carte">
          <h2 id="ma-carte" className="m-0 mb-4 text-xl">
            {t("cardTitle")}
          </h2>
          {card ? <CardPreview card={card} /> : <Loading failed={cardFailed} />}
          <ButtonLink href="/espace/carte" variant="quiet" className="mt-6">
            {t("openCard")}
          </ButtonLink>
        </section>
      </div>
      <section aria-labelledby="a-venir" className="mt-14 border-t border-line pt-8">
        <h2 id="a-venir" className="m-0 text-xl">
          {t("comingTitle")}
        </h2>
        <p className="mt-3 mb-0 max-w-[60ch] leading-relaxed text-fg-soft">{t("comingBody")}</p>
        <Link href="/ecosysteme" className="mt-4 inline-block text-accent">
          {t("comingLink")}
        </Link>
      </section>
    </div>
  );
}
