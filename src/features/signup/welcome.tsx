"use client";

import { useTranslations } from "next-intl";
import { CardPreview } from "@/features/member/card-preview";
import { Completeness } from "@/features/member/completeness";
import { Loading } from "@/features/member/loading";
import type { Card, Profile } from "@/features/member/types";
import { useMemberData } from "@/features/member/use-member-data";
import { Link } from "@/i18n/navigation";

/**
 * FE-C05 — bienvenue : l'identifiant DC et ce qu'il est, la carte à son nom, et le profil à
 * compléter. La confirmation de l'adresse a ouvert la session (FE-C04) : tout vient du compte, donc
 * l'écran est le même dans un autre onglet ou sur un autre appareil que celui de l'inscription.
 */
export function Welcome() {
  const t = useTranslations("Signup.welcome");
  const { data: profile, failed } = useMemberData<Profile>("/v1/members/me/profile");
  const { data: card, failed: cardFailed } = useMemberData<Card>("/v1/members/me/card");

  if (!profile) return <Loading failed={failed} />;

  return (
    <div>
      <p className="m-0 text-sm text-accent">{t("kicker")}</p>
      <h1 className="mt-4 text-[clamp(2.2rem,3.8vw,3.2rem)] leading-[1.08]">
        {t("titleNamed", { name: profile.identity.firstName })}
      </h1>
      <div className="mt-10">
        {card ? (
          <div className="card-in">
            <CardPreview card={card} />
          </div>
        ) : (
          <Loading failed={cardFailed} />
        )}
      </div>
      <p className="mt-6 mb-10 max-w-[52ch] text-sm leading-relaxed text-fg-soft">
        {t("idExplain", { id: profile.identity.dcjId })}
      </p>
      <Completeness completeness={profile.completeness} />
      <Link href="/espace" className="mt-8 inline-block text-accent">
        {t("later")}
      </Link>
    </div>
  );
}
