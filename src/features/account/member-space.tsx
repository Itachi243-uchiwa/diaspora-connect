"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { apiDelete, apiGet } from "@/lib/api/client";

type Member = {
  memberId: string;
  dcjId: string | null;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
};

/**
 * Espace membre, version minimale : qui est connecté, son identifiant DC, la déconnexion
 * (BE-B06). Le tableau de bord complet viendra avec l'épique F. Sans session : vers la connexion,
 * en revenant ici ensuite.
 */
export function MemberSpace() {
  const t = useTranslations("Auth.space");
  const router = useRouter();
  const [member, setMember] = useState<Member | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    void apiGet<Member>("/v1/sessions/current").then((result) => {
      if (result.ok) setMember(result.data);
      else if (result.error.status === 401) {
        const here = window.location.pathname;
        window.location.replace(`${here.startsWith("/en") ? "/en" : ""}/connexion?suivant=${encodeURIComponent(here)}`);
      } else setFailed(true);
    });
  }, []);

  async function signOut() {
    await apiDelete("/v1/sessions/current");
    router.replace("/");
  }

  if (failed)
    return (
      <p role="alert" className="text-fg-soft">
        {t("error")}
      </p>
    );
  if (!member) {
    return (
      <div role="status" className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="size-5 animate-spin rounded-full border-2 border-gold border-t-transparent"
        />
        <span>{t("loading")}</span>
      </div>
    );
  }

  return (
    <div>
      <p className="m-0 text-sm text-accent">{t("kicker")}</p>
      <h1 className="mt-4 text-[clamp(2.2rem,3.8vw,3.2rem)] leading-[1.08]">
        {t("hello", { name: member.firstName })}
      </h1>
      <div className="mt-10 flex items-center gap-5 rounded-[22px] bg-navy-900 p-6 text-white ring-1 ring-white/10">
        <BrandMark size={44} tone="dark" />
        <div>
          <p className="m-0 text-xs text-navy-300">{t("idLabel")}</p>
          <p className="m-0 mt-1 font-brand text-2xl font-light tracking-[0.12em] tabular-nums">
            {member.dcjId ?? "—"}
          </p>
        </div>
      </div>
      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
        <dt className="text-fg-soft">{t("name")}</dt>
        <dd className="m-0">
          {member.firstName} {member.lastName}
        </dd>
        <dt className="text-fg-soft">{t("email")}</dt>
        <dd className="m-0 break-all">{member.email}</dd>
      </dl>
      <p className="mt-10 max-w-[52ch] text-sm leading-relaxed text-fg-soft">{t("soon")}</p>
      <Button type="button" variant="quiet" onClick={signOut} className="mt-6">
        {t("signOut")}
      </Button>
    </div>
  );
}
